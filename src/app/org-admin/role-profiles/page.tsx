import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";

export default async function RoleProfilesPage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: profiles } = await supabase
    .from("role_profiles")
    .select("id, name, description, status, role_profile_skills(count)")
    .eq("tenant_id", appUser.tenantId)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Role profiles</h1>
          <p className="text-base text-slate-500 mt-1">
            Define what &quot;good&quot; looks like for a job — target skills and levels.
          </p>
        </div>
        <Link
          href="/org-admin/role-profiles/new"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <Icon icon="lucide:plus" width={16} />
          New role profile
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
          <span>Role</span>
          <span>Skills</span>
          <span>Status</span>
        </div>

        {!profiles?.length && (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">
            No role profiles yet — create one to use as a gap-analysis target.
          </p>
        )}

        <div className="divide-y divide-slate-100">
          {profiles?.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-2 sm:grid sm:grid-cols-[2fr_1fr_1fr] sm:items-center px-5 py-4 hover:bg-slate-50/70 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{p.name}</p>
                {p.description && (
                  <p className="text-xs text-slate-400 truncate">{p.description}</p>
                )}
              </div>
              <span className="flex items-center gap-1.5 text-sm text-slate-600">
                <Icon icon="lucide:target" width={14} className="text-slate-400" />
                {p.role_profile_skills?.[0]?.count ?? 0} skills
              </span>
              <div>
                <StatusPill status={p.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, { pill: string; dot: string }> = {
    published: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
    draft: { pill: "bg-slate-100 text-slate-500", dot: "bg-slate-400" },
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