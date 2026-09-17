import { createClient } from "@/lib/supabase/server";
import type { AppUser } from "@/lib/auth/rbac";

export async function getAppUser(): Promise<AppUser | null> {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  const { data, error } = await supabase
    .from("users")
    .select("id, tenant_id, email, full_name, role, manager_id, tenants(status)")
    .eq("id", authUser.id)
    .single();

  if (error || !data) return null;

  const tenant = Array.isArray(data.tenants) ? data.tenants[0] : data.tenants;

  return {
    id: data.id,
    tenantId: data.tenant_id,
    tenantStatus: tenant?.status ?? null,
    email: data.email,
    fullName: data.full_name,
    role: data.role,
    managerId: data.manager_id,
  };
}
