export const ROLES = ["platform_admin", "org_admin", "manager", "staff"] as const;
export type Role = (typeof ROLES)[number];

export interface AppUser {
  id: string;
  tenantId: string | null;
  email: string;
  fullName: string | null;
  role: Role;
  managerId: string | null;
}

// Which top-level route segment each role is allowed into.
// Keep this in sync with the folder names under app/(portals)/.
export const PORTAL_BY_ROLE: Record<Role, string> = {
  platform_admin: "/platform-admin",
  org_admin: "/org-admin",
  manager: "/manager",
  staff: "/staff",
};

// Managers also get the staff self-assessment views (they self-assess too).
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

// Thin wrapper for server-side "assert or redirect" checks in Server Components
// and Route Handlers. Throws if the signed-in user's role isn't in `allowed`.
export function assertRole(user: AppUser, allowed: Role[]) {
  if (!allowed.includes(user.role)) {
    throw new Error(`Forbidden: role '${user.role}' cannot perform this action`);
  }
}
