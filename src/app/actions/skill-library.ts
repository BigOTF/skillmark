"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { revalidatePath } from "next/cache";

export async function updateTenantSkillLibrary(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser || !appUser.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can do this." };
  }

  const allSkillIds = formData.getAll("allSkillId").map(String);
  const checkedIds = new Set(formData.getAll("skillId").map(String));

  if (!allSkillIds.length) return { error: "Nothing to save." };

  const supabase = await createClient();

  const rows = allSkillIds.map((skillId) => ({
    tenant_id: appUser.tenantId!,
    skill_id: skillId,
    included: checkedIds.has(skillId),
  }));

  const { error } = await supabase
    .from("tenant_skills")
    .upsert(rows, { onConflict: "tenant_id,skill_id" });

  if (error) return { error: error.message };

  revalidatePath("/org-admin/skills");
  return { success: "Skill library updated." };
}
