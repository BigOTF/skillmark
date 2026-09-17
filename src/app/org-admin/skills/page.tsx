import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import { SkillLibraryForm } from "./form";

export default async function SkillLibraryManagementPage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("framework_version_id")
    .eq("id", appUser.tenantId)
    .single();

  // Every skill in the framework, not just ones already adopted — this is
  // the fix: a skill added by a platform admin after onboarding now shows
  // up here (unchecked, i.e. not yet adopted) instead of never appearing
  // anywhere for the org to pick up.
  const { data: allSkills } = await supabase
    .from("skills")
    .select("id, name, description, type")
    .eq("framework_version_id", tenant?.framework_version_id ?? "");

  const { data: tenantSkills } = await supabase
    .from("tenant_skills")
    .select("skill_id, included")
    .eq("tenant_id", appUser.tenantId);

  const includedMap = new Map((tenantSkills ?? []).map((ts) => [ts.skill_id, ts.included]));

  const skills = (allSkills ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    type: s.type,
    included: includedMap.get(s.id) ?? false,
  }));

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Skill library</h1>
      <p className="text-base text-slate-500 mb-6">
        Everything in the platform&apos;s framework. Check what your org uses.
      </p>

      <SkillLibraryForm skills={skills} />
    </div>
  );
}
