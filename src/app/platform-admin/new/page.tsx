"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createTenant } from "@/app/actions/platform-admin";
import { Icon } from "@iconify/react";

export default function NewTenantPage() {
  const [state, formAction, pending] = useActionState(createTenant, null);

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/platform-admin"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6"
      >
        <Icon icon="lucide:arrow-left" width={14} />
        Tenants
      </Link>

      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
        <h1 className="text-xl font-semibold text-slate-900 mb-1">New tenant</h1>
        <p className="text-sm text-slate-500 mb-6">
          Create a client organization and invite their first admin.
        </p>

        <form action={formAction} className="space-y-5">
          <div>
            <label
              htmlFor="tenantName"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Organization name
            </label>
            <input
              id="tenantName"
              name="tenantName"
              required
              placeholder="Acme Inc."
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="subscriptionPlan"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Plan
              </label>
              <select
                id="subscriptionPlan"
                name="subscriptionPlan"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              >
                <option value="starter">Starter</option>
                <option value="growth">Growth</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="seatLimit"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Seat limit
              </label>
              <input
                id="seatLimit"
                name="seatLimit"
                type="number"
                defaultValue={25}
                min={1}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="orgAdminEmail"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Org admin email
            </label>
            <input
              id="orgAdminEmail"
              name="orgAdminEmail"
              type="email"
              required
              placeholder="admin@acme.com"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
            />
            <p className="text-xs text-slate-400 mt-1.5">
              They&apos;ll receive an email invite to set up their account.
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
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            {pending ? "Creating…" : "Create tenant & send invite"}
            {!pending && <Icon icon="lucide:send" width={15} />}
          </button>
        </form>
      </div>
    </div>
  );
}
