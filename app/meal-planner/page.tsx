import { BackToWorkoutsLink } from "@/components/BackToWorkoutsLink";
import { MealPlanner } from "@/components/MealPlanner";

export default function MealPlannerPage() {
  return (
    <main id="main-content" className="pb-8">
      <header className="relative overflow-hidden border-b border-surface-border bg-surface">
        <div className="mx-auto max-w-2xl px-4 py-11 sm:px-6 sm:py-12">
          <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.28em] text-foreground/80 sm:text-xs">
            Ironclad Workouts
          </p>
          <h1 className="font-heading text-3xl font-bold uppercase leading-tight tracking-tight text-foreground sm:text-4xl">
            Meal planner
          </h1>
          <p className="mt-3 max-w-prose text-base text-foreground-muted sm:text-lg">
            Choose a weekly or monthly food budget and get simple budget-friendly meal ideas.
          </p>
          <BackToWorkoutsLink />
        </div>
      </header>
      <MealPlanner />
    </main>
  );
}
