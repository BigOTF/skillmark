import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";

export default async function ManagerHome() {
  const appUser = await getAppUser();
  if (!appUser) redirect("/login");

  const supabase = await createClient();

  const { data: pending } = await supabase
    .from("assessments")
    .select(
      "id, submitted_at, users(full_name, email), skills(name), assessment_campaigns(name), levels:claimed_level_id(level_number, name)"
    )
    .eq("status", "submitted")
    .order("submitted_at", { ascending: true });

  const { data: directReports } = await supabase
    .from("users")
    .select("id, full_name, email, status")
    .eq("manager_id", appUser.id);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 mb-1">
          Pending corroborations
        </h1>
        <p className="text-base text-slate-500 mb-6">
          Review your direct reports&apos; self-assessments.
        </p>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="hidden sm:grid grid-cols-[2fr_1.5fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
            <span>Person</span>
            <span>Skill</span>
            <span>Claimed level</span>
            <span>Campaign</span>
            <span></span>
          </div>

          {!pending?.length && (
            <p className="px-5 py-8 text-sm text-slate-500 text-center">
              Nothing waiting on you right now.
            </p>
          )}

          <div className="divide-y divide-slate-100">
            {pending?.map((p) => {
              const person = Array.isArray(p.users) ? p.users[0] : p.users;
              const skill = Array.isArray(p.skills) ? p.skills[0] : p.skills;
              const campaign = Array.isArray(p.assessment_campaigns)
                ? p.assessment_campaigns[0]
                : p.assessment_campaigns;
              const level = Array.isArray(p.levels) ? p.levels[0] : p.levels;

              return (
                <Link
                  key={p.id}
                  href={`/manager/corroborations/${p.id}`}
                  className="flex flex-col gap-2 sm:grid sm:grid-cols-[2fr_1.5fr_1fr_1fr_auto] sm:items-center px-5 py-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0 h-10 w-10 rounded-full bg-slate-900 text-white text-sm font-medium flex items-center justify-center">
                      {getInitials(person?.full_name ?? person?.email ?? "?")}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {person?.full_name ?? person?.email}
                      </p>
                      {person?.full_name && (
                        <p className="text-xs text-slate-400 truncate">{person.email}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-sm text-slate-600">{skill?.name}</span>
                  <span className="flex items-center gap-1.5 text-sm text-slate-600">
                    {level ? `L${level.level_number} — ${level.name}` : "—"}
                  </span>
                  <span className="text-sm text-slate-600">{campaign?.name}</span>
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

      <div>
        <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wide mb-2">
          Your team
        </h2>
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {directReports?.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="shrink-0 h-8 w-8 rounded-full bg-slate-900 text-white text-xs font-medium flex items-center justify-center">
                  {getInitials(r.full_name ?? r.email)}
                </div>
                <span className="text-sm text-slate-900 truncate">{r.full_name ?? r.email}</span>
              </div>
              <StatusPill status={r.status} />
            </div>
          ))}
          {!directReports?.length && (
            <p className="px-4 py-6 text-sm text-slate-500 text-center">
              No direct reports assigned to you yet.
            </p>
          )}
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
    deactivated: { pill: "bg-slate-100 text-slate-500", dot: "bg-slate-400" },
  };
  const style = styles[status] ?? { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400" };

  return (
    <span
      className={`inline-flex items-center gap-1.5 w-fit text-xs font-medium px-3 py-1.5 rounded-full capitalize ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}