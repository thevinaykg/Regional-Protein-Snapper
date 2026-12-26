import type { FoodEntry } from "./types";

export const PORTION_OPTIONS = [0.5, 1, 1.5, 2] as const;

export const round1 = (n: number) => Math.round(n * 10) / 10;
export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Pure, on-device recalculation: scale an entry to `multiplier` times its 1x base. */
export function scaleEntry(entry: FoodEntry, multiplier: number): FoodEntry {
  const base = entry.base ?? {
    qty: entry.qty,
    protein: entry.protein,
    calories: entry.calories,
    carbs: entry.carbs,
    fat: entry.fat,
  };
  return {
    ...entry,
    base,
    portion: multiplier,
    qty: round2(base.qty * multiplier),
    protein: round1(base.protein * multiplier),
    calories: Math.round(base.calories * multiplier),
    carbs: base.carbs === undefined ? undefined : round1(base.carbs * multiplier),
    fat: base.fat === undefined ? undefined : round1(base.fat * multiplier),
  };
}

export function formatQty(qty: number, unit: string): string {
  if (unit === "g") return `${qty} g`;
  if (qty === 1) return `1 ${unit}`;
  const plural = /(s|sh|ch)$/.test(unit) ? `${unit}es` : `${unit}s`;
  return `${qty} ${plural}`;
}
