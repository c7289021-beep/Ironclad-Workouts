"use client";

import { useEffect, useState } from "react";
import type { ExerciseDbExercise } from "@/lib/exerciseDb";
import type { SavedWorkout } from "@/lib/savedWorkout";

const WORKOUT_LIST_STORAGE_KEY = "ironclad-workout-list";
const WORKOUT_LIST_UPDATED_EVENT = "ironclad-workout-list-updated";

type WorkoutLength = "short" | "medium" | "long";

const WORKOUT_LENGTHS: Record<WorkoutLength, { label: string; count: number }> = {
  short: { label: "Short", count: 4 },
  medium: { label: "Medium", count: 6 },
  long: { label: "Long", count: 8 },
};

const MUSCLE_GROUPS = [
  { id: "pecs", label: "Pecs", aliases: ["pectorals", "chest", "push up", "press", "fly"] },
  { id: "biceps", label: "Biceps", aliases: ["biceps", "curl", "chin up"] },
  { id: "triceps", label: "Triceps", aliases: ["triceps", "dip", "pushdown", "extension", "skull crusher"] },
  { id: "calves", label: "Calves", aliases: ["calves", "calf"] },
  { id: "delts", label: "Delts", aliases: ["delts", "shoulders", "lateral raise", "front raise", "press"] },
  { id: "lats", label: "Lats", aliases: ["lats", "pulldown", "pull up", "row"] },
  { id: "upper-back", label: "Upper Back", aliases: ["upper back", "rear delts", "row", "face pull"] },
  { id: "abs", label: "Abs", aliases: ["abs", "waist", "core", "sit up", "crunch", "plank"] },
  { id: "obliques", label: "Obliques", aliases: ["obliques", "woodchop", "side bend", "twist"] },
  { id: "quads", label: "Quads", aliases: ["quads", "squat", "lunge", "step up"] },
  { id: "hamstrings", label: "Hamstrings", aliases: ["hamstrings", "deadlift", "hinge", "romanian"] },
  { id: "glutes", label: "Glutes", aliases: ["glutes", "hip thrust", "bridge", "swing", "lunge"] },
  { id: "cardio", label: "Cardio", aliases: ["cardio", "cardiovascular", "bike", "ergometer", "burpee"] },
  { id: "full-body", label: "Full Body", aliases: ["full body", "conditioning", "power", "carry"] },
] as const;

type MuscleId = (typeof MUSCLE_GROUPS)[number]["id"];

function titleCase(value: string): string {
  return value
    .split(/[\s-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function exerciseText(exercise: ExerciseDbExercise): string {
  return `${exercise.name} ${exercise.target} ${exercise.bodyPart}`.toLowerCase();
}

function matchesMuscle(exercise: ExerciseDbExercise, muscleId: MuscleId): boolean {
  const muscle = MUSCLE_GROUPS.find((group) => group.id === muscleId);
  if (!muscle) return false;
  const text = exerciseText(exercise);
  return muscle.aliases.some((alias) => text.includes(alias));
}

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

function generateWorkout(
  exercises: ExerciseDbExercise[],
  selectedMuscles: MuscleId[],
  length: WorkoutLength,
  seed: number,
): ExerciseDbExercise[] {
  const targetCount = WORKOUT_LENGTHS[length].count;
  const muscles = selectedMuscles.length > 0 ? selectedMuscles : MUSCLE_GROUPS.map((group) => group.id);
  const used = new Set<string>();
  const output: ExerciseDbExercise[] = [];

  const buckets = muscles.map((muscle, muscleIndex) => {
    const matches = exercises.filter((exercise) => matchesMuscle(exercise, muscle));
    const offset = matches.length > 0 ? (seed + muscleIndex) % matches.length : 0;
    return [...matches.slice(offset), ...matches.slice(0, offset)];
  });

  while (output.length < targetCount && buckets.some((bucket) => bucket.length > 0)) {
    for (const bucket of buckets) {
      let next = bucket.shift();
      while (next && used.has(next.id)) {
        next = bucket.shift();
      }
      if (!next) continue;
      used.add(next.id);
      output.push(next);
      if (output.length === targetCount) break;
    }
  }

  if (output.length < targetCount) {
    for (const exercise of exercises) {
      if (used.has(exercise.id)) continue;
      output.push(exercise);
      if (output.length === targetCount) break;
    }
  }

  return output;
}

export function WorkoutGenerator({ exercises }: { exercises: ExerciseDbExercise[] }) {
  const [hasLoadedWorkoutList, setHasLoadedWorkoutList] = useState(false);
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleId[]>([]);
  const [length, setLength] = useState<WorkoutLength>("medium");
  const [seed, setSeed] = useState(0);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [selected, setSelected] = useState<ExerciseDbExercise | null>(null);
  const [workoutList, setWorkoutList] = useState<SavedWorkout[]>([]);
  const [generated, setGenerated] = useState<ExerciseDbExercise[]>([]);
  const [generatedLength, setGeneratedLength] = useState<WorkoutLength>(length);
  const [showMuscleError, setShowMuscleError] = useState(false);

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

  function toggleMuscle(muscle: MuscleId) {
    setShowMuscleError(false);
    setSelectedMuscles((current) =>
      current.includes(muscle) ? current.filter((item) => item !== muscle) : [...current, muscle],
    );
  }

  function toSavedWorkout(exercise: ExerciseDbExercise): SavedWorkout {
    return {
      ...exercise,
      plannedSets: generatedLength === "long" ? "4" : "3",
      plannedReps: generatedLength === "short" ? "8" : "10",
      plannedWeight: "",
    };
  }

  function handleGenerate() {
    if (selectedMuscles.length === 0) {
      setShowMuscleError(true);
      return;
    }
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    setHasGenerated(true);
    setSelected(null);
    setGeneratedLength(length);
    setGenerated(generateWorkout(exercises, selectedMuscles, length, nextSeed));
  }

  function addWorkout(exercise: ExerciseDbExercise) {
    setWorkoutList((current) => {
      const alreadyExists = current.some((item) => item.id === exercise.id);
      return alreadyExists ? current : [...current, toSavedWorkout(exercise)];
    });
  }

  function addAllGenerated() {
    setWorkoutList((current) => {
      const existing = new Set(current.map((item) => item.id));
      const newItems = generated.filter((exercise) => !existing.has(exercise.id)).map(toSavedWorkout);
      return [...current, ...newItems];
    });
  }

  return (
    <section className="mt-8 rounded-sm border border-surface-border bg-surface-card p-5 shadow-card">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-heading text-lg font-semibold uppercase tracking-wide text-foreground">
            Workout generator
          </h2>
          <p className="mt-1 text-sm text-foreground-muted">
            Pick muscles, choose a length, and generate from exercises that match your equipment.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerate}
          className="mt-3 rounded-sm bg-foreground px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-black transition hover:bg-accent-hover sm:mt-0"
        >
          Generate
        </button>
      </div>

      <fieldset className="mt-5">
        <legend className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">
          Muscles
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {MUSCLE_GROUPS.map((muscle) => {
            const active = selectedMuscles.includes(muscle.id);
            return (
              <button
                key={muscle.id}
                type="button"
                onClick={() => toggleMuscle(muscle.id)}
                aria-pressed={active}
                className={`rounded-sm border px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "border-white bg-foreground text-black"
                    : "border-white/15 bg-white/[0.04] text-foreground hover:bg-white/10"
                }`}
              >
                {muscle.label}
              </button>
            );
          })}
        </div>
        {showMuscleError ? (
          <p className="mt-3 text-sm font-medium text-red-200" role="alert" aria-live="polite">
            Select at least one muscle before generating a workout.
          </p>
        ) : null}
      </fieldset>

      <fieldset className="mt-5">
        <legend className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground">
          Workout length
        </legend>
        <div className="mt-3 flex flex-wrap gap-4">
          {(Object.keys(WORKOUT_LENGTHS) as WorkoutLength[]).map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="radio"
                checked={length === option}
                onChange={() => setLength(option)}
                className="accent-white"
              />
              {WORKOUT_LENGTHS[option].label} ({WORKOUT_LENGTHS[option].count})
            </label>
          ))}
        </div>
      </fieldset>

      {selected ? (
        <section className="mt-6 rounded-sm border border-white/20 bg-black p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/55">
                {titleCase(selected.equipment)}
              </p>
              <h3 className="mt-2 font-heading text-2xl font-semibold uppercase leading-tight text-foreground">
                {titleCase(selected.name)}
              </h3>
              <p className="mt-2 text-sm text-foreground-muted">
                Target: {titleCase(selected.target)} · Body part: {titleCase(selected.bodyPart)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-sm border border-white/15 px-3 py-2 text-sm font-semibold text-foreground-muted transition hover:text-foreground"
            >
              Close
            </button>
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
            {(selected.instructions?.length ? selected.instructions : fallbackInstructions(selected)).map((step, index) => (
              <li key={`${selected.id}-step-${index}`} className="pl-1">
                {step}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {hasGenerated && generated.length > 0 ? (
        <>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-foreground-muted">
              Generated {generated.length} workouts. Click any workout to see instructions.
            </p>
            <button
              type="button"
              onClick={addAllGenerated}
              disabled={generated.every((exercise) => workoutList.some((item) => item.id === exercise.id))}
              className="rounded-sm border border-white/20 px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-foreground transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add all
            </button>
          </div>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {generated.map((exercise, index) => {
              const isAdded = workoutList.some((item) => item.id === exercise.id);
              return (
                <li key={`${exercise.id}-${index}`} className="rounded-sm border border-white/10 bg-black p-4">
                  <button
                    type="button"
                    onClick={() => setSelected(exercise)}
                    className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/55">
                      {index + 1} · {titleCase(exercise.equipment)}
                    </p>
                    <h3 className="mt-2 font-heading text-lg font-semibold uppercase text-foreground">
                      {titleCase(exercise.name)}
                    </h3>
                    <p className="mt-1 text-sm text-foreground-muted">
                      {titleCase(exercise.target)} · {titleCase(exercise.bodyPart)}
                    </p>
                    <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-foreground/70">
                      View steps
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => addWorkout(exercise)}
                    disabled={isAdded}
                    className="mt-4 rounded-sm border border-white/20 px-3 py-2 font-heading text-xs font-semibold uppercase tracking-wide text-foreground transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isAdded ? "Added" : "Add workout"}
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      ) : hasGenerated ? (
        <p className="mt-5 text-sm text-foreground-muted">
          No matching exercises yet. Try selecting more equipment on the setup page.
        </p>
      ) : null}
    </section>
  );
}
