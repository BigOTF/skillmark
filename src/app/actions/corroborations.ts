"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";

export async function submitCorroboration(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["manager"]);
  } catch {
    return { error: "Only managers can corroborate assessments." };
  }

  const assessmentId = String(formData.get("assessmentId") ?? "");
  const decision = String(formData.get("decision") ?? "confirm") as "confirm" | "adjust";
  const submittedLevelId = String(formData.get("levelId") ?? "");
  const justification = String(formData.get("justification") ?? "").trim();

  if (!assessmentId) return { error: "Missing assessment." };

  const supabase = await createClient();

  // RLS (assessments_manager_read) already scopes this to direct reports only.
  const { data: assessment, error: fetchError } = await supabase
    .from("assessments")
    .select("id, user_id, skill_id, campaign_id, claimed_level_id, status")
    .eq("id", assessmentId)
    .single();

  if (fetchError || !assessment) return { error: "Assessment not found." };
  if (assessment.status !== "submitted") {
    return { error: "This assessment isn't awaiting review." };
  }

  const finalLevelId =
    decision === "confirm" ? assessment.claimed_level_id : submittedLevelId;

  if (!finalLevelId) return { error: "Pick a level." };

  if (decision === "adjust") {
    if (finalLevelId === assessment.claimed_level_id) {
      return { error: "Pick a different level, or choose 'Confirm' instead." };
    }
    if (!justification) {
      return { error: "A justification is required when adjusting the level." };
    }
  }

  // 1. Record the corroboration decision.
  const { error: corroborationError } = await supabase.from("corroborations").insert({
    assessment_id: assessmentId,
    corroborator_id: appUser.id,
    confirmed_level_id: finalLevelId,
    justification: justification || null,
    status: decision === "adjust" ? "adjusted" : "confirmed",
    submitted_at: new Date().toISOString(),
  });

  if (corroborationError) return { error: corroborationError.message };

  // 2. Lock in the final assessed level.
  const { data: tenantInfo } = await supabase
    .from("users")
    .select("tenant_id, tenants(framework_version_id)")
    .eq("id", assessment.user_id)
    .single();

  const tenant = Array.isArray(tenantInfo?.tenants) ? tenantInfo.tenants[0] : tenantInfo?.tenants;

  const { error: assessedError } = await supabase.from("assessed_levels").insert({
    user_id: assessment.user_id,
    skill_id: assessment.skill_id,
    level_id: finalLevelId,
    framework_version_id: tenant?.framework_version_id ?? "",
    campaign_id: assessment.campaign_id,
    assessment_id: assessmentId,
  });

  if (assessedError) return { error: assessedError.message };

  // 3. Close out the assessment.
  const { error: updateError } = await supabase
    .from("assessments")
    .update({ status: "scored" })
    .eq("id", assessmentId);

  if (updateError) return { error: updateError.message };

  redirect("/manager?corroborated=" + assessmentId);
}
