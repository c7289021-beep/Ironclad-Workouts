"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useId, useMemo, useState } from "react";
import {
  createEmptyFormState,
  EQUIPMENT_IDS,
  type EquipmentId,
  LOAD_KINDS,
  LOAD_KIND_LABELS,
  type LoadKind,
  type LoadRow,
  validateProfileForm,
  type ProfileFormState,
} from "@/lib/profile";
import { serializeWorkoutSelection } from "@/lib/workoutSelection";

const FORM_STORAGE_KEY = "ironclad-workouts:profile-form";
const FORM_COMPLETED_STORAGE_KEY = "ironclad-workouts:profile-completed";

const EQUIPMENT_LABELS: Record<EquipmentId, string> = {
  bodyweight: "Bodyweight",
  bands: "Resistance bands",
  bench: "Bench",
  pullup: "Pull-up bar",
  cable: "Cable machine",
  cardio: "Cardio equipment (bike, rower, etc.)",
};

function errorId(base: string, suffix: string) {
  return `${base}-${suffix}-error`;
}

function newRowId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function savedFormStateFromStorage(): ProfileFormState | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(FORM_STORAGE_KEY);
    if (!raw) return null;

    return normalizeSavedFormState(JSON.parse(raw));
  } catch {
    return null;
  }
}

function normalizeSavedFormState(value: unknown): ProfileFormState | null {
  if (!value || typeof value !== "object") return null;

  const saved = value as Partial<ProfileFormState>;
  const empty = createEmptyFormState();
  const savedEquipment =
    saved.equipment && typeof saved.equipment === "object"
      ? (saved.equipment as Partial<Record<EquipmentId, unknown>>)
      : {};

  const loadRows = Array.isArray(saved.loadRows)
    ? saved.loadRows
        .map((row) => {
          if (!row || typeof row !== "object") return null;
          const savedRow = row as Partial<LoadRow>;
          return {
            id: typeof savedRow.id === "string" && savedRow.id ? savedRow.id : newRowId(),
            kind: LOAD_KINDS.includes(savedRow.kind as LoadKind) ? (savedRow.kind as LoadKind) : "plate",
            quantity: typeof savedRow.quantity === "string" ? savedRow.quantity : "",
            weight: typeof savedRow.weight === "string" ? savedRow.weight : "",
          };
        })
        .filter((row): row is LoadRow => row !== null)
    : [];

  return {
    equipment: EQUIPMENT_IDS.reduce<ProfileFormState["equipment"]>(
      (equipment, id) => ({ ...equipment, [id]: savedEquipment[id] === true }),
      empty.equipment,
    ),
    unit: saved.unit === "kg" ? "kg" : "lb",
    loadRows,
    bandLight: saved.bandLight === true,
    bandMedium: saved.bandMedium === true,
    bandHeavy: saved.bandHeavy === true,
  };
}

const addNewButtonClass =
  "inline-flex items-center justify-center rounded-sm border border-white/35 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface motion-safe:active:scale-[0.98]";

export function LandingForm() {
  const router = useRouter();
  const formId = useId();
  const [state, setState] = useState<ProfileFormState>(createEmptyFormState);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [hasLoadedSavedState, setHasLoadedSavedState] = useState(false);

  const validation = useMemo(() => validateProfileForm(state), [state]);
  const showErrors = submitAttempted && !validation.ok;
  const fieldErrors = validation.ok ? {} : validation.fieldErrors;

  const hasLoadRows = state.loadRows.length > 0;

  useEffect(() => {
    const savedState = savedFormStateFromStorage();
    if (savedState) setState(savedState);
    setHasLoadedSavedState(true);
  }, []);

  useEffect(() => {
    if (!hasLoadedSavedState || typeof window === "undefined") return;

    try {
      window.localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // If local storage is unavailable, the form still works for the current visit.
    }
  }, [hasLoadedSavedState, state]);

  function setEquipment(id: EquipmentId, checked: boolean) {
    setState((prev) => ({
      ...prev,
      equipment: { ...prev.equipment, [id]: checked },
    }));
  }

  function addLoadRow() {
    setState((prev) => {
      const row: LoadRow = {
        id: newRowId(),
        kind: "plate",
        quantity: "",
        weight: "",
      };
      return { ...prev, loadRows: [...prev.loadRows, row] };
    });
  }

  function updateLoadRow(id: string, patch: Partial<Pick<LoadRow, "kind" | "quantity" | "weight">>) {
    setState((prev) => ({
      ...prev,
      loadRows: prev.loadRows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    }));
  }

  function removeLoadRow(id: string) {
    setState((prev) => ({
      ...prev,
      loadRows: prev.loadRows.filter((row) => row.id !== id),
    }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitAttempted(true);
    const result = validateProfileForm(state);
    if (!result.ok) return;
    window.localStorage.setItem(FORM_COMPLETED_STORAGE_KEY, "true");
    const params = serializeWorkoutSelection(state);
    router.push(`/workout?${params.toString()}`);
  }

  return (
    <form
      id={formId}
      onSubmit={handleSubmit}
      className="mx-auto flex max-w-2xl flex-col gap-10 px-4 pb-16 pt-8 sm:px-6"
      noValidate
    >
      <div
        aria-live="polite"
        aria-atomic="true"
        className="rounded-sm border border-surface-border bg-surface-raised/90 p-4 text-sm text-foreground-muted shadow-inner shadow-black/40 transition motion-safe:duration-300"
        role="status"
      >
        {showErrors ? (
          <p id={`${formId}-summary`} className="font-medium text-foreground">
            {validation.ok ? null : validation.summary}
          </p>
        ) : (
          <p>Select your gym or home setup. Log plates, bars, dumbbells, and kettlebells whenever you want.</p>
        )}
      </div>

      <fieldset className="space-y-4 rounded-sm border border-surface-border bg-surface-card p-6 shadow-card transition motion-safe:duration-300 motion-safe:hover:border-white/20">
        <legend className="font-heading text-lg font-semibold uppercase tracking-wide text-foreground">Equipment you have</legend>
        <p id={`${formId}-equipment-hint`} className="text-sm text-foreground-muted">
          Space and accessories. Weights and loads are tracked in the next section.
        </p>
        <div
          className="grid gap-3 sm:grid-cols-2"
          role="group"
          aria-describedby={`${formId}-equipment-hint${showErrors && fieldErrors.equipment ? ` ${errorId(formId, "equipment")}` : ""}`}
        >
          {EQUIPMENT_IDS.map((id) => {
            const inputId = `${formId}-eq-${id}`;
            return (
              <div key={id} className="flex items-start gap-3">
                <input
                  id={inputId}
                  type="checkbox"
                  checked={state.equipment[id]}
                  onChange={(e) => setEquipment(id, e.target.checked)}
                  className="mt-1 size-4 shrink-0 rounded-sm border-white/25 bg-black accent-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                />
                <label htmlFor={inputId} className="text-sm leading-snug text-foreground">
                  {EQUIPMENT_LABELS[id]}
                </label>
              </div>
            );
          })}
        </div>
        {showErrors && fieldErrors.equipment ? (
          <p id={errorId(formId, "equipment")} className="text-sm font-medium text-red-400" role="alert">
            {fieldErrors.equipment}
          </p>
        ) : null}
      </fieldset>

      <fieldset className="space-y-6 rounded-sm border border-surface-border bg-surface-card p-6 shadow-card transition motion-safe:duration-300 motion-safe:hover:border-white/20">
        <legend className="font-heading text-lg font-semibold uppercase tracking-wide text-foreground">
          Weights and resistance
        </legend>
        <p className="text-sm text-foreground-muted">
          Add plates, bars, dumbbells, and kettlebells below. Whole numbers for how many; positive numbers for weight
          each.
        </p>

        <fieldset className="space-y-3 border-t border-surface-border pt-5">
          <legend className="font-heading text-base font-semibold uppercase tracking-wide text-foreground">
            Unit for weights
          </legend>
          <div className="flex flex-wrap gap-4">
            {(["lb", "kg"] as const).map((unit) => {
              const id = `${formId}-unit-${unit}`;
              return (
                <div key={unit} className="flex items-center gap-2">
                  <input
                    id={id}
                    type="radio"
                    name={`${formId}-weight-unit`}
                    checked={state.unit === unit}
                    onChange={() => setState((prev) => ({ ...prev, unit }))}
                    className="size-4 rounded-full border-white/25 bg-black accent-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  />
                  <label htmlFor={id} className="text-sm text-foreground">
                    {unit === "lb" ? "Pounds (lb)" : "Kilograms (kg)"}
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-4 border-t border-surface-border pt-5" aria-live="polite">
          {hasLoadRows ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-heading text-base font-semibold uppercase tracking-wide text-foreground">
                  Plates, bars, dumbbells, kettlebells
                </h2>
                <p id={`${formId}-load-hint`} className="text-sm text-foreground-muted">
                  Type, how many, and weight each ({state.unit}).
                </p>
              </div>
              <button type="button" onClick={addLoadRow} className={addNewButtonClass}>
                Add new
              </button>
            </div>
          ) : (
            <>
              <h2 className="font-heading text-base font-semibold uppercase tracking-wide text-foreground">
                Plates, bars, dumbbells, kettlebells
              </h2>
              <p id={`${formId}-load-hint-empty`} className="text-sm text-foreground-muted">
                Choose a type per row: plate, bar, dumbbell, or kettlebell — then count and weight each ({state.unit}).
              </p>
            </>
          )}

          {hasLoadRows ? (
            <ul className="space-y-3">
              {state.loadRows.map((row, index) => (
                <li
                  key={row.id}
                  className="motion-safe:animate-fade-in-up rounded-sm border border-surface-border bg-surface-raised/80 p-4 transition motion-safe:duration-300 motion-safe:hover:border-white/25"
                  style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
                >
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.75fr)_minmax(0,0.75fr)_auto] sm:items-end">
                    <div>
                      <label
                        className="mb-1 block text-xs font-medium uppercase tracking-wide text-foreground-muted"
                        htmlFor={`${formId}-kind-${row.id}`}
                      >
                        Type
                      </label>
                      <select
                        id={`${formId}-kind-${row.id}`}
                        value={row.kind}
                        onChange={(e) => updateLoadRow(row.id, { kind: e.target.value as LoadKind })}
                        className="w-full rounded-sm border border-white/15 bg-black px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                      >
                        {LOAD_KINDS.map((kind) => (
                          <option key={kind} value={kind}>
                            {LOAD_KIND_LABELS[kind]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        className="mb-1 block text-xs font-medium uppercase tracking-wide text-foreground-muted"
                        htmlFor={`${formId}-qty-${row.id}`}
                      >
                        How many
                      </label>
                      <input
                        id={`${formId}-qty-${row.id}`}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={row.quantity}
                        onChange={(e) => updateLoadRow(row.id, { quantity: e.target.value })}
                        className="w-full rounded-sm border border-white/15 bg-black px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                      />
                    </div>
                    <div>
                      <label
                        className="mb-1 block text-xs font-medium uppercase tracking-wide text-foreground-muted"
                        htmlFor={`${formId}-wt-${row.id}`}
                      >
                        Weight each ({state.unit})
                      </label>
                      <input
                        id={`${formId}-wt-${row.id}`}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={row.weight}
                        onChange={(e) => updateLoadRow(row.id, { weight: e.target.value })}
                        className="w-full rounded-sm border border-white/15 bg-black px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                      />
                    </div>
                    <div className="flex sm:justify-end">
                      <button
                        type="button"
                        onClick={() => removeLoadRow(row.id)}
                        className="rounded-sm border border-white/15 bg-transparent px-3 py-2 text-sm font-medium text-foreground-muted transition hover:border-red-400/50 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                        aria-label={`Remove row ${index + 1}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-[9rem] flex-col items-center justify-center rounded-sm border border-dashed border-white/20 bg-surface-raised/40 px-4 py-8">
              <button type="button" onClick={addLoadRow} className={addNewButtonClass}>
                Add new
              </button>
            </div>
          )}

          {showErrors && fieldErrors.inventory ? (
            <p id={errorId(formId, "inventory")} className="text-sm font-medium text-red-400" role="alert">
              {fieldErrors.inventory}
            </p>
          ) : null}
        </div>

        {state.equipment.bands ? (
          <fieldset className="space-y-3 border-t border-surface-border pt-5">
            <legend className="font-heading text-base font-semibold uppercase tracking-wide text-foreground">
              Resistance bands
            </legend>
            <p id={`${formId}-bands-hint`} className="text-sm text-foreground-muted">
              Select the band strengths you keep on hand.
            </p>
            <div
              className="space-y-2"
              role="group"
              aria-describedby={`${formId}-bands-hint${showErrors && fieldErrors.bands ? ` ${errorId(formId, "bands")}` : ""}`}
            >
              {(
                [
                  ["bandLight", "Light"],
                  ["bandMedium", "Medium"],
                  ["bandHeavy", "Heavy"],
                ] as const
              ).map(([key, label]) => {
                const id = `${formId}-${key}`;
                return (
                  <div key={key} className="flex items-center gap-3">
                    <input
                      id={id}
                      type="checkbox"
                      checked={state[key]}
                      onChange={(e) => setState((prev) => ({ ...prev, [key]: e.target.checked }))}
                      className="mt-1 size-4 shrink-0 rounded-sm border-white/25 bg-black accent-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                    />
                    <label htmlFor={id} className="text-sm text-foreground">
                      {label}
                    </label>
                  </div>
                );
              })}
            </div>
            {showErrors && fieldErrors.bands ? (
              <p id={errorId(formId, "bands")} className="text-sm font-medium text-red-400" role="alert">
                {fieldErrors.bands}
              </p>
            ) : null}
          </fieldset>
        ) : null}
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-sm bg-foreground px-6 py-3 font-heading text-sm font-semibold uppercase tracking-widest text-black shadow-card transition hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-px"
          >
            Continue
          </button>
        </div>
      </div>
    </form>
  );
}
