"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";

export async function createCampaign(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser || !appUser.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can create campaigns." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const scope = String(formData.get("scope") ?? "org_wide") as "org_wide" | "individual";
  const deadline = String(formData.get("deadline") ?? "") || null;
  const requiresCorroboration = formData.get("requiresCorroboration") === "on";
  const skillIds = formData.getAll("skillId").map(String);
  const explicitParticipantIds = formData.getAll("participantId").map(String);

  if (!name) return { error: "Campaign name is required." };
  if (!skillIds.length) return { error: "Pick at least one skill to assess." };

  const supabase = await createClient();

  // 1. Create the campaign (UC-03, OA-07).
  const { data: campaign, error: campaignError } = await supabase
    .from("assessment_campaigns")
    .insert({
      tenant_id: appUser.tenantId,
      name,
      scope,
      requires_corroboration: requiresCorroboration,
      deadline,
      status: "active",
      created_by: appUser.id,
    })
    .select("id")
    .single();

  if (campaignError || !campaign) {
    return { error: campaignError?.message ?? "Couldn't create the campaign." };
  }

  // 2. Attach the selected skills.
  const { error: skillsError } = await supabase
    .from("campaign_skills")
    .insert(skillIds.map((skillId) => ({ campaign_id: campaign.id, skill_id: skillId })));

  if (skillsError) return { error: skillsError.message };

  // 3. Work out who's actually in scope.
  let participantIds = explicitParticipantIds;

  if (scope === "org_wide") {
    const { data: everyone, error: everyoneError } = await supabase
      .from("users")
      .select("id")
      .eq("tenant_id", appUser.tenantId)
      .in("role", ["staff", "manager"]);

    if (everyoneError) return { error: everyoneError.message };
    participantIds = (everyone ?? []).map((u) => u.id);
  }

  if (!participantIds.length) {
    return { error: "No one is in scope for this campaign yet — invite team members first." };
  }

  // 4. Record participants (UC-03 step 2 — "System notifies assigned staff").
  const { error: participantsError } = await supabase.from("campaign_participants").insert(
    participantIds.map((userId) => ({ campaign_id: campaign.id, user_id: userId }))
  );

  if (participantsError) return { error: participantsError.message };

  // 5. Create the not_started assessment row for every person × skill pair —
  // this is what shows up under "My assessments" in Phase 3.
  const assessmentRows = participantIds.flatMap((userId) =>
    skillIds.map((skillId) => ({
      campaign_id: campaign.id,
      user_id: userId,
      skill_id: skillId,
      status: "not_started" as const,
    }))
  );

  const { error: assessmentsError } = await supabase.from("assessments").insert(assessmentRows);

  if (assessmentsError) return { error: assessmentsError.message };

  redirect("/org-admin/campaigns");
}
