"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getExerciseRequirements } from "@/lib/exerciseRequirements";
import type { SavedWorkout } from "@/lib/savedWorkout";

function titleCase(value: string): string {
  return value
    .split(/[\s-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function plannedSetCount(workout: SavedWorkout): number {
  return Math.max(1, Number(workout.plannedSets) || 3);
}

export function MyWorkoutList() {
  const [workouts, setWorkouts] = useState<SavedWorkout[]>([]);
  const [backHref, setBackHref] = useState("/workout");
  const [started, setStarted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const [checkedSets, setCheckedSets] = useState<Record<string, boolean[]>>({});
  const [checkedWorkouts, setCheckedWorkouts] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const saved = window.localStorage.getItem("ironclad-workout-list");
    if (!saved) return;
    setWorkouts(JSON.parse(saved) as SavedWorkout[]);
    setBackHref(window.localStorage.getItem("ironclad-last-workout-url") ?? "/workout");
  }, []);

  useEffect(() => {
    if (!started) return;
    const interval = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [started]);

  function removeWorkout(id: string) {
    setWorkouts((current) => {
      const next = current.filter((item) => item.id !== id);
      window.localStorage.setItem("ironclad-workout-list", JSON.stringify(next));
      return next;
    });
  }

  function startWorkout() {
    setStarted(true);
    setElapsed(0);
    setLaps([]);
    setCheckedWorkouts({});
    setCheckedSets(
      Object.fromEntries(workouts.map((workout) => [workout.id, Array(plannedSetCount(workout)).fill(false)])),
    );
  }

  function toggleSet(workout: SavedWorkout, index: number) {
    setCheckedSets((current) => {
      const sets = current[workout.id] ?? Array(plannedSetCount(workout)).fill(false);
      const next = sets.map((checked, i) => (i === index ? !checked : checked));
      return { ...current, [workout.id]: next };
    });
  }

  function toggleWorkout(id: string) {
    setCheckedWorkouts((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-foreground/70">
            Ironclad Workouts
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold uppercase text-foreground">My workout list</h1>
        </div>
        <Link
          href={backHref}
          className="font-heading text-sm font-semibold uppercase tracking-wide text-foreground underline-offset-4 hover:underline"
        >
          Back to workouts
        </Link>
      </div>

      {workouts.length > 0 ? (
        <>
          {!started ? (
            <button
              type="button"
              onClick={startWorkout}
              className="mt-8 rounded-sm bg-foreground px-5 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-black shadow-card"
            >
              Start workout
            </button>
          ) : (
            <section className="mt-8 rounded-sm border border-white/20 bg-surface-card p-5 shadow-card">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-foreground-muted">Stopwatch</p>
                  <p className="font-heading text-4xl font-bold text-foreground">{formatTime(elapsed)}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLaps((current) => [...current, elapsed])}
                    className="rounded-sm border border-white/20 px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-foreground hover:bg-white/10"
                  >
                    Lap
                  </button>
                  <button
                    type="button"
                    onClick={() => setStarted(false)}
                    className="rounded-sm border border-white/20 px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-foreground hover:bg-white/10"
                  >
                    Stop
                  </button>
                </div>
              </div>

              {laps.length > 0 ? (
                <ol className="mt-4 grid gap-2 text-sm text-foreground-muted sm:grid-cols-2">
                  {laps.map((lap, index) => (
                    <li key={`${lap}-${index}`} className="rounded-sm border border-white/10 px-3 py-2">
                      Lap {index + 1}: {formatTime(lap)}
                    </li>
                  ))}
                </ol>
              ) : null}
            </section>
          )}

          <div className="mt-8 grid gap-4">
          {workouts.map((exercise) => (
            <article key={exercise.id} className="rounded-sm border border-surface-border bg-surface-card p-5 shadow-card">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/55">
                    {titleCase(exercise.equipment)}
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-semibold uppercase text-foreground">
                    {titleCase(exercise.name)}
                  </h2>
                  <p className="mt-2 text-sm text-foreground-muted">
                    Equipment needed: {getExerciseRequirements(exercise).map(titleCase).join(", ")}
                  </p>
                  <p className="mt-1 text-sm text-foreground-muted">
                    Target: {titleCase(exercise.target)} · Body part: {titleCase(exercise.bodyPart)}
                  </p>
                  <p className="mt-1 text-sm text-foreground-muted">
                    Plan: {exercise.plannedSets || "3"} sets × {exercise.plannedReps || "?"} reps
                    {exercise.plannedWeight ? ` · ${exercise.plannedWeight}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  {started ? (
                    <label className="flex items-center gap-2 rounded-sm border border-white/15 px-3 py-2 text-sm font-semibold text-foreground-muted">
                      <input
                        type="checkbox"
                        checked={!!checkedWorkouts[exercise.id]}
                        onChange={() => toggleWorkout(exercise.id)}
                        className="accent-white"
                      />
                      Workout done
                    </label>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => removeWorkout(exercise.id)}
                    className="rounded-sm border border-white/15 px-3 py-2 text-sm font-semibold text-foreground-muted hover:text-foreground"
                  >
                    Remove
                  </button>
                </div>
              </div>
              {started ? (
                <div className="mt-5 grid gap-2 sm:grid-cols-3">
                  {Array.from({ length: plannedSetCount(exercise) }).map((_, index) => (
                    <label key={index} className="flex items-center gap-2 rounded-sm border border-white/10 px-3 py-2 text-sm text-foreground-muted">
                      <input
                        type="checkbox"
                        checked={!!checkedSets[exercise.id]?.[index]}
                        onChange={() => toggleSet(exercise, index)}
                        className="accent-white"
                      />
                      Set {index + 1}
                    </label>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
        </>
      ) : (
        <div className="mt-8 rounded-sm border border-surface-border bg-surface-card p-6 text-center shadow-card">
          <h2 className="font-heading text-xl font-semibold uppercase text-foreground">No workouts added</h2>
          <p className="mt-2 text-sm text-foreground-muted">Add workouts from the workout results page.</p>
        </div>
      )}
    </section>
  );
}
