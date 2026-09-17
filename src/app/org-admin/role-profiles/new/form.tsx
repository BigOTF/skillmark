"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createRoleProfile } from "@/app/actions/role-profiles";
import { Icon } from "@iconify/react";

type Skill = { id: string; name: string; type: string };
type Level = { id: string; level_number: number; name: string };

function AnimatedSelect({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: Level[];
  value: string;
  onChange: (v: string) => void;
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
    <div ref={containerRef} className="relative w-64">
      <input type="hidden" name={name} value={value} />

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900 bg-white"
      >
        <span>{selected ? `Level ${selected.level_number} — ${selected.name}` : "Select…"}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.15 }}
          className="text-slate-400"
        >
          <Icon icon="lucide:chevron-down" width={14} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute z-10 mt-1.5 w-full max-h-56 overflow-y-auto rounded-md border border-slate-200 bg-white shadow-lg py-1"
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
                    Level {l.level_number} — {l.name}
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

export function RoleProfileForm({ skills, levels }: { skills: Skill[]; levels: Level[] }) {
  const [state, formAction, pending] = useActionState(createRoleProfile, null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [targetLevels, setTargetLevels] = useState<Record<string, string>>({});

  function toggle(skillId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) {
        next.delete(skillId);
      } else {
        next.add(skillId);
        setTargetLevels((tl) =>
          tl[skillId] ? tl : { ...tl, [skillId]: levels[0]?.id ?? "" }
        );
      }
      return next;
    });
  }

  return (
    <form action={formAction} className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
      <div>
        <label htmlFor="name" className="block text-base font-medium text-slate-700 mb-1.5">
          Role name
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="Engineer II"
          className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-base font-medium text-slate-700 mb-1.5">
          Description (optional)
        </label>
        <input
          id="description"
          name="description"
          placeholder="Mid-level individual contributor"
          className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
        />
      </div>

      <div>
        <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
          Required skills &amp; target levels
        </h2>
        <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
          {skills.map((s) => (
            <div key={s.id} className="px-4 py-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="skillId"
                  value={s.id}
                  checked={selected.has(s.id)}
                  onChange={() => toggle(s.id)}
                  className="rounded"
                />
                <span className="text-sm text-slate-900">{s.name}</span>
                <span className="text-xs text-slate-400 ml-auto capitalize">{s.type}</span>
              </label>

              <AnimatePresence initial={false}>
                {selected.has(s.id) && (
                  <motion.div
                    key="target-level"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="mt-2 ml-7"
                  >
                    <AnimatedSelect
                      name={`targetLevel_${s.id}`}
                      options={levels}
                      value={targetLevels[s.id] ?? levels[0]?.id ?? ""}
                      onChange={(v) =>
                        setTargetLevels((tl) => ({ ...tl, [s.id]: v }))
                      }
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
          {!skills.length && (
            <p className="px-4 py-6 text-sm text-slate-500 text-center">
              No skills adopted yet — finish onboarding&apos;s skill library step first.
            </p>
          )}
        </div>
      </div>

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
        {pending ? "Publishing…" : "Publish role profile"}
        {!pending && <Icon icon="lucide:check" width={15} />}
      </motion.button>
    </form>
  );
}