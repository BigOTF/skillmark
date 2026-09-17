"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";

const LEVELS = [
  {
    n: 1,
    name: "Foundational",
    blurb: "Learns core practices with guidance",
    detail:
      "Someone here follows established patterns with support nearby. Assessments at this level check whether the fundamentals are in place, not whether they can work alone yet.",
  },
  {
    n: 2,
    name: "Developing",
    blurb: "Applies skills independently on routine work",
    detail:
      "Independent on familiar tasks, but still leans on others for anything new. Evidence at this level tends to be completed work, not judgment calls.",
  },
  {
    n: 3,
    name: "Practitioner",
    blurb: "Delivers reliably without oversight",
    detail:
      "The default target for most day-to-day roles. Work is delivered without oversight, and the evidence is concrete — things shipped, decisions made and owned.",
  },
  {
    n: 4,
    name: "Advanced",
    blurb: "Shapes how others approach the work",
    detail:
      "Influence starts to extend past someone's own output. Assessors look for signs that others are picking up their approach, not just that the work itself is strong.",
  },
  {
    n: 5,
    name: "Specialist",
    blurb: "Sets standards within a domain",
    detail:
      "Deep enough in a domain to define what good looks like. Evidence here often includes a standard, a doc, or a framework that other people now follow.",
  },
  {
    n: 6,
    name: "Leader",
    blurb: "Defines direction across teams",
    detail:
      "Direction-setting across teams, not just execution. What's assessed shifts from individual output to the outcomes of decisions made on others' behalf.",
  },
  {
    n: 7,
    name: "Distinguished",
    blurb: "Recognized authority beyond the org",
    detail:
      "Recognized outside the organization, not only inside it. The rarest level in the framework — reserved for people whose judgment is sought externally.",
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

  const isTop = level.n === 7;

  return (
    <div ref={ref} className="min-h-[68vh] flex items-center">
      <div
        className="flex items-center gap-5 rounded-md border px-6 py-5 w-full transition-all duration-300"
        style={{
          borderColor: isTop ? "var(--brass)" : "rgba(16,24,27,0.12)",
          backgroundColor: isTop ? "rgba(184,134,60,0.08)" : "white",
          opacity: isActive ? 1 : 0,
          transform: isActive ? "scale(1)" : "scale(0.97)",
          pointerEvents: isActive ? "auto" : "none",
        }}
        aria-hidden={!isActive}
      >
        <span
          className="font-mono-num text-lg shrink-0"
          style={{ color: isTop ? "var(--brass)" : "rgba(16,24,27,0.4)" }}
        >
          {String(level.n).padStart(2, "0")}
        </span>
        <div className="min-w-0">
          <p className="font-display text-2xl font-medium">{level.name}</p>
          <p className="text-lg text-(--ink)/55 mt-1 leading-snug">
            {level.blurb}
          </p>
        </div>
      </div>
    </div>
  );
}

export function LevelsSection() {
  const [active, setActive] = useState(1);
  const current = LEVELS.find((l) => l.n === active)!;

  return (
    <section id="how-it-works" className="border-t border-(--ink)/10">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-28 grid lg:grid-cols-[1fr_1.3fr] gap-16 items-center justify-center">
        <div className="lg:sticky lg:top-24 self-start h-fit">
          <p className="font-mono-num text-lg text-(--accent)">
            {String(current.n).padStart(2, "0")} / 07
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.n}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <h3 className="font-display text-5xl font-medium mt-5 leading-tight">
                {current.name}
              </h3>
              <p className="text-xl text-(--ink)/70 mt-6 leading-relaxed max-w-md">
                {current.detail}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div>
          {LEVELS.map((l) => (
            <LevelRow
              key={l.n}
              level={l}
              isActive={active === l.n}
              onActive={setActive}
            />
          ))}
        </div>
      </div>
    </section>
  );
}