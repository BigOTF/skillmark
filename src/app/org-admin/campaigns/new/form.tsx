"use client";

import { useActionState, useState } from "react";
import { createCampaign } from "@/app/actions/campaigns";
import { Icon } from "@iconify/react";

type Skill = { id: string; name: string; type: string };
type Member = { id: string; email: string; full_name: string | null; role: string };

export function CampaignForm({ skills, members }: { skills: Skill[]; members: Member[] }) {
  const [state, formAction, pending] = useActionState(createCampaign, null);
  const [scope, setScope] = useState<"org_wide" | "individual">("org_wide");

  return (
    <form action={formAction} className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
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
        <div>
          <label htmlFor="scope" className="block text-base font-medium text-slate-700 mb-1.5">
            Scope
          </label>
          <select
            id="scope"
            name="scope"
            value={scope}
            onChange={(e) => setScope(e.target.value as "org_wide" | "individual")}
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          >
            <option value="org_wide">Everyone</option>
            <option value="individual">Specific people</option>
          </select>
        </div>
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
              <input type="checkbox" name="skillId" value={s.id} className="rounded" />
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

      {scope === "individual" && (
        <div>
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
        </div>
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
        {pending ? "Launching…" : "Launch campaign"}
        {!pending && <Icon icon="lucide:rocket" width={15} />}
      </button>
    </form>
  );
}
