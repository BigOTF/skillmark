"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { inviteTeamMember } from "@/app/actions/org-admin";
import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";

type Option = { value: string; label: string };

function AnimatedSelect({
  name,
  options,
  defaultValue,
  label,
}: {
  name: string;
  options: Option[];
  defaultValue: string;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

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

      {/* Carries the value for form submission */}
      <input type="hidden" name={name} value={value} />

      <button
        id={`${name}-trigger`}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900 bg-white"
      >
        {selected.label}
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
            className="absolute z-10 mt-1.5 w-full rounded-md border border-slate-200 bg-white shadow-lg overflow-hidden py-1"
          >
            {options.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => {
                    setValue(option.value);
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
    </div>
  );
}

export default function InviteTeamPage() {
  const [state, formAction, pending] = useActionState(inviteTeamMember, null);

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
      <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
        Step 3 of 3 — Setup
      </p>
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Invite your team</h1>
      <p className="text-base text-slate-500 mb-8">
        Invite people one at a time. You can invite more later from your
        dashboard.
      </p>

      <form action={formAction} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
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

        <AnimatedSelect
          name="role"
          label="Role"
          defaultValue="staff"
          options={[
            { value: "staff", label: "Staff" },
            { value: "manager", label: "Manager" },
          ]}
        />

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
    </div>
  );
}