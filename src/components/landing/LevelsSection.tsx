"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

const LEVELS = [
  {
    n: 1,
    name: "Foundational",
    detail: "Someone here follows established patterns with support nearby. Assessments at this level check whether the fundamentals are in place, not whether they can work alone yet.",
  },
  {
    n: 2,
    name: "Developing",
    detail: "Independent on familiar tasks, but still leans on others for anything new. Evidence at this level tends to be completed work, not judgment calls.",
  },
  {
    n: 3,
    name: "Practitioner",
    detail: "The default target for most day-to-day roles. Work is delivered without oversight, and the evidence is concrete — things shipped, decisions made and owned.",
  },
  {
    n: 4,
    name: "Advanced",
    detail: "Influence starts to extend past someone's own output. Assessors look for signs that others are picking up their approach, not just that the work itself is strong.",
  },
  {
    n: 5,
    name: "Specialist",
    detail: "Deep enough in a domain to define what good looks like. Evidence here often includes a standard, a doc, or a framework that other people now follow.",
  },
  {
    n: 6,
    name: "Leader",
    detail: "Direction-setting across teams, not just execution. What's assessed shifts from individual output to the outcomes of decisions made on others' behalf.",
  },
  {
    n: 7,
    name: "Distinguished",
    detail: "Recognized outside the organization, not only inside it. The rarest level in the framework — reserved for people whose judgment is sought externally.",
  },
];

function LevelRow({
  level,
  isActive,
  onActive,
}: {
  level: (typeof LEVELS)[number];
  isActive: boolean;
  onActive: (n: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });

  useEffect(() => {
    if (inView) onActive(level.n);
  }, [inView, level.n, onActive]);

  return (
    <div ref={ref} className="relative pl-10 py-10">
      <span
        className={`absolute left-0 top-11 h-3 w-3 rounded-full transition-all duration-300 ${
          isActive ? "bg-emerald-600 ring-4 ring-emerald-100" : "bg-slate-200"
        }`}
      />
      <p
        className={`text-sm transition-colors duration-300 ${
          isActive ? "text-emerald-600" : "text-slate-400"
        }`}
      >
        Level {String(level.n).padStart(2, "0")}
      </p>
      <p
        className={`text-2xl font-medium mt-2 transition-colors duration-300 ${
          isActive ? "text-slate-900" : "text-slate-300"
        }`}
      >
        {level.name}
      </p>
      <p
        className={`text-base mt-2 max-w-md leading-relaxed transition-colors duration-300 ${
          isActive ? "text-slate-600" : "text-slate-300"
        }`}
      >
        {level.detail}
      </p>
    </div>
  );
}

export function LevelsSection() {
  const [active, setActive] = useState(1);
  const activeIndex = LEVELS.findIndex((l) => l.n === active);
  const progressPct = (activeIndex / (LEVELS.length - 1)) * 100;

  return (
    <section id="how-it-works" className="border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-28 grid lg:grid-cols-[1fr_1.3fr] gap-16">
        <div className="lg:sticky lg:top-24 self-start h-fit">
          <h2 className="text-4xl font-medium text-slate-900">
            Seven levels, one shared language
          </h2>
          <p className="text-lg mt-5 max-w-sm text-slate-600">
            Every skill is assessed against the same seven-level scale, so a
            level means the same thing no matter which skill or which team
            you&apos;re looking at.
          </p>
        </div>

        <div className="relative">
          {/* base line */}
          <div className="absolute left-[5px] top-11 bottom-11 w-px bg-slate-200" />
          {/* progress line */}
          <div
            className="absolute left-[5px] top-11 w-px bg-emerald-600 transition-all duration-500 ease-out"
            style={{ height: `calc((100% - 5.5rem) * ${progressPct / 100})` }}
          />

          {LEVELS.map((l) => (
            <LevelRow key={l.n} level={l} isActive={active === l.n} onActive={setActive} />
          ))}
        </div>
      </div>
    </section>
  );
}