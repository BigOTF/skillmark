"use client";

import { useActionState, useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createCampaign } from "@/app/actions/campaigns";
import { Icon } from "@iconify/react";

type Skill = { id: string; name: string; type: string };
type Member = { id: string; email: string; full_name: string | null; role: string };

const SCOPE_OPTIONS = [
  { value: "org_wide", label: "Everyone" },
  { value: "individual", label: "Specific people" },
] as const;

function ScopeSelect({
  value,
  onChange,
}: {
  value: "org_wide" | "individual";
  onChange: (v: "org_wide" | "individual") => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = SCOPE_OPTIONS.find((o) => o.value === value)!;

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
      <label htmlFor="scope-trigger" className="block text-base font-medium text-slate-700 mb-1.5">
        Scope
      </label>

      <input type="hidden" name="scope" value={value} />

      <button
        id="scope-trigger"
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900 bg-white"
      >
        {selected.label}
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
            className="absolute z-10 mt-1.5 w-full rounded-md border border-slate-200 bg-white shadow-lg overflow-hidden py-1"
          >
            {SCOPE_OPTIONS.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm font-medium transition-colors ${
                    option.value === value
                      ? "bg-slate-50 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    {option.label}
                    {option.value === value && (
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

export function CampaignForm({ skills, members }: { skills: Skill[]; members: Member[] }) {
  const [state, formAction, pending] = useActionState(createCampaign, null);
  const [scope, setScope] = useState<"org_wide" | "individual">("org_wide");

  return (
    <motion.form
      action={formAction}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-white border border-slate-200 rounded-lg p-6 space-y-6"
    >
      <div>
        <label htmlFor="name" className="block text-base font-medium text-slate-700 mb-1.5">
          Campaign name
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="Q1 2027 Skills Review"
          className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <ScopeSelect value={scope} onChange={setScope} />
        <div>
          <label htmlFor="deadline" className="block text-base font-medium text-slate-700 mb-1.5">
            Deadline
          </label>
          <input
            id="deadline"
            name="deadline"
            type="date"
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" name="requiresCorroboration" className="rounded" />
        <span className="text-sm text-slate-700">Require manager corroboration</span>
      </label>

      <div>
        <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
          Skills to assess
        </h2>
        <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
          {skills.map((s, i) => (
            <motion.label
              key={s.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: i * 0.03 }}
              className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-slate-50"
            >
              <input type="checkbox" name="skillId" value={s.id} className="rounded" />
              <span className="text-sm text-slate-900">{s.name}</span>
              <span className="text-xs text-slate-400 ml-auto capitalize">{s.type}</span>
            </motion.label>
          ))}
          {!skills.length && (
            <p className="px-4 py-6 text-sm text-slate-500 text-center">
              No skills adopted yet — finish onboarding&apos;s skill library step first.
            </p>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {scope === "individual" && (
          <motion.div
            key="participants"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
              Who&apos;s included
            </h2>
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
              {members.map((m, i) => (
                <motion.label
                  key={m.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: i * 0.03 }}
                  className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-slate-50"
                >
                  <input type="checkbox" name="participantId" value={m.id} className="rounded" />
                  <span className="text-sm text-slate-900">{m.full_name ?? m.email}</span>
                  <span className="text-xs text-slate-400 ml-auto capitalize">{m.role}</span>
                </motion.label>
              ))}
              {!members.length && (
                <p className="px-4 py-6 text-sm text-slate-500 text-center">
                  No staff or managers invited yet.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {state?.error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-md bg-red-50 border border-red-100 px-3 py-2"
        >
          <p className="text-sm text-red-700">{state.error}</p>
        </motion.div>
      )}

      <motion.button
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-3 text-base font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "Launching…" : "Launch campaign"}
        {!pending && <Icon icon="lucide:rocket" width={15} />}
      </motion.button>
    </motion.form>
  );
}