"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createTenant(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["platform_admin"]);
  } catch {
    return { error: "Only platform admins can create tenants." };
  }

  const tenantName = String(formData.get("tenantName") ?? "").trim();
  const subscriptionPlan = String(formData.get("subscriptionPlan") ?? "starter");
  const seatLimit = Number(formData.get("seatLimit") ?? 25);
  const orgAdminEmail = String(formData.get("orgAdminEmail") ?? "").trim();

  if (!tenantName || !orgAdminEmail) {
    return { error: "Tenant name and org admin email are required." };
  }

  const supabase = await createClient();

  // Every new tenant starts on the current published framework version (PA-04/PA-05).
  const { data: framework } = await supabase
    .from("framework_versions")
    .select("id")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(1)
    .single();

  if (!framework) {
    return { error: "No published framework version exists yet. Run seed.sql first." };
  }

  // 1. Create the tenant record (PA-01/PA-02).
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .insert({
      name: tenantName,
      subscription_plan: subscriptionPlan,
      seat_limit: seatLimit,
      framework_version_id: framework.id,
      status: "active",
    })
    .select("id")
    .single();

  if (tenantError || !tenant) {
    return { error: tenantError?.message ?? "Couldn't create the tenant." };
  }

  // 2. Invite the org admin by email — this requires the service-role client,
  // since it creates an auth.users row before that person has ever signed in.
  const admin = createAdminClient();
  const { data: invite, error: inviteError } = await admin.auth.admin.inviteUserByEmail(
    orgAdminEmail,
    { redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/accept-invite` }
  );

  if (inviteError || !invite.user) {
    // Roll back the tenant so we don't leave an orphaned record behind.
    await supabase.from("tenants").delete().eq("id", tenant.id);
    return { error: inviteError?.message ?? "Couldn't send the invite email." };
  }

  // 3. Create their app-level profile, linked to the tenant, pending setup.
  const { error: userError } = await supabase.from("users").insert({
    id: invite.user.id,
    tenant_id: tenant.id,
    email: orgAdminEmail,
    role: "org_admin",
    status: "invited",
  });

  if (userError) {
    return { error: userError.message };
  }

  redirect("/platform-admin?created=" + tenant.id);
}

export async function updateTenantStatus(
  tenantId: string,
  status: "active" | "suspended" | "archived"
) {
  const appUser = await getAppUser();
  if (!appUser) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["platform_admin"]);
  } catch {
    return { error: "Only platform admins can change tenant status." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("tenants").update({ status }).eq("id", tenantId);

  if (error) return { error: error.message };

  revalidatePath("/platform-admin");
}
