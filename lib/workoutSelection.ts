import {
  EQUIPMENT_IDS,
  LOAD_KINDS,
  parseLoadRows,
  type EquipmentId,
  type LoadKind,
  type ProfileFormState,
} from "@/lib/profile";

export type WorkoutSelection = {
  equipment: EquipmentId[];
  loadKinds: LoadKind[];
};

function unique<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}

function isEquipmentId(value: string): value is EquipmentId {
  return (EQUIPMENT_IDS as readonly string[]).includes(value);
}

function isLoadKind(value: string): value is LoadKind {
  return (LOAD_KINDS as readonly string[]).includes(value);
}

function parseCsvParam(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value.join(",") : value;
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function serializeWorkoutSelection(state: ProfileFormState): URLSearchParams {
  const params = new URLSearchParams();
  const equipment = EQUIPMENT_IDS.filter((id) => state.equipment[id]);
  const parsedRows = parseLoadRows(state.loadRows);
  const loadKinds = unique(parsedRows.complete.map((row) => row.kind));

  if (equipment.length > 0) params.set("equipment", equipment.join(","));
  if (loadKinds.length > 0) params.set("loads", loadKinds.join(","));

  return params;
}

export function parseWorkoutSelection(
  params: Record<string, string | string[] | undefined>,
): WorkoutSelection {
  return {
    equipment: unique(parseCsvParam(params.equipment).filter(isEquipmentId)),
    loadKinds: unique(parseCsvParam(params.loads).filter(isLoadKind)),
  };
}

export function selectionLabel(selection: WorkoutSelection): string {
  const labels = [...selection.equipment, ...selection.loadKinds];
  if (labels.length === 0) return "No equipment selected";
  return labels
    .map((label) => label.replace(/([a-z])([A-Z])/g, "$1 $2"))
    .map((label) => label.charAt(0).toUpperCase() + label.slice(1))
    .join(", ");
}
