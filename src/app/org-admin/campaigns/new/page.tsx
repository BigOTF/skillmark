import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { CampaignForm } from "./form";

export default async function NewCampaignPage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: tenantSkills } = await supabase
    .from("tenant_skills")
    .select("skill_id, skills(name, type)")
    .eq("tenant_id", appUser.tenantId)
    .eq("included", true);

  const skills = (tenantSkills ?? []).map((row) => {
    const skill = Array.isArray(row.skills) ? row.skills[0] : row.skills;
    return { id: row.skill_id, name: skill?.name ?? "Unknown skill", type: skill?.type ?? "technical" };
  });

  const { data: members } = await supabase
    .from("users")
    .select("id, email, full_name, role")
    .eq("tenant_id", appUser.tenantId)
    .in("role", ["staff", "manager"]);

  const { data: roleProfiles } = await supabase
    .from("role_profiles")
    .select("id, name, role_profile_skills(skill_id)")
    .eq("tenant_id", appUser.tenantId)
    .eq("status", "published");

  const profiles = (roleProfiles ?? []).map((rp) => ({
    id: rp.id,
    name: rp.name,
    skillIds: (rp.role_profile_skills ?? []).map((s: { skill_id: string }) => s.skill_id),
  }));

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/org-admin/campaigns"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <Icon icon="lucide:arrow-left" width={14} />
        Campaigns
      </Link>

      <h1 className="text-xl font-semibold text-slate-900 mb-1">New assessment campaign</h1>
      <p className="text-base text-slate-500 mb-6">
        Choose who&apos;s assessed, on what skills, and whether managers need to
        corroborate.
      </p>

      <CampaignForm skills={skills} members={members ?? []} profiles={profiles} />
    </div>
  );
}


