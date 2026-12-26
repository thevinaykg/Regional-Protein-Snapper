import type { DayKey, FoodEntry } from "@/features/logger/types";
import { lastNDayKeys } from "@/lib/date";

export interface Totals {
  protein: number;
  calories: number;
}

export function totalsOf(entries: FoodEntry[] = []): Totals {
  return entries.reduce<Totals>(
    (acc, e) => ({ protein: acc.protein + e.protein, calories: acc.calories + e.calories }),
    { protein: 0, calories: 0 },
  );
}

/** Carbs and fat totals, only when every entry has them (AI-parsed). Otherwise a partial sum would mislead. */
export function macroTotals(entries: FoodEntry[] = []): { carbs: number; fat: number } | null {
  if (entries.length === 0 || entries.some((e) => e.carbs === undefined || e.fat === undefined)) return null;
  return {
    carbs: entries.reduce((s, e) => s + (e.carbs ?? 0), 0),
    fat: entries.reduce((s, e) => s + (e.fat ?? 0), 0),
  };
}

export function remainingProtein(consumed: number, target: number): number {
  return Math.max(0, Math.round(target - consumed));
}

/** Progress 0..1 (capped) for the protein ring. */
export function proteinProgress(consumed: number, target: number): number {
  return target > 0 ? Math.min(1, consumed / target) : 0;
}

export interface DayBar {
  day: DayKey;
  protein: number;
  hitTarget: boolean;
}

/** Last 7 days of protein totals for the streak/heatmap chart. */
export function weekBars(
  logs: Record<DayKey, FoodEntry[]>,
  target: number,
  from: Date = new Date(),
): DayBar[] {
  return lastNDayKeys(7, from).map((day) => {
    const protein = totalsOf(logs[day]).protein;
    return { day, protein, hitTarget: protein >= target };
  });
}

/** Consecutive days (ending today, or yesterday if today isn't done yet) that met the target. */
export function proteinStreak(
  logs: Record<DayKey, FoodEntry[]>,
  target: number,
  from: Date = new Date(),
): number {
  const days = lastNDayKeys(60, from).reverse(); // newest first
  let i = totalsOf(logs[days[0]]).protein >= target ? 0 : 1; // today may still be in progress
  let streak = 0;
  for (; i < days.length; i++) {
    if (totalsOf(logs[days[i]]).protein >= target) streak++;
    else break;
  }
  return streak;
}
