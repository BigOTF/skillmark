import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import { ProfileSelector } from "./selector";
import { Icon } from "@iconify/react";

export default async function StaffProfilePage({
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

    const skillIds = (profileSkills ?? []).map((ps) => ps.skill_id);

    const { data: myAssessed } = skillIds.length
      ? await supabase
          .from("assessed_levels")
          .select("skill_id, locked_at, levels(level_number, name)")
          .in("skill_id", skillIds)
          .eq("user_id", appUser.id)
          .order("locked_at", { ascending: false })
      : { data: [] };

    const latest = new Map<string, { level_number: number; name: string }>();
    (myAssessed ?? []).forEach((row) => {
      if (latest.has(row.skill_id)) return;
      const level = Array.isArray(row.levels) ? row.levels[0] : row.levels;
      if (level) latest.set(row.skill_id, level);
    });

    rows = (profileSkills ?? []).map((ps) => {
      const skill = Array.isArray(ps.skills) ? ps.skills[0] : ps.skills;
      const target = Array.isArray(ps.levels) ? ps.levels[0] : ps.levels;
      const current = latest.get(ps.skill_id);

      return {
        skillName: skill?.name ?? "Unknown",
        currentLevel: current?.level_number ?? null,
        currentLevelName: current?.name ?? null,
        targetLevel: target?.level_number ?? 0,
        targetLevelName: target?.name ?? "",
      };
    });
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">My profile</h1>
      <p className="text-base text-slate-500 mb-6">
        See how your assessed skills compare to a role you&apos;re targeting.
      </p>

      <ProfileSelector profiles={profiles ?? []} selected={profileId} />

      {profileId && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden mt-6">
          <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1.2fr] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
            <span>Skill</span>
            <span>Current</span>
            <span>Target</span>
            <span>Status</span>
          </div>

          {!rows.length && (
            <p className="px-5 py-8 text-sm text-slate-500 text-center">
              No skills found for this role profile.
            </p>
          )}

          <div className="divide-y divide-slate-100">
            {rows.map((r, i) => {
              const gap = r.currentLevel === null ? null : r.currentLevel - r.targetLevel;
              return (
                <div
                  key={i}
                  className="flex flex-col gap-2 sm:grid sm:grid-cols-[2fr_1fr_1fr_1.2fr] sm:items-center px-5 py-4"
                >
                  <span className="text-sm font-medium text-slate-900">{r.skillName}</span>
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
                      <span className="text-xs text-slate-400">Not yet assessed</span>
                    ) : gap >= 0 ? (
                      <span className="inline-flex items-center gap-1.5 w-fit text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700">
                        <Icon icon="lucide:check-circle-2" width={14} />
                        Meets target
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 w-fit text-xs font-medium px-3 py-1.5 rounded-full bg-amber-50 text-amber-700">
                        <Icon icon="lucide:alert-circle" width={14} />
                        {Math.abs(gap)} level{Math.abs(gap) > 1 ? "s" : ""} to go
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