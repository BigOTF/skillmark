import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { CorroborationForm } from "./form";

export default async function CorroborationReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const appUser = await getAppUser();
  if (!appUser) redirect("/login");

  const supabase = await createClient();

  const { data: assessment } = await supabase
    .from("assessments")
    .select(
      "id, status, claimed_level_id, skill_id, users(full_name, email), skills(name, description, framework_version_id)"
    )
    .eq("id", id)
    .single();

  if (!assessment) notFound();

  const person = Array.isArray(assessment.users) ? assessment.users[0] : assessment.users;
  const skill = Array.isArray(assessment.skills) ? assessment.skills[0] : assessment.skills;

  const { data: levels } = await supabase
    .from("levels")
    .select("id, level_number, name, description")
    .eq("framework_version_id", skill?.framework_version_id ?? "")
    .order("level_number", { ascending: true });

  const { data: skillLevels } = await supabase
    .from("skill_levels")
    .select("id, level_id, description")
    .eq("skill_id", assessment.skill_id);

  const skillLevelIds = (skillLevels ?? []).map((sl) => sl.id);

  const { data: prompts } = skillLevelIds.length
    ? await supabase
        .from("evidence_prompts")
        .select("id, skill_level_id, prompt_text")
        .in("skill_level_id", skillLevelIds)
    : { data: [] };

  const { data: evidence } = await supabase
    .from("assessment_evidence")
    .select("evidence_prompt_id, response_text")
    .eq("assessment_id", id);

  const claimedSkillLevel = skillLevels?.find(
    (sl) => sl.level_id === assessment.claimed_level_id
  );
  const claimedLevel = levels?.find((l) => l.id === assessment.claimed_level_id);
  const claimedPrompts = (prompts ?? [])
    .filter((p) => p.skill_level_id === claimedSkillLevel?.id)
    .map((p) => ({
      promptText: p.prompt_text,
      response: evidence?.find((e) => e.evidence_prompt_id === p.id)?.response_text ?? "",
    }));

  const levelOptions = (levels ?? []).map((l) => ({
    id: l.id,
    levelNumber: l.level_number,
    levelName: l.name,
  }));

  if (assessment.status !== "submitted") {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <Link
          href="/manager"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6"
        >
          <Icon icon="lucide:arrow-left" width={14} />
          Corroboration queue
        </Link>
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <p className="text-sm text-slate-500">
            This assessment isn&apos;t awaiting review (status: {assessment.status}).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/manager"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <Icon icon="lucide:arrow-left" width={14} />
        Corroboration queue
      </Link>

      <h1 className="text-xl font-semibold text-slate-900 mb-1">{skill?.name}</h1>
      <p className="text-base text-slate-500 mb-6">
        {person?.full_name ?? person?.email}&apos;s self-assessment
      </p>

      <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
        <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
          Claimed level
        </h2>
        <p className="text-sm font-medium text-slate-900 mb-1">
          Level {claimedLevel?.level_number} — {claimedLevel?.name}
        </p>
        {claimedSkillLevel?.description && (
          <p className="text-sm text-slate-500">{claimedSkillLevel.description}</p>
        )}
      </div>

      {claimedPrompts.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6 space-y-4">
          <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide">
            Evidence submitted
          </h2>
          {claimedPrompts.map((p, i) => (
            <div key={i}>
              <p className="text-sm font-medium text-slate-700 mb-1">{p.promptText}</p>
              <p className="text-sm text-slate-600 bg-slate-50 rounded-md px-3 py-2">
                {p.response || <span className="text-slate-400">No response provided.</span>}
              </p>
            </div>
          ))}
        </div>
      )}

      <CorroborationForm
        assessmentId={assessment.id}
        claimedLevelId={assessment.claimed_level_id}
        levelOptions={levelOptions}
      />
    </div>
  );
}
