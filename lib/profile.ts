export const EQUIPMENT_IDS = [
  "bodyweight",
  "bands",
  "bench",
  "pullup",
  "cable",
  "cardio",
] as const;

export type EquipmentId = (typeof EQUIPMENT_IDS)[number];

export type WeightUnit = "lb" | "kg";

/** Inventory line: plate, bar, dumbbell, or kettlebell with count × weight each. */
export const LOAD_KINDS = ["plate", "bar", "dumbbell", "kettlebell"] as const;
export type LoadKind = (typeof LOAD_KINDS)[number];

export const LOAD_KIND_LABELS: Record<LoadKind, string> = {
  plate: "Plate",
  bar: "Bar",
  dumbbell: "Dumbbell",
  kettlebell: "Kettlebell",
};

export interface LoadRow {
  id: string;
  kind: LoadKind;
  quantity: string;
  weight: string;
}

export interface ProfileFormState {
  equipment: Record<EquipmentId, boolean>;
  unit: WeightUnit;
  loadRows: LoadRow[];
  bandLight: boolean;
  bandMedium: boolean;
  bandHeavy: boolean;
}

export function createEmptyFormState(): ProfileFormState {
  return {
    equipment: {
      bodyweight: false,
      bands: false,
      bench: false,
      pullup: false,
      cable: false,
      cardio: false,
    },
    unit: "lb",
    loadRows: [],
    bandLight: false,
    bandMedium: false,
    bandHeavy: false,
  };
}

export type FieldErrors = Partial<Record<string, string>>;

export type ValidationResult =
  | { ok: true }
  | { ok: false; fieldErrors: FieldErrors; summary: string };

function hasAnyEquipment(state: ProfileFormState): boolean {
  return EQUIPMENT_IDS.some((id) => state.equipment[id]);
}

function parsePositiveInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isInteger(n) || n < 1) return null;
  return n;
}

function parsePositiveNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

export type ParsedLoadRow = {
  id: string;
  kind: LoadKind;
  quantity: number;
  weight: number;
};

/** Rows the user started filling (both fields required together). */
export function parseLoadRows(loadRows: LoadRow[]): {
  complete: ParsedLoadRow[];
  partial: boolean;
  invalid: boolean;
} {
  let partial = false;
  let invalid = false;
  const complete: ParsedLoadRow[] = [];

  for (const row of loadRows) {
    const qRaw = row.quantity.trim();
    const wRaw = row.weight.trim();
    if (!qRaw && !wRaw) continue;
    if (!qRaw || !wRaw) {
      partial = true;
      continue;
    }
    const q = parsePositiveInt(row.quantity);
    const w = parsePositiveNumber(row.weight);
    if (q === null || w === null) {
      invalid = true;
      continue;
    }
    complete.push({ id: row.id, kind: row.kind, quantity: q, weight: w });
  }

  return { complete, partial, invalid };
}

export function validateProfileForm(state: ProfileFormState): ValidationResult {
  const fieldErrors: FieldErrors = {};

  if (!hasAnyEquipment(state)) {
    fieldErrors.equipment = "Select at least one equipment option.";
  }

  const { partial, invalid } = parseLoadRows(state.loadRows);
  if (partial || invalid) {
    fieldErrors.inventory =
      "Each line needs a whole number for how many, and a positive weight. Clear unused lines or finish them.";
  }

  if (state.equipment.bands) {
    if (!state.bandLight && !state.bandMedium && !state.bandHeavy) {
      fieldErrors.bands = "Select at least one band resistance level you have.";
    }
  }

  const keys = Object.keys(fieldErrors);
  if (keys.length === 0) return { ok: true };

  const summary = `There ${keys.length === 1 ? "is" : "are"} ${keys.length} issue${keys.length === 1 ? "" : "s"} to fix before continuing.`;

  return { ok: false, fieldErrors, summary };
}
