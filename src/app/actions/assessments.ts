"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";

export async function saveAssessment(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["staff", "manager"]);
  } catch {
    return { error: "Only staff or managers can complete self-assessments." };
  }

  const assessmentId = String(formData.get("assessmentId") ?? "");
  const claimedLevelId = String(formData.get("claimedLevelId") ?? "");
  const action = String(formData.get("action") ?? "draft") as "draft" | "submit";

  if (!assessmentId) return { error: "Missing assessment." };
  if (action === "submit" && !claimedLevelId) {
    return { error: "Pick the level that best describes your current work first." };
  }

  const supabase = await createClient();

  // Confirm this is really the caller's own assessment, and pull the
  // campaign's corroboration requirement so we know what "submit" means.
  const { data: assessment, error: fetchError } = await supabase
    .from("assessments")
    .select("id, user_id, skill_id, campaign_id, status, assessment_campaigns(requires_corroboration)")
    .eq("id", assessmentId)
    .single();

  if (fetchError || !assessment) return { error: "Assessment not found." };
  if (assessment.user_id !== appUser.id) return { error: "This isn't your assessment." };

  const campaign = Array.isArray(assessment.assessment_campaigns)
    ? assessment.assessment_campaigns[0]
    : assessment.assessment_campaigns;
  const requiresCorroboration = campaign?.requires_corroboration ?? false;

  // Save evidence responses. Simplest robust approach without a unique
  // constraint on (assessment_id, evidence_prompt_id): clear this
  // assessment's existing evidence, then re-insert current values.
  const evidenceEntries = Array.from(formData.entries()).filter(([key]) =>
    key.startsWith("evidence_")
  ) as [string, string][];

  const { error: clearError } = await supabase
    .from("assessment_evidence")
    .delete()
    .eq("assessment_id", assessmentId);

  if (clearError) return { error: clearError.message };

  if (evidenceEntries.length) {
    const rows = evidenceEntries
      .filter(([, value]) => value.trim().length > 0)
      .map(([key, value]) => ({
        assessment_id: assessmentId,
        evidence_prompt_id: key.replace("evidence_", ""),
        response_text: value,
      }));

    if (rows.length) {
      const { error: insertError } = await supabase.from("assessment_evidence").insert(rows);
      if (insertError) return { error: insertError.message };
    }
  }

  // One combined update: if submitting without corroboration required, go
  // straight to "scored" — a second update after "submitted" would be
  // blocked by RLS, since the self-update policy only allows editing while
  // status is still not_started/draft.
  const finalStatus =
    action === "draft" ? "draft" : requiresCorroboration ? "submitted" : "scored";

  const { error: updateError } = await supabase
    .from("assessments")
    .update({
      claimed_level_id: claimedLevelId || null,
      status: finalStatus,
      submitted_at: action === "submit" ? new Date().toISOString() : null,
    })
    .eq("id", assessmentId);

  if (updateError) return { error: updateError.message };

  // No corroboration needed — the self-rating IS the final assessed level.
  if (action === "submit" && !requiresCorroboration) {
    const { data: tenantInfo } = await supabase
      .from("tenants")
      .select("framework_version_id")
      .eq("id", appUser.tenantId!)
      .single();

    const { error: assessedError } = await supabase.from("assessed_levels").insert({
      user_id: appUser.id,
      skill_id: assessment.skill_id,
      level_id: claimedLevelId,
      framework_version_id: tenantInfo?.framework_version_id ?? "",
      campaign_id: assessment.campaign_id,
      assessment_id: assessmentId,
    });

    if (assessedError) return { error: assessedError.message };
  }

  if (action === "submit") {
    redirect("/staff?submitted=" + assessmentId);
  }

  return { success: "Draft saved." };
}
