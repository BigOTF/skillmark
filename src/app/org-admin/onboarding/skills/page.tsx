import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import { SkillLibraryForm } from "./form";

export default async function SkillLibraryPage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: tenantSkills } = await supabase
    .from("tenant_skills")
    .select("skill_id, included, skills(name, description, type)")
    .eq("tenant_id", appUser.tenantId);

  const skills = (tenantSkills ?? []).map((row) => {
    const skill = Array.isArray(row.skills) ? row.skills[0] : row.skills;
    return {
      id: row.skill_id,
      included: row.included,
      name: skill?.name ?? "Unknown skill",
      description: skill?.description ?? null,
      type: skill?.type ?? "technical",
    };
  });

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
        Step 2 of 3 — Setup
      </p>
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">
        Customize your skill library
      </h1>
      <p className="text-base text-slate-500 mb-8">
        Uncheck anything that doesn&apos;t apply to your organization. You can
        change this later.
      </p>

      <SkillLibraryForm skills={skills} />
    </div>
  );
}
