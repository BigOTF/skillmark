"use client";

import { useActionState, useState } from "react";
import { selectIndustryTemplate } from "@/app/actions/org-admin";
import { Icon } from "@iconify/react";

export function IndustryTemplateForm({
  templates,
}: {
  templates: { id: string; name: string; description: string | null }[];
}) {
  const [state, formAction, pending] = useActionState(selectIndustryTemplate, null);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-3">
        {templates.map((t) => (
          <label
            key={t.id}
            className={`block rounded-lg border px-4 py-4 cursor-pointer transition-colors ${
              selected === t.id
                ? "border-slate-900 bg-slate-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="templateId"
                value={t.id}
                checked={selected === t.id}
                onChange={() => setSelected(t.id)}
                className="mt-1"
              />
              <div>
                <p className="text-sm font-medium text-slate-900">{t.name}</p>
                {t.description && (
                  <p className="text-sm text-slate-500 mt-0.5">{t.description}</p>
                )}
              </div>
            </div>
          </label>
        ))}

        {!templates.length && (
          <p className="text-sm text-slate-500">
            No industry templates published yet — a platform admin needs to
            create one first.
          </p>
        )}
      </div>

      {state?.error && (
        <div className="rounded-md bg-red-50 border border-red-100 px-3 py-2">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={pending || !selected}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "Setting up…" : "Continue"}
        {!pending && <Icon icon="lucide:arrow-right" width={15} />}
      </button>
    </form>
  );
}
