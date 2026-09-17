"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@iconify/react";

export function ProfileSelector({
  profiles,
  selected,
}: {
  profiles: { id: string; name: string }[];
  selected?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedProfile = profiles.find((p) => p.id === selected);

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
      <label htmlFor="profile-trigger" className="block text-base font-medium text-slate-700 mb-1.5">
        Compare against role
      </label>

      <button
        id="profile-trigger"
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={!profiles.length}
        className="w-full flex items-center justify-between rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900 bg-white disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <span className={selectedProfile ? "" : "text-slate-400"}>
          {selectedProfile?.name ?? "Select a role profile…"}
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
            {profiles.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push(`/staff/profile?profile=${p.id}`);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm font-medium transition-colors ${
                    p.id === selected
                      ? "bg-slate-50 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    {p.name}
                    {p.id === selected && (
                      <Icon icon="lucide:check" width={14} className="text-slate-900" />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {!profiles.length && (
        <p className="text-xs text-slate-400 mt-1.5">
          No published role profiles yet — ask your org admin to create one.
        </p>
      )}
    </div>
  );
}