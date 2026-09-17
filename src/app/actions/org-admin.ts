"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function selectIndustryTemplate(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser || !appUser.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can do this." };
  }

  const templateId = String(formData.get("templateId") ?? "");
  if (!templateId) return { error: "Pick a template first." };

  const supabase = await createClient();

  const { error: tenantError } = await supabase
    .from("tenants")
    .update({ industry_template_id: templateId })
    .eq("id", appUser.tenantId);

  if (tenantError) return { error: tenantError.message };

  const { data: templateSkills, error: templateSkillsError } = await supabase
    .from("industry_template_skills")
    .select("skill_id, weighting")
    .eq("industry_template_id", templateId);

  if (templateSkillsError) return { error: templateSkillsError.message };

  if (templateSkills?.length) {
    const rows = templateSkills.map((ts) => ({
      tenant_id: appUser.tenantId!,
      skill_id: ts.skill_id,
      included: true,
      weighting: ts.weighting,
    }));

    const { error: insertError } = await supabase
      .from("tenant_skills")
      .upsert(rows, { onConflict: "tenant_id,skill_id" });

    if (insertError) return { error: insertError.message };
  }

  redirect("/org-admin/onboarding/skills");
}

export async function updateTenantSkills(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser || !appUser.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can do this." };
  }

  const supabase = await createClient();

  const { data: tenantSkills, error: fetchError } = await supabase
    .from("tenant_skills")
    .select("id, skill_id")
    .eq("tenant_id", appUser.tenantId);

  if (fetchError) return { error: fetchError.message };

  const checkedIds = new Set(formData.getAll("skillId").map(String));

  for (const row of tenantSkills ?? []) {
    const included = checkedIds.has(row.skill_id);
    const { error } = await supabase
      .from("tenant_skills")
      .update({ included })
      .eq("id", row.id);
    if (error) return { error: error.message };
  }

  redirect("/org-admin/onboarding/invite");
}

export async function inviteTeamMember(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser || !appUser.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can do this." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const role = String(formData.get("role") ?? "staff") as "manager" | "staff";
  const managerId = String(formData.get("managerId") ?? "") || null;

  if (!email) return { error: "Email is required." };

  const admin = createAdminClient();
  const { data: invite, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/accept-invite`,
  });

  if (inviteError || !invite.user) {
    return { error: inviteError?.message ?? "Couldn't send the invite." };
  }

  const supabase = await createClient();
  const { error: userError } = await supabase.from("users").insert({
    id: invite.user.id,
    tenant_id: appUser.tenantId,
    email,
    role,
    manager_id: managerId,
    status: "invited",
  });

  if (userError) return { error: userError.message };

  revalidatePath("/org-admin/onboarding/invite");
  return { success: `Invited ${email}.` };
}

// New: lets an org admin fix up a manager assignment after the fact, for
// people already invited before this field existed, or to reassign anyone.
export async function assignManager(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser || !appUser.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can do this." };
  }

  const userId = String(formData.get("userId") ?? "");
  const managerId = String(formData.get("managerId") ?? "") || null;

  if (!userId) return { error: "Missing user." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("users")
    .update({ manager_id: managerId })
    .eq("id", userId)
    .eq("tenant_id", appUser.tenantId);

  if (error) return { error: error.message };

  revalidatePath("/org-admin");
  return { success: "Updated." };
}
