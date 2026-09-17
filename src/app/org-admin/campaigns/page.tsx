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

  // Progress: for every campaign, how many of its assessment rows are
  // done (submitted or scored) vs. total assigned (OA-08).
  const campaignIds = (campaigns ?? []).map((c) => c.id);
  const { data: allAssessments } = campaignIds.length
    ? await supabase
        .from("assessments")
        .select("campaign_id, status")
        .in("campaign_id", campaignIds)
    : { data: [] };

  const progressByCampaign = new Map<string, { done: number; total: number }>();
  (allAssessments ?? []).forEach((a) => {
    const entry = progressByCampaign.get(a.campaign_id) ?? { done: 0, total: 0 };
    entry.total += 1;
    if (a.status === "submitted" || a.status === "scored") entry.done += 1;
    progressByCampaign.set(a.campaign_id, entry);
  });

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
        <div className="hidden sm:grid grid-cols-[1.8fr_0.8fr_0.8fr_0.8fr_1.4fr_1fr] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
          <span>Campaign</span>
          <span>Scope</span>
          <span>Skills</span>
          <span>People</span>
          <span>Progress</span>
          <span>Status</span>
        </div>

        {!campaigns?.length && (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">
            No campaigns yet. Create one to start assigning assessments.
          </p>
        )}

        <div className="divide-y divide-slate-100">
          {campaigns?.map((c) => {
            const progress = progressByCampaign.get(c.id) ?? { done: 0, total: 0 };
            const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

            return (
              <div
                key={c.id}
                className="flex flex-col gap-2 sm:grid sm:grid-cols-[1.8fr_0.8fr_0.8fr_0.8fr_1.4fr_1fr] sm:items-center px-5 py-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{c.name}</p>
                  {c.deadline && <p className="text-xs text-slate-400">Due {c.deadline}</p>}
                </div>
                <span className="text-sm text-slate-600 capitalize">
                  {c.scope.replace("_", " ")}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-slate-600">
                  <Icon icon="lucide:layers" width={14} className="text-slate-400" />
                  {c.campaign_skills?.[0]?.count ?? 0}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-slate-600">
                  <Icon icon="lucide:users" width={14} className="text-slate-400" />
                  {c.campaign_participants?.[0]?.count ?? 0}
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden max-w-[80px]">
                    <div
                      className="h-full bg-slate-900 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">
                    {progress.done}/{progress.total}
                  </span>
                </div>
                <div>
                  <StatusPill status={c.status} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, { pill: string; dot: string }> = {
    draft: { pill: "bg-slate-100 text-slate-500", dot: "bg-slate-400" },
    active: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
    closed: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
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