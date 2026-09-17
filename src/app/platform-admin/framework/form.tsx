"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { addSkill } from "@/app/actions/framework";
import { Icon } from "@iconify/react";

type Option = { value: string; label: string };

function AnimatedSelect({
  name,
  options,
  value,
  onChange,
  label,
}: {
  name: string;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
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
    <div ref={containerRef} className="relative max-w-xs">
      <label htmlFor={`${name}-trigger`} className="block text-base font-medium text-slate-700 mb-1.5">
        {label}
      </label>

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
                    onChange(option.value);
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

export function FrameworkForm() {
  const [state, formAction, pending] = useActionState(addSkill, null);
  const [type, setType] = useState("technical");

  return (
    <form
      action={formAction}
      className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
    >
      <h2 className="text-base font-semibold text-slate-900">Add a skill</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-base font-medium text-slate-700 mb-1.5">
            Name
          </label>
          <input
            id="name"
            name="name"
            required
            placeholder="Data Engineering"
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          />
        </div>
        <div>
          <label htmlFor="category" className="block text-base font-medium text-slate-700 mb-1.5">
            Category
          </label>
          <input
            id="category"
            name="category"
            placeholder="Technical"
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="block text-base font-medium text-slate-700 mb-1.5">
          Description
        </label>
        <input
          id="description"
          name="description"
          placeholder="What this skill covers"
          className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
        />
      </div>

      <AnimatedSelect
        name="type"
        label="Type"
        value={type}
        onChange={setType}
        options={[
          { value: "technical", label: "Technical" },
          { value: "behavioral", label: "Behavioral" },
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

      <motion.button
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
      >
        {pending ? "Adding…" : "Add skill"}
        {!pending && <Icon icon="lucide:plus" width={15} />}
      </motion.button>
    </form>
  );
}