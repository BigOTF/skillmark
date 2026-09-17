"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createCampaign } from "@/app/actions/campaigns";
import { Icon } from "@iconify/react";

type Skill = { id: string; name: string; type: string };
type Member = { id: string; email: string; full_name: string | null; role: string };
type Profile = { id: string; name: string; skillIds: string[] };
type Option = { value: string; label: string };

function AnimatedSelect({
  name,
  options,
  value,
  onChange,
  label,
  hint,
  placeholder,
}: {
  name: string;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
  label: string;
  hint?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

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
      <label htmlFor={`${name}-trigger`} className="block text-base font-medium text-slate-700 mb-1.5">
        {label}
      </label>

      <input type="hidden" name={name} value={value} />

      <button
        id={`${name}-trigger`}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900 bg-white"
      >
        <span className={selected ? "" : "text-slate-400"}>
          {selected?.label ?? placeholder ?? "Select…"}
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
            {options.map((option) => (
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

      {hint && <p className="text-xs text-slate-400 mt-1.5">{hint}</p>}
    </div>
  );
}

export function CampaignForm({
  skills,
  members,
  profiles,
}: {
  skills: Skill[];
  members: Member[];
  profiles: Profile[];
}) {
  const [state, formAction, pending] = useActionState(createCampaign, null);
  const [scope, setScope] = useState<"org_wide" | "individual">("org_wide");
  const [roleProfileId, setRoleProfileId] = useState<string>("");
  const [checkedSkills, setCheckedSkills] = useState<Set<string>>(new Set());

  function handleProfileChange(id: string) {
    setRoleProfileId(id);
    const profile = profiles.find((p) => p.id === id);
    if (profile) {
      // Auto-check the profile's skills — additive, doesn't clear anything
      // already manually checked.
      setCheckedSkills((prev) => new Set([...prev, ...profile.skillIds]));
    }
  }

  function toggleSkill(skillId: string) {
    setCheckedSkills((prev) => {
      const next = new Set(prev);
      next.has(skillId) ? next.delete(skillId) : next.add(skillId);
      return next;
    });
  }

  return (
    <form action={formAction} className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
      <input type="hidden" name="roleProfileId" value={roleProfileId} />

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

      {profiles.length > 0 && (
        <AnimatedSelect
          name="profile"
          label="Use a role profile (optional)"
          value={roleProfileId}
          onChange={handleProfileChange}
          placeholder="Pick skills manually instead"
          hint="Auto-checks that role's skills below — you can still adjust them."
          options={profiles.map((p) => ({ value: p.id, label: p.name }))}
        />
      )}

      <div className="grid grid-cols-2 gap-4">
        <AnimatedSelect
          name="scope"
          label="Scope"
          value={scope}
          onChange={(v) => setScope(v as "org_wide" | "individual")}
          options={[
            { value: "org_wide", label: "Everyone" },
            { value: "individual", label: "Specific people" },
          ]}
        />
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
          {skills.map((s) => (
            <label
              key={s.id}
              className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-slate-50"
            >
              <input
                type="checkbox"
                name="skillId"
                value={s.id}
                checked={checkedSkills.has(s.id)}
                onChange={() => toggleSkill(s.id)}
                className="rounded"
              />
              <span className="text-sm text-slate-900">{s.name}</span>
              <span className="text-xs text-slate-400 ml-auto capitalize">{s.type}</span>
            </label>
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
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
              Who&apos;s included
            </h2>
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
              {members.map((m) => (
                <label
                  key={m.id}
                  className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-slate-50"
                >
                  <input type="checkbox" name="participantId" value={m.id} className="rounded" />
                  <span className="text-sm text-slate-900">{m.full_name ?? m.email}</span>
                  <span className="text-xs text-slate-400 ml-auto capitalize">{m.role}</span>
                </label>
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
        {pending ? "Launching…" : "Launch campaign"}
        {!pending && <Icon icon="lucide:rocket" width={15} />}
      </motion.button>
    </form>
  );
}