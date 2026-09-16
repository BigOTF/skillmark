"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { revalidatePath } from "next/cache";

export async function assignManager(userId: string, managerId: string | null) {
  const appUser = await getAppUser();
  if (!appUser || appUser.role !== "org_admin") {
    return { error: "Only org admins can assign managers." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("users")
    .update({ manager_id: managerId })
    .eq("id", userId)
    .eq("tenant_id", appUser.tenantId); // extra safety, RLS already covers this

  if (error) return { error: error.message };

  revalidatePath("/org-admin");
  return { success: true };
}