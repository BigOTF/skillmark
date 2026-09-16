import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{tenant.name}</h1>
          <p className="text-base text-slate-500 mt-1">Team members and setup.</p>
        </div>
       <div className="flex items-center gap-3">
  <Link
    href="/org-admin/campaigns"
    className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
  >
    <Icon icon="lucide:clipboard-list" width={16} />
    View campaigns
  </Link>

  <Link
    href="/org-admin/onboarding/invite"
    className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 transition-colors"
  >
    <Icon icon="lucide:user-plus" width={16} />
    Invite someone
  </Link>
</div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase tracking-wide">
          <span>Person</span>
          <span>Role</span>
          <span>Status</span>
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
              className="flex flex-col gap-1 sm:grid sm:grid-cols-[2fr_1fr_1fr] sm:items-center px-5 py-4"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {m.full_name ?? m.email}
                </p>
                {m.full_name && <p className="text-xs text-slate-400">{m.email}</p>}
              </div>
              <span className="text-sm text-slate-600 capitalize">{m.role}</span>
              <span
                className={`inline-block w-fit text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
                  m.status === "active"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {m.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
