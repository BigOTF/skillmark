import Link from "next/link";
import { Icon } from "@iconify/react";

export function Hero() {
  return (
    <section className="max-w-6xl mx-auto px-6 sm:px-8 pt-14 pb-20 flex items-center justify-center flex-col">
      <h1 className="text-5xl md:text-[115px] font-semibold tracking-wide leading-25 text-center">
        Skills your whole org can read the same way
      </h1>
      <p className="mt-6 text-xl text-center max-w-lg leading-relaxed">
        Skillmark turns fuzzy job-title judgment into a shared, seven-level
        framework — so a &ldquo;senior&rdquo; means the same thing in
        engineering as it does in support.
      </p>
      <div className="mt-9 flex items-center gap-5">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] text-white px-6 py-3.5 text-base font-medium hover:opacity-90 transition-opacity"
        >
          Get started
          <Icon icon="lucide:arrow-right" width={16} />
        </Link>
        <a
          href="#how-it-works"
          className="text-base font-medium text-[var(--ink)]/70 hover:text-[var(--ink)] transition-colors"
        >
          See how it works
        </a>
      </div>
    </section>
  );
}