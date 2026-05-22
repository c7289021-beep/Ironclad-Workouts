import Link from "next/link";
import { WorkoutGenerator } from "@/components/WorkoutGenerator";
import { WorkoutSearch } from "@/components/WorkoutSearch";
import { getExercisesForSelection } from "@/lib/exerciseDb";
import { parseWorkoutSelection, selectionLabel } from "@/lib/workoutSelection";

type WorkoutPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function WorkoutPage({ searchParams }: WorkoutPageProps) {
  const params = searchParams ? await searchParams : {};
  const selection = parseWorkoutSelection(params);
  const result = await getExercisesForSelection(selection);
  const exercises = result.exercises;

  return (
    <main id="main-content" className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="motion-safe:animate-fade-in-up sm:flex sm:items-start sm:justify-between sm:gap-6">
        <div>
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-foreground/70">
            Ironclad Workouts
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold uppercase tracking-tight text-foreground sm:text-4xl">
            Matching exercises
          </h1>
          <p className="mt-3 max-w-2xl text-base text-foreground-muted">
            Showing movements that match: {selectionLabel(selection)}.
          </p>
        </div>
        <Link
          href="/meal-planner"
          className="mt-5 inline-flex shrink-0 items-center justify-center rounded-sm border border-white/20 px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-foreground transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:mt-1"
        >
          Meal planner
        </Link>
      </div>

      <section className="mt-8 rounded-sm border border-surface-border bg-surface-card p-5 shadow-card">
        <h2 className="font-heading text-base font-semibold uppercase tracking-wide text-foreground">
          Equipment matched
        </h2>
        {result.equipmentUsed.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {result.equipmentUsed.map((equipment) => (
              <span
                key={equipment}
                className="rounded-sm border border-white/15 bg-white/[0.06] px-3 py-1 text-sm text-foreground"
              >
                {equipment}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-foreground-muted">
            No equipment categories matched this setup yet. Add weighted equipment or choose bodyweight, bands,
            cable, or pull-up access.
          </p>
        )}
      </section>

      {!result.ok && result.reason === "missing-key" ? (
        <section className="mt-6 rounded-sm border border-red-400/30 bg-red-950/30 p-5">
          <h2 className="font-heading text-base font-semibold uppercase tracking-wide text-red-200">
            Workout data key needed
          </h2>
          <p className="mt-2 text-sm text-red-100/90">
            Add a workout data key as <code className="font-mono">EXERCISEDB_API_KEY</code> or{" "}
            <code className="font-mono">RAPIDAPI_KEY</code>, then restart the dev server.
          </p>
        </section>
      ) : null}

      {!result.ok && result.reason === "request-failed" ? (
        <section className="mt-6 rounded-sm border border-red-400/30 bg-red-950/30 p-5">
          <h2 className="font-heading text-base font-semibold uppercase tracking-wide text-red-200">
            Some workout results could not load
          </h2>
          <p className="mt-2 text-sm text-red-100/90">{result.message}</p>
        </section>
      ) : null}

      {exercises.length > 0 ? (
        <>
          <WorkoutGenerator exercises={exercises} />
          <WorkoutSearch exercises={exercises} />
        </>
      ) : result.ok ? (
        <section className="mt-8 rounded-sm border border-surface-border bg-surface-card p-6 text-center shadow-card">
          <h2 className="font-heading text-xl font-semibold uppercase tracking-wide text-foreground">
            No exercises found
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-foreground-muted">
            Try adding dumbbells, kettlebells, a bar, bands, cable access, or bodyweight equipment on the setup page.
          </p>
        </section>
      ) : null}

      <p className="mt-10">
        <Link
          href="/"
          className="font-heading font-semibold uppercase tracking-wide text-foreground underline-offset-4 transition hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          Back to equipment setup
        </Link>
      </p>
    </main>
  );
}
