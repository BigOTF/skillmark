"use client";

import { useActionState, useState } from "react";
import { createRoleProfile } from "@/app/actions/role-profiles";
import { Icon } from "@iconify/react";

type Skill = { id: string; name: string; type: string };
type Level = { id: string; level_number: number; name: string };

export function RoleProfileForm({ skills, levels }: { skills: Skill[]; levels: Level[] }) {
  const [state, formAction, pending] = useActionState(createRoleProfile, null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggle(skillId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(skillId) ? next.delete(skillId) : next.add(skillId);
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

              {selected.has(s.id) && (
                <div className="mt-2 ml-7">
                  <select
                    name={`targetLevel_${s.id}`}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
                  >
                    {levels.map((l) => (
                      <option key={l.id} value={l.id}>
                        Level {l.level_number} — {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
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

      <button
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-3 text-base font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "Publishing…" : "Publish role profile"}
        {!pending && <Icon icon="lucide:check" width={15} />}
      </button>
    </form>
  );
}
