"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";

export async function updateOrgProfile(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can update organization settings." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const logoUrl = String(formData.get("logoUrl") ?? "").trim();

  if (!name) return { error: "Organization name is required." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("tenants")
    .update({ name, logo_url: logoUrl || null })
    .eq("id", appUser.tenantId);

  if (error) return { error: error.message };

  redirect("/org-admin");
}