import { createClient } from "@/lib/supabase/server";
import type { AppUser } from "@/lib/auth/rbac";

/**
 * Returns the signed-in user's app profile (role + tenant), or null if
 * unauthenticated. RLS on `users` already restricts this to a single row.
 */
export async function getAppUser(): Promise<AppUser | null> {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  const { data, error } = await supabase
    .from("users")
    .select("id, tenant_id, email, full_name, role, manager_id")
    .eq("id", authUser.id)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    tenantId: data.tenant_id,
    email: data.email,
    fullName: data.full_name,
    role: data.role,
    managerId: data.manager_id,
  };
}
