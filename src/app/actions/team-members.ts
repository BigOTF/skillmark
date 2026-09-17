"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { revalidatePath } from "next/cache";

export async function setMemberStatus(
  userId: string,
  status: "active" | "deactivated"
) {
  const appUser = await getAppUser();
  if (!appUser || !appUser.tenantId) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["org_admin"]);
  } catch {
    return { error: "Only org admins can do this." };
  }

  if (userId === appUser.id) {
    return { error: "You can't deactivate your own account." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("users")
    .update({ status })
    .eq("id", userId)
    .eq("tenant_id", appUser.tenantId);

  if (error) return { error: error.message };

  revalidatePath("/org-admin");
}
