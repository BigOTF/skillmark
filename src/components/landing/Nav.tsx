import Link from "next/link";

export function Nav() {
  return (
    <header className="max-w-6xl mx-auto px-6 sm:px-8 py-6 flex items-center justify-between">
      <span className="text-xl md:text-2xl font-semibold tracking-wider">Skillmark</span>
      <nav className="hidden sm:flex items-center gap-8 text-base font-medium text-[var(--ink)]/70">
        <a href="#how-it-works" className="hover:text-[var(--ink)] transition-all duration-300">
          How it works
        </a>
        <a href="#for-teams" className="hover:text-[var(--ink)] transition-all duration-300">
          For teams
        </a>
      </nav>
      <Link
        href="/login"
        className="flex items-center gap-1.5 rounded-md bg-[var(--ink)] text-[var(--paper)] px-6 py-3 text-base font-medium hover:opacity-90 transition-opacity"
      >
        Sign in
      </Link>
    </header>
  );
}