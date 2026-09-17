"use client";

import { useActionState, useState } from "react";
import { submitCorroboration } from "@/app/actions/corroborations";
import { Icon } from "@iconify/react";

type LevelOption = { id: string; levelNumber: number; levelName: string };

export function CorroborationForm({
  assessmentId,
  claimedLevelId,
  levelOptions,
}: {
  assessmentId: string;
  claimedLevelId: string | null;
  levelOptions: LevelOption[];
}) {
  const [state, formAction, pending] = useActionState(submitCorroboration, null);
  const [decision, setDecision] = useState<"confirm" | "adjust">("confirm");
  const [adjustedLevelId, setAdjustedLevelId] = useState<string>(claimedLevelId ?? "");

  return (
    <form action={formAction} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
      <input type="hidden" name="assessmentId" value={assessmentId} />
      <input type="hidden" name="decision" value={decision} />
      <input type="hidden" name="levelId" value={adjustedLevelId} />

      <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide">
        Your decision
      </h2>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setDecision("confirm")}
          className={`flex-1 rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
            decision === "confirm"
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-300 text-slate-700 hover:bg-slate-50"
          }`}
        >
          Confirm as claimed
        </button>
        <button
          type="button"
          onClick={() => setDecision("adjust")}
          className={`flex-1 rounded-md border px-4 py-2.5 text-sm font-medium transition-colors ${
            decision === "adjust"
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-300 text-slate-700 hover:bg-slate-50"
          }`}
        >
          Adjust the level
        </button>
      </div>

      {decision === "adjust" && (
        <>
          <div>
            <label className="block text-base font-medium text-slate-700 mb-1.5">
              Corrected level
            </label>
            <select
              value={adjustedLevelId}
              onChange={(e) => setAdjustedLevelId(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
            >
              {levelOptions.map((l) => (
                <option key={l.id} value={l.id}>
                  Level {l.levelNumber} — {l.levelName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-base font-medium text-slate-700 mb-1.5">
              Justification
            </label>
            <textarea
              name="justification"
              rows={3}
              required
              placeholder="Why does this differ from what they claimed?"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
            />
          </div>
        </>
      )}

      {state?.error && (
        <div className="rounded-md bg-red-50 border border-red-100 px-3 py-2">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-3 text-base font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "Submitting…" : "Submit decision"}
        {!pending && <Icon icon="lucide:check" width={15} />}
      </button>
    </form>
  );
}
