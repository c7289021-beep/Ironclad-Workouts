import type { EquipmentId, LoadKind } from "@/lib/profile";
import { hasRequiredEquipment } from "@/lib/exerciseRequirements";
import type { WorkoutSelection } from "@/lib/workoutSelection";

export type ExerciseDbExercise = {
  bodyPart: string;
  equipment: string;
  gifUrl?: string;
  id: string;
  name: string;
  target: string;
  secondaryMuscles?: string[];
  instructions?: string[];
};

export type ExerciseFetchResult =
  | { ok: true; exercises: ExerciseDbExercise[]; equipmentUsed: string[] }
  | { ok: false; reason: "missing-key"; exercises: []; equipmentUsed: string[] }
  | { ok: false; reason: "request-failed"; message: string; exercises: ExerciseDbExercise[]; equipmentUsed: string[] };

const EQUIPMENT_TO_EXERCISE_DB: Record<EquipmentId, string[]> = {
  bodyweight: ["body weight"],
  bands: ["band", "resistance band"],
  bench: ["bench"],
  pullup: ["body weight"],
  cable: ["cable"],
  cardio: ["stationary bike", "upper body ergometer"],
};

const LOAD_TO_EXERCISE_DB: Record<LoadKind, string[]> = {
  plate: ["weighted"],
  bar: ["barbell", "olympic barbell"],
  dumbbell: ["dumbbell"],
  kettlebell: ["kettlebell"],
};

type ExerciseTemplate = {
  baseName: string;
  bodyPart: string;
  equipment: string;
  target: string;
  variants: string[];
};

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function expandExerciseTemplates(templates: ExerciseTemplate[]): ExerciseDbExercise[] {
  return templates.flatMap((template) =>
    template.variants.map((variant) => ({
      id: `local-extra-${slug(template.equipment)}-${slug(variant)}-${slug(template.baseName)}`,
      name: `${variant} ${template.baseName}`,
      equipment: template.equipment,
      bodyPart: template.bodyPart,
      target: template.target,
    })),
  );
}

const POPULAR_EXERCISE_ORDER = [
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
];

function popularityRank(name: string): number {
  const index = POPULAR_EXERCISE_ORDER.indexOf(name.toLowerCase());
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

const LOCAL_EXERCISES: ExerciseDbExercise[] = [
  { id: "local-push-up", name: "push up", equipment: "body weight", bodyPart: "chest", target: "pectorals" },
  { id: "local-sit-up", name: "sit up", equipment: "body weight", bodyPart: "waist", target: "abs" },
  { id: "local-crunch", name: "crunch", equipment: "body weight", bodyPart: "waist", target: "abs" },
  { id: "local-jumping-jack", name: "jumping jack", equipment: "body weight", bodyPart: "cardio", target: "cardiovascular system" },
  { id: "local-leg-raise", name: "leg raise", equipment: "body weight", bodyPart: "waist", target: "abs" },
  { id: "local-bicycle-crunch", name: "bicycle crunch", equipment: "body weight", bodyPart: "waist", target: "obliques" },
  { id: "local-superman", name: "superman", equipment: "body weight", bodyPart: "back", target: "lower back" },
  { id: "local-wide-push-up", name: "wide push up", equipment: "body weight", bodyPart: "chest", target: "pectorals" },
  { id: "local-diamond-push-up", name: "diamond push up", equipment: "body weight", bodyPart: "upper arms", target: "triceps" },
  { id: "local-pike-push-up", name: "pike push up", equipment: "body weight", bodyPart: "shoulders", target: "delts" },
  { id: "local-squat", name: "bodyweight squat", equipment: "body weight", bodyPart: "upper legs", target: "quads" },
  { id: "local-split-squat", name: "split squat", equipment: "body weight", bodyPart: "upper legs", target: "quads" },
  { id: "local-wall-sit", name: "wall sit", equipment: "body weight", bodyPart: "upper legs", target: "quads" },
  { id: "local-glute-bridge", name: "glute bridge", equipment: "body weight", bodyPart: "upper legs", target: "glutes" },
  { id: "local-single-leg-glute-bridge", name: "single leg glute bridge", equipment: "body weight", bodyPart: "upper legs", target: "glutes" },
  { id: "local-calf-raise", name: "standing calf raise", equipment: "body weight", bodyPart: "lower legs", target: "calves" },
  { id: "local-lunge", name: "reverse lunge", equipment: "body weight", bodyPart: "upper legs", target: "glutes" },
  { id: "local-plank", name: "front plank", equipment: "body weight", bodyPart: "waist", target: "abs" },
  { id: "local-side-plank", name: "side plank", equipment: "body weight", bodyPart: "waist", target: "obliques" },
  { id: "local-dead-bug", name: "dead bug", equipment: "body weight", bodyPart: "waist", target: "abs" },
  { id: "local-bird-dog", name: "bird dog", equipment: "body weight", bodyPart: "waist", target: "core" },
  { id: "local-mountain-climber", name: "mountain climber", equipment: "body weight", bodyPart: "cardio", target: "cardiovascular system" },
  { id: "local-burpee", name: "burpee", equipment: "body weight", bodyPart: "cardio", target: "cardiovascular system" },
  { id: "local-pull-up", name: "pull up", equipment: "body weight", bodyPart: "back", target: "lats" },
  { id: "local-chin-up", name: "chin up", equipment: "body weight", bodyPart: "back", target: "lats" },
  { id: "local-hanging-knee-raise", name: "hanging knee raise", equipment: "body weight", bodyPart: "waist", target: "abs" },
  { id: "local-bench-dip", name: "bench dip", equipment: "bench", bodyPart: "upper arms", target: "triceps" },
  { id: "local-bench-press", name: "bench press", equipment: "bench", bodyPart: "chest", target: "pectorals" },
  { id: "local-step-up", name: "bench step up", equipment: "bench", bodyPart: "upper legs", target: "glutes" },
  { id: "local-incline-push-up", name: "incline push up", equipment: "bench", bodyPart: "chest", target: "pectorals" },
  { id: "local-decline-push-up", name: "decline push up", equipment: "bench", bodyPart: "chest", target: "pectorals" },
  { id: "local-bench-bulgarian-split-squat", name: "bulgarian split squat", equipment: "bench", bodyPart: "upper legs", target: "quads" },
  { id: "local-bench-hip-thrust", name: "bench hip thrust", equipment: "bench", bodyPart: "upper legs", target: "glutes" },
  { id: "local-bench-box-squat", name: "box squat to bench", equipment: "bench", bodyPart: "upper legs", target: "quads" },
  { id: "local-band-row", name: "band row", equipment: "band", bodyPart: "back", target: "upper back" },
  { id: "local-band-press", name: "band chest press", equipment: "band", bodyPart: "chest", target: "pectorals" },
  { id: "local-band-pull-apart", name: "band pull apart", equipment: "band", bodyPart: "shoulders", target: "rear delts" },
  { id: "local-band-lat-pulldown", name: "band lat pulldown", equipment: "band", bodyPart: "back", target: "lats" },
  { id: "local-band-face-pull", name: "band face pull", equipment: "band", bodyPart: "shoulders", target: "rear delts" },
  { id: "local-band-biceps-curl", name: "band biceps curl", equipment: "band", bodyPart: "upper arms", target: "biceps" },
  { id: "local-band-triceps-extension", name: "band triceps extension", equipment: "band", bodyPart: "upper arms", target: "triceps" },
  { id: "local-band-deadlift", name: "band deadlift", equipment: "band", bodyPart: "upper legs", target: "hamstrings" },
  { id: "local-band-squat", name: "band squat", equipment: "band", bodyPart: "upper legs", target: "quads" },
  { id: "local-cable-row", name: "cable seated row", equipment: "cable", bodyPart: "back", target: "upper back" },
  { id: "local-cable-pushdown", name: "cable triceps pushdown", equipment: "cable", bodyPart: "upper arms", target: "triceps" },
  { id: "local-cable-lat-pulldown", name: "cable lat pulldown", equipment: "cable", bodyPart: "back", target: "lats" },
  { id: "local-cable-chest-fly", name: "cable chest fly", equipment: "cable", bodyPart: "chest", target: "pectorals" },
  { id: "local-cable-lateral-raise", name: "cable lateral raise", equipment: "cable", bodyPart: "shoulders", target: "delts" },
  { id: "local-cable-biceps-curl", name: "cable biceps curl", equipment: "cable", bodyPart: "upper arms", target: "biceps" },
  { id: "local-cable-woodchop", name: "cable woodchop", equipment: "cable", bodyPart: "waist", target: "obliques" },
  { id: "local-dumbbell-press", name: "dumbbell bench press", equipment: "dumbbell", bodyPart: "chest", target: "pectorals" },
  { id: "local-dumbbell-row", name: "one arm dumbbell row", equipment: "dumbbell", bodyPart: "back", target: "lats" },
  { id: "local-dumbbell-rdl", name: "dumbbell romanian deadlift", equipment: "dumbbell", bodyPart: "upper legs", target: "hamstrings" },
  { id: "local-dumbbell-goblet-squat", name: "dumbbell goblet squat", equipment: "dumbbell", bodyPart: "upper legs", target: "quads" },
  { id: "local-dumbbell-lunge", name: "dumbbell reverse lunge", equipment: "dumbbell", bodyPart: "upper legs", target: "glutes" },
  { id: "local-dumbbell-shoulder-press", name: "dumbbell shoulder press", equipment: "dumbbell", bodyPart: "shoulders", target: "delts" },
  { id: "local-dumbbell-lateral-raise", name: "dumbbell lateral raise", equipment: "dumbbell", bodyPart: "shoulders", target: "delts" },
  { id: "local-dumbbell-curl", name: "dumbbell curl", equipment: "dumbbell", bodyPart: "upper arms", target: "biceps" },
  { id: "local-dumbbell-skull-crusher", name: "dumbbell skull crusher", equipment: "dumbbell", bodyPart: "upper arms", target: "triceps" },
  { id: "local-dumbbell-farmer-carry", name: "dumbbell farmer carry", equipment: "dumbbell", bodyPart: "forearms", target: "forearms" },
  { id: "local-kb-swing", name: "kettlebell swing", equipment: "kettlebell", bodyPart: "upper legs", target: "glutes" },
  { id: "local-kb-goblet-squat", name: "kettlebell goblet squat", equipment: "kettlebell", bodyPart: "upper legs", target: "quads" },
  { id: "local-kb-clean", name: "kettlebell clean", equipment: "kettlebell", bodyPart: "full body", target: "power" },
  { id: "local-kb-press", name: "kettlebell press", equipment: "kettlebell", bodyPart: "shoulders", target: "delts" },
  { id: "local-kb-row", name: "kettlebell row", equipment: "kettlebell", bodyPart: "back", target: "lats" },
  { id: "local-kb-deadlift", name: "kettlebell deadlift", equipment: "kettlebell", bodyPart: "upper legs", target: "hamstrings" },
  { id: "local-kb-turkish-get-up", name: "turkish get up", equipment: "kettlebell", bodyPart: "full body", target: "stability" },
  { id: "local-barbell-squat", name: "barbell squat", equipment: "barbell", bodyPart: "upper legs", target: "quads" },
  { id: "local-barbell-row", name: "barbell bent over row", equipment: "barbell", bodyPart: "back", target: "upper back" },
  { id: "local-barbell-deadlift", name: "barbell deadlift", equipment: "barbell", bodyPart: "upper legs", target: "hamstrings" },
  { id: "local-barbell-bench-press", name: "barbell bench press", equipment: "barbell", bodyPart: "chest", target: "pectorals" },
  { id: "local-barbell-overhead-press", name: "barbell overhead press", equipment: "barbell", bodyPart: "shoulders", target: "delts" },
  { id: "local-barbell-hip-thrust", name: "barbell hip thrust", equipment: "barbell", bodyPart: "upper legs", target: "glutes" },
  { id: "local-barbell-curl", name: "barbell curl", equipment: "barbell", bodyPart: "upper arms", target: "biceps" },
  { id: "local-weighted-sit-up", name: "weighted sit up", equipment: "weighted", bodyPart: "waist", target: "abs" },
  { id: "local-weighted-plank", name: "weighted plank", equipment: "weighted", bodyPart: "waist", target: "abs" },
  { id: "local-weighted-push-up", name: "weighted push up", equipment: "weighted", bodyPart: "chest", target: "pectorals" },
  { id: "local-weighted-step-up", name: "weighted step up", equipment: "weighted", bodyPart: "upper legs", target: "glutes" },
  { id: "local-bike-interval", name: "stationary bike interval", equipment: "stationary bike", bodyPart: "cardio", target: "cardiovascular system" },
  { id: "local-bike-steady", name: "stationary bike steady ride", equipment: "stationary bike", bodyPart: "cardio", target: "cardiovascular system" },
  { id: "local-erg-sprint", name: "upper body ergometer sprint", equipment: "upper body ergometer", bodyPart: "cardio", target: "cardiovascular system" },
];

const EXTRA_LOCAL_EXERCISES: ExerciseDbExercise[] = expandExerciseTemplates([
  { baseName: "push up", equipment: "body weight", bodyPart: "chest", target: "pectorals", variants: ["tempo", "paused", "eccentric", "close grip", "wide grip"] },
  { baseName: "squat", equipment: "body weight", bodyPart: "upper legs", target: "quads", variants: ["tempo", "paused", "jump", "narrow stance", "wide stance"] },
  { baseName: "lunge", equipment: "body weight", bodyPart: "upper legs", target: "glutes", variants: ["forward", "reverse", "walking", "lateral", "curtsy"] },
  { baseName: "plank", equipment: "body weight", bodyPart: "waist", target: "abs", variants: ["long lever", "shoulder tap", "knee tap", "rocking", "three point"] },
  { baseName: "glute bridge", equipment: "body weight", bodyPart: "upper legs", target: "glutes", variants: ["paused", "marching", "single leg", "feet elevated", "tempo"] },
  { baseName: "pull up", equipment: "body weight", bodyPart: "back", target: "lats", variants: ["strict", "eccentric", "paused", "wide grip", "close grip"] },
  { baseName: "hanging raise", equipment: "body weight", bodyPart: "waist", target: "abs", variants: ["knee", "leg", "oblique knee", "slow eccentric", "paused"] },
  { baseName: "burpee", equipment: "body weight", bodyPart: "cardio", target: "cardiovascular system", variants: ["step back", "jump", "push up", "broad jump", "low impact"] },
  { baseName: "step up", equipment: "bench", bodyPart: "upper legs", target: "glutes", variants: ["low", "high", "lateral", "knee drive", "tempo"] },
  { baseName: "bench dip", equipment: "bench", bodyPart: "upper arms", target: "triceps", variants: ["bent knee", "straight leg", "paused", "tempo", "feet elevated"] },
  { baseName: "bench split squat", equipment: "bench", bodyPart: "upper legs", target: "quads", variants: ["rear foot elevated", "front foot elevated", "paused", "tempo", "short stance"] },
  { baseName: "bench hip thrust", equipment: "bench", bodyPart: "upper legs", target: "glutes", variants: ["paused", "tempo", "single leg", "frog stance", "constant tension"] },
  { baseName: "band row", equipment: "band", bodyPart: "back", target: "upper back", variants: ["seated", "standing", "single arm", "paused", "high row"] },
  { baseName: "band press", equipment: "band", bodyPart: "chest", target: "pectorals", variants: ["standing", "split stance", "single arm", "paused", "low angle"] },
  { baseName: "band squat", equipment: "band", bodyPart: "upper legs", target: "quads", variants: ["front loaded", "tempo", "paused", "wide stance", "pulse"] },
  { baseName: "band curl", equipment: "band", bodyPart: "upper arms", target: "biceps", variants: ["standing", "single arm", "hammer", "tempo", "constant tension"] },
  { baseName: "band triceps pressdown", equipment: "band", bodyPart: "upper arms", target: "triceps", variants: ["overhand", "underhand", "single arm", "paused", "tempo"] },
  { baseName: "band deadlift", equipment: "band", bodyPart: "upper legs", target: "hamstrings", variants: ["romanian", "sumo", "tempo", "paused", "staggered stance"] },
  { baseName: "cable row", equipment: "cable", bodyPart: "back", target: "upper back", variants: ["seated", "standing", "wide grip", "close grip", "single arm"] },
  { baseName: "cable pulldown", equipment: "cable", bodyPart: "back", target: "lats", variants: ["wide grip", "close grip", "neutral grip", "single arm", "straight arm"] },
  { baseName: "cable chest fly", equipment: "cable", bodyPart: "chest", target: "pectorals", variants: ["high to low", "low to high", "midline", "single arm", "paused"] },
  { baseName: "cable lateral raise", equipment: "cable", bodyPart: "shoulders", target: "delts", variants: ["single arm", "behind back", "lean away", "paused", "tempo"] },
  { baseName: "cable curl", equipment: "cable", bodyPart: "upper arms", target: "biceps", variants: ["straight bar", "rope", "single arm", "hammer", "tempo"] },
  { baseName: "cable woodchop", equipment: "cable", bodyPart: "waist", target: "obliques", variants: ["high to low", "low to high", "half kneeling", "standing", "slow"] },
  { baseName: "dumbbell press", equipment: "dumbbell", bodyPart: "chest", target: "pectorals", variants: ["flat", "incline", "floor", "neutral grip", "single arm"] },
  { baseName: "dumbbell row", equipment: "dumbbell", bodyPart: "back", target: "lats", variants: ["one arm", "chest supported", "renegade", "paused", "elbow out"] },
  { baseName: "dumbbell squat", equipment: "dumbbell", bodyPart: "upper legs", target: "quads", variants: ["goblet", "front rack", "sumo", "tempo", "paused"] },
  { baseName: "dumbbell deadlift", equipment: "dumbbell", bodyPart: "upper legs", target: "hamstrings", variants: ["romanian", "sumo", "single leg", "staggered stance", "paused"] },
  { baseName: "dumbbell shoulder press", equipment: "dumbbell", bodyPart: "shoulders", target: "delts", variants: ["seated", "standing", "neutral grip", "single arm", "push press"] },
  { baseName: "dumbbell curl", equipment: "dumbbell", bodyPart: "upper arms", target: "biceps", variants: ["supinated", "hammer", "incline", "concentration", "tempo"] },
  { baseName: "kettlebell swing", equipment: "kettlebell", bodyPart: "upper legs", target: "glutes", variants: ["two hand", "one hand", "dead stop", "power", "tempo"] },
  { baseName: "kettlebell squat", equipment: "kettlebell", bodyPart: "upper legs", target: "quads", variants: ["goblet", "front rack", "sumo", "paused", "tempo"] },
  { baseName: "kettlebell press", equipment: "kettlebell", bodyPart: "shoulders", target: "delts", variants: ["strict", "push press", "single arm", "half kneeling", "bottoms up"] },
  { baseName: "kettlebell row", equipment: "kettlebell", bodyPart: "back", target: "lats", variants: ["one arm", "gorilla", "renegade", "paused", "staggered stance"] },
  { baseName: "barbell squat", equipment: "barbell", bodyPart: "upper legs", target: "quads", variants: ["back", "front", "box", "paused", "tempo"] },
  { baseName: "barbell deadlift", equipment: "barbell", bodyPart: "upper legs", target: "hamstrings", variants: ["conventional", "sumo", "romanian", "paused", "tempo"] },
  { baseName: "barbell press", equipment: "barbell", bodyPart: "shoulders", target: "delts", variants: ["overhead", "push", "strict", "behind neck", "paused"] },
  { baseName: "barbell row", equipment: "barbell", bodyPart: "back", target: "upper back", variants: ["bent over", "pendlay", "underhand", "wide grip", "paused"] },
  { baseName: "weighted core", equipment: "weighted", bodyPart: "waist", target: "abs", variants: ["sit up", "crunch", "russian twist", "dead bug", "plank"] },
  { baseName: "bike interval", equipment: "stationary bike", bodyPart: "cardio", target: "cardiovascular system", variants: ["sprint", "hill", "tempo", "recovery", "cadence"] },
]);

const MORE_LOCAL_EXERCISES: ExerciseDbExercise[] = expandExerciseTemplates([
  { baseName: "crawl", equipment: "body weight", bodyPart: "full body", target: "conditioning", variants: ["bear", "crab", "leopard", "lateral bear", "reverse bear", "slow bear", "fast bear", "shoulder tap bear"] },
  { baseName: "core hold", equipment: "body weight", bodyPart: "waist", target: "abs", variants: ["hollow", "tuck hollow", "arch", "boat", "dead bug", "side hollow", "reverse plank", "tabletop"] },
  { baseName: "single leg squat pattern", equipment: "body weight", bodyPart: "upper legs", target: "quads", variants: ["pistol box", "shrimp", "skater", "assisted pistol", "tempo skater", "paused box", "eccentric pistol", "lateral box"] },
  { baseName: "conditioning drill", equipment: "body weight", bodyPart: "cardio", target: "cardiovascular system", variants: ["high knees", "jumping jack", "seal jack", "skater hop", "squat thrust", "fast feet", "lateral shuffle", "inchworm"] },
  { baseName: "bench core", equipment: "bench", bodyPart: "waist", target: "abs", variants: ["knee tuck", "leg raise", "reverse crunch", "mountain climber", "plank", "side plank", "dead bug", "hollow hold"] },
  { baseName: "bench press pattern", equipment: "bench", bodyPart: "chest", target: "pectorals", variants: ["push up", "decline push up", "incline push up", "close grip push up", "paused push up", "tempo push up", "single leg push up", "shoulder tap push up"] },
  { baseName: "bench leg pattern", equipment: "bench", bodyPart: "upper legs", target: "glutes", variants: ["step down", "lateral step up", "reverse lunge", "split squat", "hip thrust", "single leg hip thrust", "box squat", "hamstring walkout"] },
  { baseName: "band shoulder work", equipment: "band", bodyPart: "shoulders", target: "delts", variants: ["overhead press", "lateral raise", "front raise", "face pull", "external rotation", "internal rotation", "rear delt fly", "upright row"] },
  { baseName: "band lower body", equipment: "band", bodyPart: "upper legs", target: "glutes", variants: ["lateral walk", "monster walk", "glute bridge", "hip thrust", "kickback", "hamstring curl", "good morning", "split squat"] },
  { baseName: "band back work", equipment: "band", bodyPart: "back", target: "upper back", variants: ["pullover", "straight arm pulldown", "single arm row", "wide row", "low row", "high row", "reverse fly", "scap pull"] },
  { baseName: "cable leg work", equipment: "cable", bodyPart: "upper legs", target: "glutes", variants: ["kickback", "pull through", "split squat", "lunge", "hamstring curl", "hip abduction", "hip adduction", "squat"] },
  { baseName: "cable core work", equipment: "cable", bodyPart: "waist", target: "obliques", variants: ["pallof press", "rotation", "anti rotation hold", "crunch", "reverse crunch", "lift", "chop", "side bend"] },
  { baseName: "cable chest work", equipment: "cable", bodyPart: "chest", target: "pectorals", variants: ["press", "incline press", "decline press", "fly", "single arm press", "standing press", "low fly", "high fly"] },
  { baseName: "dumbbell chest work", equipment: "dumbbell", bodyPart: "chest", target: "pectorals", variants: ["fly", "squeeze press", "pullover", "floor fly", "incline fly", "decline press", "alternating press", "tempo press"] },
  { baseName: "dumbbell leg work", equipment: "dumbbell", bodyPart: "upper legs", target: "glutes", variants: ["step up", "split squat", "walking lunge", "lateral lunge", "curtsy lunge", "hip thrust", "calf raise", "front squat"] },
  { baseName: "dumbbell back work", equipment: "dumbbell", bodyPart: "back", target: "upper back", variants: ["pullover", "reverse fly", "seal row", "high row", "low row", "incline row", "dead stop row", "two arm row"] },
  { baseName: "dumbbell arm work", equipment: "dumbbell", bodyPart: "upper arms", target: "arms", variants: ["zottman curl", "cross body curl", "preacher curl", "kickback", "overhead extension", "close grip press", "tate press", "pinwheel curl"] },
  { baseName: "kettlebell flow", equipment: "kettlebell", bodyPart: "full body", target: "conditioning", variants: ["clean to press", "swing to squat", "snatch", "clean to squat", "deadlift to row", "halo to squat", "lunge pass", "figure eight"] },
  { baseName: "kettlebell core", equipment: "kettlebell", bodyPart: "waist", target: "abs", variants: ["windmill", "halo", "russian twist", "plank drag", "sit up", "dead bug", "side bend", "turkish get up"] },
  { baseName: "kettlebell leg work", equipment: "kettlebell", bodyPart: "upper legs", target: "glutes", variants: ["front rack squat", "lunge", "step up", "single leg deadlift", "sumo deadlift", "lateral lunge", "curtsy lunge", "calf raise"] },
  { baseName: "barbell chest work", equipment: "barbell", bodyPart: "chest", target: "pectorals", variants: ["close grip bench", "wide grip bench", "floor press", "incline press", "decline press", "paused bench", "tempo bench", "spoto press"] },
  { baseName: "barbell leg work", equipment: "barbell", bodyPart: "upper legs", target: "legs", variants: ["front squat", "zercher squat", "good morning", "split squat", "lunge", "rack pull", "stiff leg deadlift", "calf raise"] },
  { baseName: "barbell back work", equipment: "barbell", bodyPart: "back", target: "upper back", variants: ["t bar row", "meadows row", "rack row", "seal row", "shrug", "high pull", "clean pull", "upright row"] },
  { baseName: "weighted bodyweight", equipment: "weighted", bodyPart: "full body", target: "strength", variants: ["dip", "pull up", "chin up", "push up", "lunge", "squat", "carry", "calf raise"] },
  { baseName: "plate exercise", equipment: "weighted", bodyPart: "full body", target: "strength", variants: ["front raise", "halo", "pinch carry", "overhead carry", "ground to overhead", "squat", "lunge", "russian twist"] },
  { baseName: "bike session", equipment: "stationary bike", bodyPart: "cardio", target: "cardiovascular system", variants: ["zone two", "tabata", "long interval", "short interval", "climb", "cadence ladder", "sprint repeat", "cooldown"] },
  { baseName: "erg session", equipment: "upper body ergometer", bodyPart: "cardio", target: "cardiovascular system", variants: ["steady", "sprint", "interval", "tempo", "recovery", "ladder", "power", "endurance"] },
]);

const MAX_LOCAL_EXERCISES: ExerciseDbExercise[] = expandExerciseTemplates([
  { baseName: "push variation", equipment: "body weight", bodyPart: "chest", target: "pectorals", variants: ["archer", "typewriter", "pseudo planche", "hand release", "spiderman", "staggered hand", "one and a half rep", "slow eccentric", "explosive", "kneeling"] },
  { baseName: "squat variation", equipment: "body weight", bodyPart: "upper legs", target: "quads", variants: ["cyclist", "cossack", "frog", "prisoner", "hands overhead", "pulse", "duck walk", "sit to stand", "heel elevated", "one and a half rep"] },
  { baseName: "hinge variation", equipment: "body weight", bodyPart: "upper legs", target: "hamstrings", variants: ["good morning", "single leg rdl", "hip airplane", "hamstring walkout", "reverse plank lift", "standing kickstand", "tempo good morning", "paused hinge", "reach hinge", "wall hinge"] },
  { baseName: "core variation", equipment: "body weight", bodyPart: "waist", target: "abs", variants: ["v up", "tuck up", "flutter kick", "scissor kick", "reverse crunch", "heel tap", "bicycle crunch", "sprinter sit up", "plank jack", "body saw"] },
  { baseName: "bench upper body", equipment: "bench", bodyPart: "upper body", target: "strength", variants: ["triceps dip pulse", "incline shoulder tap", "decline mountain climber", "bench plank row reach", "bench pike push up", "bench push up hold", "bench close grip push up", "bench power push up", "bench hand release push up", "bench crawl"] },
  { baseName: "bench lower body", equipment: "bench", bodyPart: "upper legs", target: "legs", variants: ["single leg sit to stand", "lateral step down", "depth squat", "step over", "crossover step up", "hip thrust march", "elevated glute bridge", "hamstring slider", "calf raise", "copenhagen hold"] },
  { baseName: "band pull", equipment: "band", bodyPart: "back", target: "back", variants: ["kneeling pulldown", "half kneeling pulldown", "meadows row", "low anchor row", "high anchor row", "lat prayer", "pullover", "rear delt row", "scapular row", "isometric row"] },
  { baseName: "band push", equipment: "band", bodyPart: "upper body", target: "push muscles", variants: ["overhead press", "arnold press", "incline press", "decline press", "fly", "triceps kickback", "skull crusher", "pushdown", "front raise", "squeeze press"] },
  { baseName: "band legs", equipment: "band", bodyPart: "upper legs", target: "legs", variants: ["front squat", "overhead squat", "single leg rdl", "standing leg curl", "seated leg curl", "hip airplane", "abduction pulse", "adduction pull", "lunge", "cossack squat"] },
  { baseName: "cable back", equipment: "cable", bodyPart: "back", target: "back", variants: ["bayesian row", "kneeling pulldown", "supinated pulldown", "cross body row", "rear delt row", "rope pullover", "wide row", "high row", "low row", "single arm pulldown"] },
  { baseName: "cable push", equipment: "cable", bodyPart: "upper body", target: "push muscles", variants: ["single arm chest press", "split stance press", "decline fly", "incline fly", "around the world", "front raise", "upright row", "overhead triceps", "crossbody extension", "rope pressdown"] },
  { baseName: "cable legs", equipment: "cable", bodyPart: "upper legs", target: "legs", variants: ["front squat", "reverse lunge", "lateral lunge", "step back lunge", "single leg rdl", "good morning", "calf raise", "glute bridge", "standing abduction", "standing adduction"] },
  { baseName: "dumbbell chest", equipment: "dumbbell", bodyPart: "chest", target: "pectorals", variants: ["crush press", "hex press", "around the world", "close grip floor press", "single arm floor press", "reverse grip press", "alternating floor press", "dead stop press", "paused fly", "tempo fly"] },
  { baseName: "dumbbell shoulder", equipment: "dumbbell", bodyPart: "shoulders", target: "delts", variants: ["arnold press", "z press", "cuban press", "front raise", "rear delt raise", "leaning lateral raise", "upright row", "scaption raise", "y raise", "external rotation"] },
  { baseName: "dumbbell legs", equipment: "dumbbell", bodyPart: "upper legs", target: "legs", variants: ["cyclist squat", "cossack squat", "deficit reverse lunge", "front foot elevated lunge", "rear foot elevated lunge", "suitcase squat", "suitcase deadlift", "frog squat", "sumo squat", "side step up"] },
  { baseName: "dumbbell core", equipment: "dumbbell", bodyPart: "waist", target: "core", variants: ["side bend", "russian twist", "dead bug pullover", "plank drag", "renegade hold", "suitcase carry", "overhead carry", "front rack carry", "woodchop", "sit up"] },
  { baseName: "kettlebell ballistic", equipment: "kettlebell", bodyPart: "full body", target: "power", variants: ["high pull", "snatch", "clean", "clean and jerk", "swing switch", "alternating swing", "dead stop swing", "hang clean", "push jerk", "long cycle"] },
  { baseName: "kettlebell strength", equipment: "kettlebell", bodyPart: "full body", target: "strength", variants: ["front squat", "double front squat", "rack lunge", "floor press", "strict press", "z press", "row", "deadlift", "suitcase deadlift", "overhead squat"] },
  { baseName: "barbell power", equipment: "barbell", bodyPart: "full body", target: "power", variants: ["power clean", "hang clean", "clean pull", "snatch pull", "high pull", "push press", "push jerk", "thruster", "speed deadlift", "speed squat"] },
  { baseName: "barbell accessory", equipment: "barbell", bodyPart: "full body", target: "strength", variants: ["front rack lunge", "zercher carry", "floor press", "jm press", "skull crusher", "reverse curl", "good morning", "hip hinge", "landmine press", "landmine row"] },
  { baseName: "weighted plate", equipment: "weighted", bodyPart: "full body", target: "strength", variants: ["squat press", "clean", "curl", "triceps extension", "steering wheel", "around the world", "deadlift", "front rack lunge", "overhead lunge", "weighted march"] },
  { baseName: "weighted carry", equipment: "weighted", bodyPart: "full body", target: "conditioning", variants: ["suitcase", "farmer", "bear hug", "front rack", "overhead", "waiter", "cross body", "marching", "stair", "tempo"] },
  { baseName: "bike workout", equipment: "stationary bike", bodyPart: "cardio", target: "cardiovascular system", variants: ["30 second repeats", "one minute repeats", "two minute repeats", "four minute repeats", "threshold", "sweet spot", "recovery spin", "standing climb", "seated climb", "cadence pyramid"] },
  { baseName: "upper erg workout", equipment: "upper body ergometer", bodyPart: "cardio", target: "cardiovascular system", variants: ["30 second repeats", "one minute repeats", "two minute repeats", "threshold", "steady endurance", "power intervals", "cadence ladder", "reverse direction", "arms only sprint", "easy spin"] },
]);

const ALL_LOCAL_EXERCISES = [
  ...LOCAL_EXERCISES,
  ...EXTRA_LOCAL_EXERCISES,
  ...MORE_LOCAL_EXERCISES,
  ...MAX_LOCAL_EXERCISES,
];

function unique<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}

export function getExerciseDbEquipment(selection: WorkoutSelection): string[] {
  return unique([
    ...selection.equipment.flatMap((id) => EQUIPMENT_TO_EXERCISE_DB[id]),
    ...selection.loadKinds.flatMap((kind) => LOAD_TO_EXERCISE_DB[kind]),
  ]);
}

function dedupeExercises(exercises: ExerciseDbExercise[]): ExerciseDbExercise[] {
  const byId = new Map<string, ExerciseDbExercise>();
  for (const exercise of exercises) {
    byId.set(exercise.id, exercise);
  }
  return Array.from(byId.values()).sort((a, b) => {
    const rank = popularityRank(a.name) - popularityRank(b.name);
    return rank === 0 ? a.name.localeCompare(b.name) : rank;
  });
}

function getApiConfig() {
  const apiKey = process.env.EXERCISEDB_API_KEY ?? process.env.RAPIDAPI_KEY;
  const apiHost = process.env.EXERCISEDB_API_HOST ?? "exercisedb.p.rapidapi.com";

  if (!apiKey) {
    throw new Error("MISSING_EXERCISEDB_API_KEY");
  }

  return { apiHost, apiKey };
}

async function fetchExerciseDb(path: string): Promise<Response> {
  const { apiHost, apiKey } = getApiConfig();

  return fetch(`https://${apiHost}${path}`, {
    headers: {
      "X-RapidAPI-Host": apiHost,
      "X-RapidAPI-Key": apiKey,
    },
    // Keep workout results reasonably fresh without hammering the API.
    next: { revalidate: 60 * 60 },
  });
}

async function fetchAllExercises(): Promise<ExerciseDbExercise[]> {
  const response = await fetchExerciseDb("/exercises?limit=1500&offset=0");

  if (!response.ok) {
    throw new Error(`ExerciseDB request failed (${response.status})`);
  }

  const data = (await response.json()) as unknown;
  return Array.isArray(data) ? (data as ExerciseDbExercise[]) : [];
}

export async function getExercisesForSelection(selection: WorkoutSelection): Promise<ExerciseFetchResult> {
  const equipmentUsed = getExerciseDbEquipment(selection);
  if (equipmentUsed.length === 0) {
    return { ok: true, exercises: [], equipmentUsed };
  }

  try {
    const allowed = new Set(equipmentUsed.map((equipment) => equipment.toLowerCase()));
    const remote = (await fetchAllExercises()).filter((exercise) =>
      allowed.has(exercise.equipment.toLowerCase()) && hasRequiredEquipment(exercise, allowed),
    );
    const local = ALL_LOCAL_EXERCISES.filter((exercise) =>
      allowed.has(exercise.equipment.toLowerCase()) && hasRequiredEquipment(exercise, allowed),
    );

    return { ok: true, exercises: dedupeExercises([...remote, ...local]), equipmentUsed };
  } catch {
    const allowed = new Set(equipmentUsed.map((equipment) => equipment.toLowerCase()));
    const exercises = ALL_LOCAL_EXERCISES.filter((exercise) =>
      allowed.has(exercise.equipment.toLowerCase()) && hasRequiredEquipment(exercise, allowed),
    );
    return { ok: true, exercises: dedupeExercises(exercises), equipmentUsed };
  }
}
