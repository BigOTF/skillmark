"use client";

import { useActionState } from "react";
import { updateOrgProfile } from "@/app/actions/org-settings";
import { Icon } from "@iconify/react";

export function SettingsForm({
  currentName,
  currentLogoUrl,
}: {
  currentName: string;
  currentLogoUrl: string;
}) {
  const [state, formAction, pending] = useActionState(updateOrgProfile, null);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="name" className="block text-base font-medium text-slate-700 mb-1.5">
          Organization name
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={currentName}
          className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
        />
      </div>

      <div>
        <label htmlFor="logoUrl" className="block text-base font-medium text-slate-700 mb-1.5">
          Logo URL
        </label>
        <input
          id="logoUrl"
          name="logoUrl"
          type="url"
          placeholder="https://..."
          defaultValue={currentLogoUrl}
          className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
        />
        <p className="text-xs text-slate-400 mt-1.5">
          Paste a link to an image — no file upload in this version.
        </p>
      </div>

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
        {pending ? "Saving…" : "Save changes"}
        {!pending && <Icon icon="lucide:check" width={15} />}
      </button>
    </form>
  );
}