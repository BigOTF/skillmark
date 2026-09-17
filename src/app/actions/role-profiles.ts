"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";

export async function createRoleProfile(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser || !appUser.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can build role profiles." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const skillIds = formData.getAll("skillId").map(String);

  if (!name) return { error: "Name is required." };
  if (!skillIds.length) return { error: "Pick at least one skill." };

  const supabase = await createClient();

  const { data: profile, error: profileError } = await supabase
    .from("role_profiles")
    .insert({
      tenant_id: appUser.tenantId,
      name,
      description,
      status: "published",
      created_by: appUser.id,
    })
    .select("id")
    .single();

  if (profileError || !profile) {
    return { error: profileError?.message ?? "Couldn't create the role profile." };
  }

  const rows = skillIds
    .map((skillId) => {
      const targetLevelId = String(formData.get(`targetLevel_${skillId}`) ?? "");
      if (!targetLevelId) return null;
      return { role_profile_id: profile.id, skill_id: skillId, target_level_id: targetLevelId };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  if (!rows.length) {
    await supabase.from("role_profiles").delete().eq("id", profile.id);
    return { error: "Set a target level for at least one skill." };
  }

  const { error: skillsError } = await supabase.from("role_profile_skills").insert(rows);
  if (skillsError) return { error: skillsError.message };

  redirect("/org-admin/role-profiles");
}
