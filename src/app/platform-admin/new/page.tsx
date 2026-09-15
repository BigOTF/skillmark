"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { createTenant } from "@/app/actions/platform-admin";
import { Icon } from "@iconify/react";

const PLAN_OPTIONS = [
  { value: "starter", label: "Starter" },
  { value: "growth", label: "Growth" },
  { value: "enterprise", label: "Enterprise" },
] as const;

function PlanSelect() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<(typeof PLAN_OPTIONS)[number]>(
    PLAN_OPTIONS[0]
  );

  return (
    <div className="relative">
      <input type="hidden" name="subscriptionPlan" value={selected.value} />

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
      >
        {selected.label}
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <Icon icon="lucide:chevron-down" width={14} className="text-slate-400" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.ul
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              className="absolute z-20 mt-1.5 w-full rounded-md border border-slate-200 bg-white shadow-lg overflow-hidden"
            >
              {PLAN_OPTIONS.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(option);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm font-medium hover:bg-slate-50 ${
                      option.value === selected.value
                        ? "text-slate-900 font-medium"
                        : "text-slate-700"
                    }`}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function NewTenantPage() {
  const [state, formAction, pending] = useActionState(createTenant, null);

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/platform-admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 mb-6"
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
              className="block text-base font-medium text-slate-700 mb-1.5"
            >
              Organization name
            </label>
            <input
              id="tenantName"
              name="tenantName"
              required
              placeholder="Acme Inc."
              className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-medium text-slate-700 mb-1.5">
                Plan
              </label>
              <PlanSelect />
            </div>
            <div>
              <label
                htmlFor="seatLimit"
                className="block text-base font-medium text-slate-700 mb-1.5"
              >
                Seat limit
              </label>
              <input
                id="seatLimit"
                name="seatLimit"
                type="number"
                defaultValue={25}
                min={1}
                className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="orgAdminEmail"
              className="block text-base font-medium text-slate-700 mb-1.5"
            >
              Org admin email
            </label>
            <input
              id="orgAdminEmail"
              name="orgAdminEmail"
              type="email"
              required
              placeholder="admin@acme.com"
              className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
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
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-3 text-base font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            {pending ? "Creating…" : "Create tenant & send invite"}
            {!pending && <Icon icon="lucide:send" width={15} />}
          </button>
        </form>
      </div>
    </div>
  );
}