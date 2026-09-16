"use client";

import { useActionState } from "react";
import { updateTenantSkills } from "@/app/actions/org-admin";
import { Icon } from "@iconify/react";

type Skill = {
  id: string;
  included: boolean;
  name: string;
  description: string | null;
  type: string;
};

export function SkillLibraryForm({ skills }: { skills: Skill[] }) {
  const [state, formAction, pending] = useActionState(updateTenantSkills, null);

  const technical = skills.filter((s) => s.type === "technical");
  const behavioral = skills.filter((s) => s.type === "behavioral");

  return (
    <form action={formAction} className="space-y-6">
      {technical.length > 0 && (
        <SkillGroup title="Technical" skills={technical} />
      )}
      {behavioral.length > 0 && (
        <SkillGroup title="Behavioral" skills={behavioral} />
      )}

      {!skills.length && (
        <p className="text-sm text-slate-500">
          No skills came through from the selected template.
        </p>
      )}

      {state?.error && (
        <div className="rounded-md bg-red-50 border border-red-100 px-3 py-2">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "Saving…" : "Continue"}
        {!pending && <Icon icon="lucide:arrow-right" width={15} />}
      </button>
    </form>
  );
}

function SkillGroup({ title, skills }: { title: string; skills: Skill[] }) {
  return (
    <div>
      <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
        {title}
      </h2>
      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
        {skills.map((s) => (
          <label
            key={s.id}
            className="flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-slate-50"
          >
            <input
              type="checkbox"
              name="skillId"
              value={s.id}
              defaultChecked={s.included}
              className="mt-1"
            />
            <div>
              <p className="text-sm font-medium text-slate-900">{s.name}</p>
              {s.description && (
                <p className="text-sm text-slate-500 mt-0.5">{s.description}</p>
              )}
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
