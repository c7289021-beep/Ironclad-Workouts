type ExerciseLike = {
  equipment: string;
  name: string;
};

export function getExerciseRequirements(exercise: ExerciseLike): string[] {
  const name = exercise.name.toLowerCase();
  const equipment = exercise.equipment.toLowerCase();

  if (name === "bench press") return ["bench", "barbell"];
  if (name.includes("dumbbell bench press")) return ["bench", "dumbbell"];
  if (name.includes("barbell bench press")) return ["bench", "barbell"];
  if (name.includes("bench") && equipment === "dumbbell") return ["bench", "dumbbell"];
  if (name.includes("bench") && equipment === "barbell") return ["bench", "barbell"];

  return [equipment];
}

export function hasRequiredEquipment(exercise: ExerciseLike, available: Set<string>): boolean {
  return getExerciseRequirements(exercise).every((item) => available.has(item));
}
