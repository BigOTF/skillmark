import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import { ProfileSelector } from "./selector";
import { Icon } from "@iconify/react";

export default async function GapAnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{ profile?: string }>;
}) {
  const { profile: profileId } = await searchParams;
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: profiles } = await supabase
    .from("role_profiles")
    .select("id, name")
    .eq("tenant_id", appUser.tenantId)
    .eq("status", "published");

  let rows: {
    skillName: string;
    personName: string;
    currentLevel: number | null;
    currentLevelName: string | null;
    targetLevel: number;
    targetLevelName: string;
  }[] = [];

  if (profileId) {
    const { data: profileSkills } = await supabase
      .from("role_profile_skills")
      .select("skill_id, skills(name), levels:target_level_id(level_number, name)")
      .eq("role_profile_id", profileId);

    const { data: members } = await supabase
      .from("users")
      .select("id, full_name, email")
      .eq("tenant_id", appUser.tenantId)
      .in("role", ["staff", "manager"]);

    const skillIds = (profileSkills ?? []).map((ps) => ps.skill_id);

    const { data: allAssessed } = skillIds.length
      ? await supabase
          .from("assessed_levels")
          .select("user_id, skill_id, locked_at, levels(level_number, name)")
          .in("skill_id", skillIds)
          .in("user_id", (members ?? []).map((m) => m.id))
          .order("locked_at", { ascending: false })
      : { data: [] };

    const latest = new Map<string, { level_number: number; name: string }>();
    (allAssessed ?? []).forEach((row) => {
      const key = `${row.user_id}:${row.skill_id}`;
      if (latest.has(key)) return;
      const level = Array.isArray(row.levels) ? row.levels[0] : row.levels;
      if (level) latest.set(key, level);
    });

    rows = (profileSkills ?? []).flatMap((ps) => {
      const skill = Array.isArray(ps.skills) ? ps.skills[0] : ps.skills;
      const target = Array.isArray(ps.levels) ? ps.levels[0] : ps.levels;

      return (members ?? []).map((m) => {
        const current = latest.get(`${m.id}:${ps.skill_id}`);
        return {
          skillName: skill?.name ?? "Unknown",
          personName: m.full_name ?? m.email,
          currentLevel: current?.level_number ?? null,
          currentLevelName: current?.name ?? null,
          targetLevel: target?.level_number ?? 0,
          targetLevelName: target?.name ?? "",
        };
      });
    });
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Gap analysis</h1>
      <p className="text-base text-slate-500 mb-6">
        Compare assessed levels against a role&apos;s target.
      </p>

      <ProfileSelector profiles={profiles ?? []} selected={profileId} />

      {profileId && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden mt-6">
          <div className="hidden sm:grid grid-cols-[1.5fr_1.5fr_1fr_1fr_1fr] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
            <span>Person</span>
            <span>Skill</span>
            <span>Current</span>
            <span>Target</span>
            <span>Gap</span>
          </div>

          {!rows.length && (
            <p className="px-5 py-8 text-sm text-slate-500 text-center">
              No data yet for this role profile.
            </p>
          )}

          <div className="divide-y divide-slate-100">
            {rows.map((r, i) => {
              const gap = r.currentLevel === null ? null : r.currentLevel - r.targetLevel;
              return (
                <div
                  key={i}
                  className="flex flex-col gap-2 sm:grid sm:grid-cols-[1.5fr_1.5fr_1fr_1fr_1fr] sm:items-center px-5 py-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0 h-9 w-9 rounded-full bg-slate-900 text-white text-xs font-medium flex items-center justify-center">
                      {getInitials(r.personName)}
                    </div>
                    <span className="text-sm text-slate-900 truncate">{r.personName}</span>
                  </div>
                  <span className="text-sm text-slate-600">{r.skillName}</span>
                  <span className="text-sm text-slate-600">
                    {r.currentLevel !== null
                      ? `L${r.currentLevel} — ${r.currentLevelName}`
                      : "Not assessed"}
                  </span>
                  <span className="text-sm text-slate-600">
                    L{r.targetLevel} — {r.targetLevelName}
                  </span>
                  <div>
                    {gap === null ? (
                      <span className="text-xs text-slate-400">—</span>
                    ) : gap >= 0 ? (
                      <span className="inline-flex items-center gap-1.5 w-fit text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700">
                        <Icon icon="lucide:check-circle-2" width={14} />
                        Meets target
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 w-fit text-xs font-medium px-3 py-1.5 rounded-full bg-amber-50 text-amber-700">
                        <Icon icon="lucide:alert-circle" width={14} />
                        {Math.abs(gap)} level{Math.abs(gap) > 1 ? "s" : ""} behind
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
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