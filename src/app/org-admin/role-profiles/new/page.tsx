import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { RoleProfileForm } from "./form";

export default async function NewRoleProfilePage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("framework_version_id")
    .eq("id", appUser.tenantId)
    .single();

  const { data: tenantSkills } = await supabase
    .from("tenant_skills")
    .select("skill_id, skills(name, type)")
    .eq("tenant_id", appUser.tenantId)
    .eq("included", true);

  const skills = (tenantSkills ?? []).map((row) => {
    const skill = Array.isArray(row.skills) ? row.skills[0] : row.skills;
    return { id: row.skill_id, name: skill?.name ?? "Unknown skill", type: skill?.type ?? "technical" };
  });

  const { data: levels } = await supabase
    .from("levels")
    .select("id, level_number, name")
    .eq("framework_version_id", tenant?.framework_version_id ?? "")
    .order("level_number", { ascending: true });

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/org-admin/role-profiles"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <Icon icon="lucide:arrow-left" width={14} />
        Role profiles
      </Link>

      <h1 className="text-xl font-semibold text-slate-900 mb-1">New role profile</h1>
      <p className="text-base text-slate-500 mb-6">
        Pick the skills this role needs and the target level for each.
      </p>

      <RoleProfileForm skills={skills} levels={levels ?? []} />
    </div>
  );
}
