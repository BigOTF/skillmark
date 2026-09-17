import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { AssessmentForm } from "./form";

export default async function AssessmentDetailPage({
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
      "id, status, claimed_level_id, skill_id, skills(name, description, type, framework_version_id)"
    )
    .eq("id", id)
    .eq("user_id", appUser.id)
    .single();

  if (!assessment) notFound();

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

  const { data: existingEvidence } = await supabase
    .from("assessment_evidence")
    .select("evidence_prompt_id, response_text")
    .eq("assessment_id", id);

  const responseMap = new Map(
    (existingEvidence ?? []).map((e) => [e.evidence_prompt_id, e.response_text ?? ""])
  );

  const levelData = (levels ?? []).map((lvl) => {
    const skillLevel = skillLevels?.find((sl) => sl.level_id === lvl.id);
    const levelPrompts = (prompts ?? [])
      .filter((p) => p.skill_level_id === skillLevel?.id)
      .map((p) => ({
        id: p.id,
        promptText: p.prompt_text,
        existingResponse: responseMap.get(p.id) ?? "",
      }));

    return {
      id: lvl.id,
      levelNumber: lvl.level_number,
      levelName: lvl.name,
      description: skillLevel?.description ?? lvl.description ?? null,
      prompts: levelPrompts,
    };
  });

  const isLocked = assessment.status === "submitted" || assessment.status === "scored";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/staff"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <Icon icon="lucide:arrow-left" width={14} />
        My assessments
      </Link>

      <h1 className="text-xl font-semibold text-slate-900 mb-1">{skill?.name}</h1>
      {skill?.description && (
        <p className="text-base text-slate-500 mb-6">{skill.description}</p>
      )}

      {isLocked ? (
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-2">
            <Icon icon="lucide:check-circle-2" className="text-emerald-600" width={20} />
            <p className="text-sm font-medium text-slate-900">
              {assessment.status === "scored" ? "Complete" : "Submitted — awaiting review"}
            </p>
          </div>
          <p className="text-sm text-slate-500">
            {assessment.status === "scored"
              ? "This assessment has been scored and locked."
              : "Your manager will review this submission. You'll be notified once it's confirmed."}
          </p>
        </div>
      ) : (
        <AssessmentForm
          assessmentId={assessment.id}
          currentClaimedLevelId={assessment.claimed_level_id}
          levels={levelData}
        />
      )}
    </div>
  );
}
