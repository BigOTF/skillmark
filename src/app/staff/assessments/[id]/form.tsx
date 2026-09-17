"use client";

import { useActionState, useState } from "react";
import { saveAssessment } from "@/app/actions/assessments";
import { Icon } from "@iconify/react";

type Prompt = { id: string; promptText: string; existingResponse: string };
type Level = {
  id: string;
  levelNumber: number;
  levelName: string;
  description: string | null;
  prompts: Prompt[];
};

export function AssessmentForm({
  assessmentId,
  currentClaimedLevelId,
  levels,
}: {
  assessmentId: string;
  currentClaimedLevelId: string | null;
  levels: Level[];
}) {
  const [state, formAction, pending] = useActionState(saveAssessment, null);
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(currentClaimedLevelId);

  const initialResponses: Record<string, string> = {};
  levels.forEach((lvl) => lvl.prompts.forEach((p) => (initialResponses[p.id] = p.existingResponse)));
  const [responses, setResponses] = useState<Record<string, string>>(initialResponses);

  const selectedLevel = levels.find((l) => l.id === selectedLevelId);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="assessmentId" value={assessmentId} />

      <div>
        <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
          Which level best describes your current work?
        </h2>
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {levels.map((lvl) => (
            <label
              key={lvl.id}
              className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors ${
                selectedLevelId === lvl.id ? "bg-slate-50" : "hover:bg-slate-50"
              }`}
            >
              <input
                type="radio"
                name="claimedLevelId"
                value={lvl.id}
                checked={selectedLevelId === lvl.id}
                onChange={() => setSelectedLevelId(lvl.id)}
                className="mt-1"
              />
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Level {lvl.levelNumber} — {lvl.levelName}
                </p>
                {lvl.description && (
                  <p className="text-sm text-slate-500 mt-0.5">{lvl.description}</p>
                )}
              </div>
            </label>
          ))}
        </div>
      </div>

      {selectedLevel && selectedLevel.prompts.length > 0 && (
        <div>
          <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
            Evidence for Level {selectedLevel.levelNumber}
          </h2>
          <div className="space-y-4">
            {selectedLevel.prompts.map((p) => (
              <div key={p.id}>
                <label className="block text-base font-medium text-slate-700 mb-1.5">
                  {p.promptText}
                </label>
                <textarea
                  name={`evidence_${p.id}`}
                  rows={3}
                  value={responses[p.id] ?? ""}
                  onChange={(e) =>
                    setResponses((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preserve responses for prompts on levels not currently shown, so
          switching levels doesn't lose anything already typed. */}
      {levels
        .filter((lvl) => lvl.id !== selectedLevelId)
        .flatMap((lvl) => lvl.prompts)
        .map((p) => (
          <input key={p.id} type="hidden" name={`evidence_${p.id}`} value={responses[p.id] ?? ""} />
        ))}

      {state?.error && (
        <div className="rounded-md bg-red-50 border border-red-100 px-3 py-2">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}
      {state?.success && (
        <div className="rounded-md bg-emerald-50 border border-emerald-100 px-3 py-2">
          <p className="text-sm text-emerald-700">{state.success}</p>
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          name="action"
          value="draft"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Save draft
        </button>
        <button
          type="submit"
          name="action"
          value="submit"
          disabled={pending || !selectedLevelId}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
        >
          {pending ? "Submitting…" : "Submit assessment"}
          {!pending && <Icon icon="lucide:check" width={15} />}
        </button>
      </div>
    </form>
  );
}
