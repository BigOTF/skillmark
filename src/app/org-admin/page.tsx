import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { MemberStatusActions } from "./MemberStatusActions";

export default async function OrgAdminHome() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("name, industry_template_id")
    .eq("id", appUser.tenantId)
    .single();

  if (!tenant?.industry_template_id) {
    redirect("/org-admin/onboarding/industry-template");
  }

  const { data: members } = await supabase
    .from("users")
    .select("id, email, full_name, role, status")
    .eq("tenant_id", appUser.tenantId)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col gap-4 mb-8">
  <div>
    <h1 className="text-2xl font-semibold text-slate-900">{tenant.name}</h1>
    <p className="text-base text-slate-500 mt-1">Team members and setup.</p>
  </div>
  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
    <Link
      href="/org-admin/skills"
      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
    >
      <Icon icon="lucide:list-checks" width={16} />
      Skill library
    </Link>
    <Link
      href="/org-admin/settings"
      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
    >
      <Icon icon="lucide:settings" width={16} />
      Settings
    </Link>
    <Link
      href="/org-admin/gap-analysis"
      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
    >
      <Icon icon="lucide:bar-chart-2" width={16} />
      Gap analysis
    </Link>
    <Link
      href="/org-admin/campaigns"
      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
    >
      <Icon icon="lucide:clipboard-list" width={16} />
      View campaigns
    </Link>
    <Link
      href="/org-admin/onboarding/invite"
      className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 transition-colors whitespace-nowrap"
    >
      <Icon icon="lucide:user-plus" width={16} />
      Invite someone
    </Link>
  </div>
</div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_120px] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
          <span>Person</span>
          <span>Role</span>
          <span>Status</span>
          <span></span>
        </div>

        {!members?.length && (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">
            No one&apos;s been invited yet.
          </p>
        )}

        <div className="divide-y divide-slate-100">
          {members?.map((m) => (
            <div
              key={m.id}
              className="flex flex-col gap-2 sm:grid sm:grid-cols-[2fr_1fr_1fr_120px] sm:items-center px-5 py-4 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="shrink-0 h-10 w-10 rounded-full bg-slate-900 text-white text-sm font-medium flex items-center justify-center">
                  {getInitials(m.full_name ?? m.email)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {m.full_name ?? m.email}
                    {m.id === appUser.id && (
                      <span className="text-xs text-slate-400 font-normal"> (you)</span>
                    )}
                  </p>
                  {m.full_name && (
                    <p className="text-xs text-slate-400 truncate">{m.email}</p>
                  )}
                </div>
              </div>
              <span className="text-sm text-slate-600 capitalize">{m.role}</span>
              <div>
                <StatusPill status={m.status} />
              </div>
              <div className="sm:justify-self-end">
                {m.id !== appUser.id && (
                  <MemberStatusActions userId={m.id} status={m.status} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, { pill: string; dot: string }> = {
    active: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
    invited: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
    deactivated: { pill: "bg-red-50 text-red-700", dot: "bg-red-500" },
  };
  const style = styles[status] ?? { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400" };

  return (
    <span
      className={`inline-flex items-center gap-1.5 w-fit text-xs font-medium px-3 py-1.5 rounded-full capitalize ${style.pill}`}
    >
      {status}
    </span>
  );
}