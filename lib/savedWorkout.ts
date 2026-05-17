import type { ExerciseDbExercise } from "@/lib/exerciseDb";

export type SavedWorkout = ExerciseDbExercise & {
  plannedReps: string;
  plannedSets: string;
  plannedWeight: string;
};
