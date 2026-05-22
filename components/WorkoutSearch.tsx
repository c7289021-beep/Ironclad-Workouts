"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ExerciseDbExercise } from "@/lib/exerciseDb";
import { getExerciseRequirements } from "@/lib/exerciseRequirements";
import type { SavedWorkout } from "@/lib/savedWorkout";

const WORKOUT_LIST_STORAGE_KEY = "ironclad-workout-list";
const WORKOUT_LIST_UPDATED_EVENT = "ironclad-workout-list-updated";

function titleCase(value: string): string {
  return value
    .split(/[\s-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const POPULAR_NAMES = new Set([
  "push up",
  "sit up",
  "crunch",
  "bodyweight squat",
  "reverse lunge",
  "front plank",
  "pull up",
  "bench dip",
  "bench step up",
  "bench press",
  "dumbbell bench press",
  "barbell bench press",
  "dumbbell row",
  "barbell squat",
  "barbell deadlift",
  "barbell bent over row",
  "dumbbell shoulder press",
  "dumbbell curl",
  "kettlebell swing",
  "kettlebell goblet squat",
  "cable seated row",
  "cable lat pulldown",
  "band row",
  "band chest press",
  "stationary bike interval",
]);

function fallbackInstructions(exercise: ExerciseDbExercise): string[] {
  const name = exercise.name.toLowerCase();

  if (name.includes("bench press")) {
    return [
      "Lie on the bench with your feet on the floor.",
      "Hold the bar or dumbbells above your chest with arms straight.",
      "Bend your elbows and lower the weight to your mid-chest.",
      "Press the weight back up until your arms are straight.",
      "Repeat for the planned reps.",
    ];
  }

  if (name.includes("push up")) {
    return [
      "Start face down in a high plank with hands on the floor.",
      "Keep your legs extended and your body straight.",
      "Bend your elbows and lower your chest toward the floor.",
      "Push through your hands until your arms are straight again.",
      "Repeat.",
    ];
  }

  if (name.includes("sit up") || name.includes("crunch")) {
    return [
      "Lie on your back with your knees bent.",
      "Place your hands across your chest or lightly behind your head.",
      "Lift your upper body toward your knees.",
      "Lower your upper body back to the floor.",
      "Repeat.",
    ];
  }

  if (name.includes("squat")) {
    return [
      "Stand with your feet about shoulder-width apart.",
      "Bend your knees and hips to lower your body.",
      "Lower until your thighs are near parallel to the floor.",
      "Push through your feet to stand back up.",
      "Repeat.",
    ];
  }

  if (name.includes("row")) {
    return [
      "Hold the weight, band, or cable with your arms extended.",
      "Hinge slightly forward or sit upright depending on the row type.",
      "Pull your hands toward your ribs.",
      "Lower the weight or handle until your arms are extended again.",
      "Repeat.",
    ];
  }

  return [
    `Set up for the ${exercise.name} using ${exercise.equipment}.`,
    "Move into the starting position.",
    "Perform the main movement for one rep.",
    "Return to the starting position.",
    "Repeat for the planned reps.",
  ];
}

export function WorkoutSearch({ exercises }: { exercises: ExerciseDbExercise[] }) {
  const [hasLoadedWorkoutList, setHasLoadedWorkoutList] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ExerciseDbExercise | null>(null);
  const [workoutList, setWorkoutList] = useState<SavedWorkout[]>([]);
  const [plannedSets, setPlannedSets] = useState("3");
  const [plannedReps, setPlannedReps] = useState("10");
  const [plannedWeight, setPlannedWeight] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem(WORKOUT_LIST_STORAGE_KEY);
    if (saved) setWorkoutList(JSON.parse(saved) as SavedWorkout[]);
    setHasLoadedWorkoutList(true);
  }, []);

  useEffect(() => {
    if (!hasLoadedWorkoutList) return;
    window.localStorage.setItem(WORKOUT_LIST_STORAGE_KEY, JSON.stringify(workoutList));
    window.dispatchEvent(new CustomEvent(WORKOUT_LIST_UPDATED_EVENT, { detail: workoutList }));
  }, [hasLoadedWorkoutList, workoutList]);

  useEffect(() => {
    function handleWorkoutListUpdated(event: Event) {
      setWorkoutList((event as CustomEvent<SavedWorkout[]>).detail);
    }

    function handleStorage(event: StorageEvent) {
      if (event.key !== WORKOUT_LIST_STORAGE_KEY) return;
      setWorkoutList(event.newValue ? (JSON.parse(event.newValue) as SavedWorkout[]) : []);
    }

    window.addEventListener(WORKOUT_LIST_UPDATED_EVENT, handleWorkoutListUpdated);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(WORKOUT_LIST_UPDATED_EVENT, handleWorkoutListUpdated);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    const queryString = searchParams.toString();
    window.localStorage.setItem("ironclad-last-workout-url", `${pathname}${queryString ? `?${queryString}` : ""}`);
  }, [pathname, searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return exercises;
    return exercises.filter((exercise) =>
      [exercise.name, exercise.equipment, exercise.bodyPart, exercise.target, ...getExerciseRequirements(exercise)]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [exercises, query]);

  const visible = selected ? filtered.filter((exercise) => exercise.id !== selected.id) : filtered;
  const popular = visible.filter((exercise) => POPULAR_NAMES.has(exercise.name.toLowerCase()));
  const other = visible.filter((exercise) => !POPULAR_NAMES.has(exercise.name.toLowerCase()));

  function addWorkout(exercise: ExerciseDbExercise) {
    setWorkoutList((current) => {
      if (current.some((item) => item.id === exercise.id)) return current;
      return [...current, { ...exercise, plannedReps, plannedSets, plannedWeight }];
    });
  }

  function renderCards(items: ExerciseDbExercise[]) {
    return (
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((exercise) => (
          <article
            key={exercise.id}
            className="rounded-sm border border-surface-border bg-surface-card p-5 shadow-card transition motion-safe:hover:border-white/25"
          >
            <button
              type="button"
              onClick={() => setSelected(exercise)}
              className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/55">
              {titleCase(exercise.equipment)}
            </p>
            <h2 className="mt-2 font-heading text-xl font-semibold uppercase leading-tight text-foreground">
              {titleCase(exercise.name)}
            </h2>
            <dl className="mt-4 grid gap-2 text-sm">
              <div>
                <dt className="text-foreground-muted">Equipment needed</dt>
                <dd className="font-medium text-foreground">
                  {getExerciseRequirements(exercise).map(titleCase).join(", ")}
                </dd>
              </div>
              <div>
                <dt className="text-foreground-muted">Body part</dt>
                <dd className="font-medium text-foreground">{titleCase(exercise.bodyPart)}</dd>
              </div>
              <div>
                <dt className="text-foreground-muted">Target</dt>
                <dd className="font-medium text-foreground">{titleCase(exercise.target)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-foreground/70">
              View steps
            </p>
            </button>
          </article>
        ))}
      </div>
    );
  }

  return (
    <section className="mt-8">
      <label className="block font-heading text-sm font-semibold uppercase tracking-wide text-foreground" htmlFor="exercise-search">
        Search workouts
      </label>
      <input
        id="exercise-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name, equipment, muscle..."
        className="mt-2 w-full rounded-sm border border-white/15 bg-black px-4 py-3 text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      />
      <p className="mt-2 text-sm text-foreground-muted">
        Showing {filtered.length} of {exercises.length}
      </p>

      <Link
        href="/my-workout-list"
        className="mt-4 inline-block rounded-sm border border-white/20 px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-foreground hover:bg-white/10"
      >
        My workout list ({workoutList.length})
      </Link>

      {selected ? (
        <section className="mt-6 rounded-sm border border-white/20 bg-surface-card p-5 shadow-card">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/55">
                {titleCase(selected.equipment)}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold uppercase leading-tight text-foreground">
                {titleCase(selected.name)}
              </h2>
              <p className="mt-2 text-sm text-foreground-muted">
                Target: {titleCase(selected.target)} · Body part: {titleCase(selected.bodyPart)}
              </p>
              <p className="mt-1 text-sm text-foreground-muted">
                Equipment needed: {getExerciseRequirements(selected).map(titleCase).join(", ")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-sm border border-white/15 px-3 py-2 text-sm font-semibold text-foreground-muted transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Close
            </button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="planned-sets" className="block text-sm font-medium text-foreground">
                Sets
              </label>
              <input
                id="planned-sets"
                value={plannedSets}
                onChange={(e) => setPlannedSets(e.target.value)}
                inputMode="numeric"
                className="mt-2 w-full rounded-sm border border-white/15 bg-black px-3 py-2 text-foreground"
              />
            </div>
            <div>
              <label htmlFor="planned-reps" className="block text-sm font-medium text-foreground">
                Reps
              </label>
              <input
                id="planned-reps"
                value={plannedReps}
                onChange={(e) => setPlannedReps(e.target.value)}
                inputMode="numeric"
                className="mt-2 w-full rounded-sm border border-white/15 bg-black px-3 py-2 text-foreground"
              />
            </div>
            <div>
              <label htmlFor="planned-weight" className="block text-sm font-medium text-foreground">
                Weight (if applicable)
              </label>
              <input
                id="planned-weight"
                value={plannedWeight}
                onChange={(e) => setPlannedWeight(e.target.value)}
                placeholder="ex: 135 lb"
                className="mt-2 w-full rounded-sm border border-white/15 bg-black px-3 py-2 text-foreground"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => addWorkout(selected)}
            disabled={workoutList.some((item) => item.id === selected.id)}
            className="mt-5 rounded-sm border border-white/20 px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-foreground transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {workoutList.some((item) => item.id === selected.id) ? "Added" : "Add workout"}
          </button>

          <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm text-foreground-muted">
            {(selected.instructions?.length ? selected.instructions : fallbackInstructions(selected)).map(
              (step, index) => (
                <li key={`${selected.id}-step-${index}`} className="pl-1">
                  {step}
                </li>
              ),
            )}
          </ol>
        </section>
      ) : null}

      {filtered.length > 0 ? (
        <>
          {popular.length > 0 ? (
            <>
              <h2 className="mt-8 border-b border-white/15 pb-2 font-heading text-lg font-semibold uppercase tracking-wide text-foreground">
                Popular
              </h2>
              {renderCards(popular)}
            </>
          ) : null}

          {other.length > 0 ? (
            <>
              <h2 className="mt-10 border-b border-white/15 pb-2 font-heading text-lg font-semibold uppercase tracking-wide text-foreground">
                Other workouts
              </h2>
              {renderCards(other)}
            </>
          ) : null}
        </>
      ) : (
        <div className="mt-5 rounded-sm border border-surface-border bg-surface-card p-6 text-center shadow-card">
          <h2 className="font-heading text-xl font-semibold uppercase tracking-wide text-foreground">
            No matches
          </h2>
        </div>
      )}
    </section>
  );
}
