import { LandingForm } from "@/components/LandingForm";

export default function Home() {
  return (
    <main id="main-content" className="pb-8">
      <header className="relative overflow-hidden border-b border-surface-border bg-surface">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] motion-safe:animate-shimmer"
          style={{
            background:
              "linear-gradient(105deg, transparent 0%, rgba(255, 255, 255, 0.05) 45%, transparent 55%)",
            backgroundSize: "200% 100%",
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-2xl flex-col gap-3 px-4 py-11 sm:px-6 sm:py-12 motion-safe:animate-fade-in-up">
          <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.28em] text-foreground/80 sm:text-xs">
            Ironclad Workouts
          </p>
          <h1 className="font-heading text-3xl font-bold uppercase leading-tight tracking-tight text-foreground sm:text-4xl">
            Build your kit
          </h1>
          <p className="max-w-prose text-base text-foreground-muted sm:text-lg">
            Add what you own. We line up the work to match.
          </p>
        </div>
      </header>
      <LandingForm />
    </main>
  );
}
