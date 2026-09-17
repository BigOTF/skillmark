"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { submitCorroboration } from "@/app/actions/corroborations";
import { Icon } from "@iconify/react";

type LevelOption = { id: string; levelNumber: number; levelName: string };

function AnimatedSelect({
  options,
  value,
  onChange,
  label,
}: {
  options: LevelOption[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.id === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor="level-trigger" className="block text-base font-medium text-slate-700 mb-1.5">
        {label}
      </label>

      <button
        id="level-trigger"
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900 bg-white"
      >
        <span className={selected ? "" : "text-slate-400"}>
          {selected ? `Level ${selected.levelNumber} — ${selected.levelName}` : "Select a level…"}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.15 }}
          className="text-slate-400"
        >
          <Icon icon="lucide:chevron-down" width={16} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute z-10 mt-1.5 w-full max-h-64 overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg py-1"
          >
            {options.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(l.id);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm font-medium transition-colors ${
                    l.id === value
                      ? "bg-slate-50 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    Level {l.levelNumber} — {l.levelName}
                    {l.id === value && (
                      <Icon icon="lucide:check" width={14} className="text-slate-900" />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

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

      <AnimatePresence initial={false}>
        {decision === "adjust" && (
          <motion.div
            key="adjust-fields"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="space-y-4"
          >
            <AnimatedSelect
              label="Corrected level"
              options={levelOptions}
              value={adjustedLevelId}
              onChange={setAdjustedLevelId}
            />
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
          </motion.div>
        )}
      </AnimatePresence>

      {state?.error && (
        <div className="rounded-md bg-red-50 border border-red-100 px-3 py-2">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <motion.button
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-3 text-base font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "Submitting…" : "Submit decision"}
        {!pending && <Icon icon="lucide:check" width={15} />}
      </motion.button>
    </form>
  );
}