"use client";

import { useActionState, useState, useRef, useEffect } from "react";
import Link from "next/link";
import { inviteTeamMember } from "@/app/actions/org-admin";
import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";

type Manager = { id: string; email: string; full_name: string | null };

export function InviteForm({ managers }: { managers: Manager[] }) {
  const [state, formAction, pending] = useActionState(inviteTeamMember, null);
  const [role, setRole] = useState<"staff" | "manager">("staff");
  const [managerId, setManagerId] = useState("");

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
          <AnimatedSelect
            id="role"
            name="role"
            value={role}
            onChange={(v) => setRole(v as "staff" | "manager")}
            options={[
              { value: "staff", label: "Staff" },
              { value: "manager", label: "Manager" },
            ]}
          />
        </div>

        {role === "staff" && (
          <div>
            <label
              htmlFor="managerId"
              className="block text-base font-medium text-slate-700 mb-1.5"
            >
              Manager
            </label>
            <AnimatedSelect
              id="managerId"
              name="managerId"
              value={managerId}
              onChange={setManagerId}
              options={[
                { value: "", label: "No manager yet" },
                ...managers.map((m) => ({
                  value: m.id,
                  label: m.full_name ?? m.email,
                })),
              ]}
            />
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

type Option = { value: string; label: string };

function AnimatedSelect({
  id,
  name,
  value,
  onChange,
  options,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900 bg-white"
      >
        <span className={selected ? "" : "text-slate-400"}>
          {selected?.label ?? "Select…"}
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
            className="absolute z-10 mt-1.5 w-full rounded-md border border-slate-200 bg-white shadow-lg overflow-hidden py-1"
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
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}