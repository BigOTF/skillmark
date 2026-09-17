export const ROLES = ["platform_admin", "org_admin", "manager", "staff"] as const;
export type Role = (typeof ROLES)[number];

export type TenantStatus = "active" | "suspended" | "archived";

export interface AppUser {
  id: string;
  tenantId: string | null;
  tenantStatus: TenantStatus | null;
  email: string;
  fullName: string | null;
  role: Role;
  managerId: string | null;
}

export const PORTAL_BY_ROLE: Record<Role, string> = {
  platform_admin: "/platform-admin",
  org_admin: "/org-admin",
  manager: "/manager",
  staff: "/staff",
};

export const ALLOWED_PREFIXES: Record<Role, string[]> = {
  platform_admin: ["/platform-admin"],
  org_admin: ["/org-admin"],
  manager: ["/manager", "/staff"],
  staff: ["/staff"],
};

export function canAccessPath(role: Role, pathname: string): boolean {
  return ALLOWED_PREFIXES[role].some((prefix) => pathname.startsWith(prefix));
}

export function defaultPathForRole(role: Role): string {
  return PORTAL_BY_ROLE[role];
}

export function assertRole(user: AppUser, allowed: Role[]) {
  if (!allowed.includes(user.role)) {
    throw new Error(`Forbidden: role '${user.role}' cannot perform this action`);
  }
}
