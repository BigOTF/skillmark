import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";

export default async function CampaignsPage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: campaigns } = await supabase
    .from("assessment_campaigns")
    .select(
      "id, name, scope, status, deadline, requires_corroboration, campaign_participants(count), campaign_skills(count)"
    )
    .eq("tenant_id", appUser.tenantId)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Assessment campaigns</h1>
          <p className="text-base text-slate-500 mt-1">
            Launch and track skills assessments for your org.
          </p>
        </div>
        <Link
          href="/org-admin/campaigns/new"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <Icon icon="lucide:plus" width={16} />
          New campaign
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase tracking-wide">
          <span>Campaign</span>
          <span>Scope</span>
          <span>Skills</span>
          <span>People</span>
          <span>Status</span>
        </div>

        {!campaigns?.length && (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">
            No campaigns yet. Create one to start assigning assessments.
          </p>
        )}

        <div className="divide-y divide-slate-100">
          {campaigns?.map((c) => (
            <div
              key={c.id}
              className="flex flex-col gap-1 sm:grid sm:grid-cols-[2fr_1fr_1fr_1fr_1fr] sm:items-center px-5 py-4"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">{c.name}</p>
                {c.deadline && (
                  <p className="text-xs text-slate-400">Due {c.deadline}</p>
                )}
              </div>
              <span className="text-sm text-slate-600 capitalize">
                {c.scope.replace("_", " ")}
              </span>
              <span className="text-sm text-slate-600">
                {c.campaign_skills?.[0]?.count ?? 0}
              </span>
              <span className="text-sm text-slate-600">
                {c.campaign_participants?.[0]?.count ?? 0}
              </span>
              <span
                className={`inline-block w-fit text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
                  c.status === "active"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {c.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
