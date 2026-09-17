import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";

const STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
  not_started: { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
  draft: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  submitted: { pill: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
  scored: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
};

const STATUS_LABELS: Record<string, string> = {
  not_started: "Not started",
  draft: "Draft saved",
  submitted: "Awaiting review",
  scored: "Complete",
};

export default async function MyAssessmentsPage() {
  const appUser = await getAppUser();
  if (!appUser) redirect("/login");

  const supabase = await createClient();

  const { data: assessments } = await supabase
    .from("assessments")
    .select(
      "id, status, skills(name, type), assessment_campaigns(name, deadline)"
    )
    .eq("user_id", appUser.id)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">My assessments</h1>
      <div className="flex items-center justify-between mb-8">
        <p className="text-base text-slate-500">
          Rate yourself against each assigned skill and submit supporting evidence.
        </p>
        <Link
          href="/staff/profile"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 shrink-0 ml-4"
        >
          <Icon icon="lucide:user-circle" width={16} />
          My profile & gaps
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
          <span>Skill</span>
          <span>Campaign</span>
          <span>Status</span>
          <span></span>
        </div>

        {!assessments?.length && (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">
            Nothing assigned yet. Check back once your org launches a campaign.
          </p>
        )}

        <div className="divide-y divide-slate-100">
          {assessments?.map((a) => {
            const skill = Array.isArray(a.skills) ? a.skills[0] : a.skills;
            const campaign = Array.isArray(a.assessment_campaigns)
              ? a.assessment_campaigns[0]
              : a.assessment_campaigns;
            const style = STATUS_STYLES[a.status] ?? {
              pill: "bg-slate-100 text-slate-500",
              dot: "bg-slate-400",
            };

            return (
              <Link
                key={a.id}
                href={`/staff/assessments/${a.id}`}
                className="flex flex-col gap-2 sm:grid sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-center px-5 py-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0 h-10 w-10 rounded-full bg-slate-900 text-white text-sm font-medium flex items-center justify-center capitalize">
                    {skill?.name?.[0] ?? "?"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {skill?.name ?? "Unknown skill"}
                    </p>
                    <p className="text-xs text-slate-400 capitalize">{skill?.type}</p>
                  </div>
                </div>
                <span className="text-sm text-slate-600">
                  {campaign?.name ?? "—"}
                  {campaign?.deadline && (
                    <span className="text-xs text-slate-400 italic block">
                      Due {campaign.deadline}
                    </span>
                  )}
                </span>
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 w-fit text-xs font-medium px-3 py-1.5 rounded-full ${style.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    {STATUS_LABELS[a.status] ?? a.status}
                  </span>
                </div>
                <Icon
                  icon="lucide:chevron-right"
                  className="text-slate-300 justify-self-end"
                  width={18}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}