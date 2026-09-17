"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { inviteTeamMember } from "@/app/actions/org-admin";
import { Icon } from "@iconify/react";

type Manager = { id: string; email: string; full_name: string | null };

export function InviteForm({ managers }: { managers: Manager[] }) {
  const [state, formAction, pending] = useActionState(inviteTeamMember, null);
  const [role, setRole] = useState<"staff" | "manager">("staff");

  return (
    <>
      <form
        action={formAction}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <div>
          <label htmlFor="email" className="block text-base font-medium text-slate-700 mb-1.5">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="name@company.com"
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          />
        </div>

        <div>
          <label htmlFor="role" className="block text-base font-medium text-slate-700 mb-1.5">
            Role
          </label>
          <select
            id="role"
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as "staff" | "manager")}
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          >
            <option value="staff">Staff</option>
            <option value="manager">Manager</option>
          </select>
        </div>

        {role === "staff" && (
          <div>
            <label
              htmlFor="managerId"
              className="block text-base font-medium text-slate-700 mb-1.5"
            >
              Manager
            </label>
            <select
              id="managerId"
              name="managerId"
              className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
            >
              <option value="">No manager yet</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name ?? m.email}
                </option>
              ))}
            </select>
            {!managers.length && (
              <p className="text-xs text-slate-400 mt-1.5">
                No managers invited yet — invite one first if you want to
                assign this person to someone.
              </p>
            )}
          </div>
        )}

        {state?.error && (
          <div className="rounded-md bg-red-50 border border-red-100 px-3 py-2">
            <p className="text-sm text-red-700">{state.error}</p>
          </div>
        )}
        {state?.success && (
          <div className="rounded-md bg-emerald-50 border border-emerald-100 px-3 py-2">
            <p className="text-sm text-emerald-700">{state.success}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-3 text-base font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
        >
          {pending ? "Sending…" : "Send invite"}
          {!pending && <Icon icon="lucide:send" width={15} />}
        </button>
      </form>

      <Link
        href="/org-admin"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mt-6"
      >
        Finish setup — go to dashboard
        <Icon icon="lucide:arrow-right" width={14} />
      </Link>
    </>
  );
}
