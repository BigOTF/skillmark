import { Nav } from "@/components/landing/Nav"
import { Hero } from "@/components/landing/Hero";
import { LevelsSection } from "@/components/landing/LevelsSection";
import { ForTeams } from "@/components/landing/ForTeams";

export default function LandingPage() {
  return (
    <div
      style={{
        ["--ink" as string]: "#10181B",
        ["--paper" as string]: "#F3F4F1",
        ["--accent" as string]: "#1F6F5C",
        ["--brass" as string]: "#B8863C",
      }}
      className="min-h-screen bg-[var(--paper)] text-[var(--ink)]"
    >
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@500&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .font-display { font-family: 'Space Grotesk', system-ui, sans-serif; }
        .font-mono-num { font-family: 'JetBrains Mono', monospace; }
        @keyframes rise {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .rise { animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
      `}</style>

      <Nav />
      <Hero />
      <LevelsSection />
      <ForTeams />
    </div>
  );
}