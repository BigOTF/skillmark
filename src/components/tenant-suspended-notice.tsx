import { Icon } from "@iconify/react";
import type { TenantStatus } from "@/lib/auth/rbac";

export function TenantSuspendedNotice({ status }: { status: TenantStatus }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-sm bg-white border border-slate-200 rounded-lg p-8 text-center">
        <Icon
          icon="lucide:lock"
          className="text-slate-400 mx-auto mb-4"
          width={32}
        />
        <h1 className="text-lg font-semibold text-slate-900 mb-1">
          {status === "archived" ? "Account archived" : "Account suspended"}
        </h1>
        <p className="text-sm text-slate-500">
          Your organization&apos;s access has been {status} by the platform
          administrator. Contact them for details.
        </p>
      </div>
    </div>
  );
}
