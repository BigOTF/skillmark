import { getAppUser } from "@/lib/auth/get-app-user";
import { canAccessPath, defaultPathForRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";
import Link from "next/link";
import { TenantSuspendedNotice } from "@/components/tenant-suspended-notice";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAppUser();

 if (!user) redirect("/login");
  if (!canAccessPath(user.role, "/staff")) redirect(defaultPathForRole(user.role));

  if (user.tenantStatus && user.tenantStatus !== "active") {
    return <TenantSuspendedNotice status={user.tenantStatus} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white md:px-10 md:py-6 px-6 py-4 flex items-center justify-between">
        <Link href="/staff" className="text-xl font-semibold text-slate-900">
          My Assessments
        </Link>
        <span className="text-sm text-slate-500">{user.email}</span>
      </header>
      <main>{children}</main>
    </div>
  );
}
