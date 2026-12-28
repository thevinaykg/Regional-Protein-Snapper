import type { DayKey, FoodEntry } from "@/features/logger/types";
import { lastNDayKeys, toDayKey } from "@/lib/date";

export interface DayStat {
  day: DayKey;
  protein: number;
  calories: number;
  carbs: number | null;
  fat: number | null;
  entries: number;
  /** Protein as a fraction of the target (uncapped). */
  ratio: number;
  hit: boolean;
}

export function dayStat(entries: FoodEntry[] = [], day: DayKey, target: number): DayStat {
  const protein = entries.reduce((s, e) => s + e.protein, 0);
  const calories = entries.reduce((s, e) => s + e.calories, 0);
  const hasMacros = entries.length > 0 && entries.every((e) => e.carbs !== undefined && e.fat !== undefined);
  return {
    day,
    protein,
    calories,
    carbs: hasMacros ? entries.reduce((s, e) => s + (e.carbs ?? 0), 0) : null,
    fat: hasMacros ? entries.reduce((s, e) => s + (e.fat ?? 0), 0) : null,
    entries: entries.length,
    ratio: target > 0 ? protein / target : 0,
    hit: target > 0 && protein >= target,
  };
}

/** Last `n` days (oldest first, ending today) with totals, for bars and the heatmap. */
export function recentDays(
  logs: Record<DayKey, FoodEntry[]>,
  target: number,
  n: number,
  from: Date = new Date(),
): DayStat[] {
  return lastNDayKeys(n, from).map((day) => dayStat(logs[day], day, target));
}

/** Longest run of consecutive target-hitting days in the stored history. */
export function bestStreak(logs: Record<DayKey, FoodEntry[]>, target: number): number {
  const days = Object.keys(logs).sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const key of days) {
    const hit = dayStat(logs[key], key, target).hit;
    const [y, m, d] = key.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    const consecutive = prev && Math.round((date.getTime() - prev.getTime()) / 86_400_000) === 1;
    run = hit ? (consecutive && run > 0 ? run + 1 : 1) : 0;
    prev = date;
    best = Math.max(best, run);
  }
  return best;
}

export interface WeekSummary {
  days: DayStat[];
  loggedDays: number;
  hitDays: number;
  avgProtein: number;
  avgCalories: number;
  avgCarbs: number | null;
  avgFat: number | null;
  best: DayStat | null;
  /** Average protein change vs the previous 7 days (grams per logged day), or null with no prior data. */
  deltaProtein: number | null;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Weekly macro trends over the last 7 days, averaged over days that have something logged. */
export function weekSummary(
  logs: Record<DayKey, FoodEntry[]>,
  target: number,
  from: Date = new Date(),
): WeekSummary {
  const days = recentDays(logs, target, 7, from);
  const logged = days.filter((d) => d.entries > 0);
  const withMacros = logged.filter((d) => d.carbs !== null && d.fat !== null);
  const prevEnd = new Date(from);
  prevEnd.setDate(prevEnd.getDate() - 7);
  const prevLogged = recentDays(logs, target, 7, prevEnd).filter((d) => d.entries > 0);
  const avgProtein = avg(logged.map((d) => d.protein));
  return {
    days,
    loggedDays: logged.length,
    hitDays: days.filter((d) => d.hit).length,
    avgProtein,
    avgCalories: avg(logged.map((d) => d.calories)),
    avgCarbs: withMacros.length ? avg(withMacros.map((d) => d.carbs ?? 0)) : null,
    avgFat: withMacros.length ? avg(withMacros.map((d) => d.fat ?? 0)) : null,
    best: logged.length ? logged.reduce((a, b) => (b.protein > a.protein ? b : a)) : null,
    deltaProtein: prevLogged.length && logged.length ? avgProtein - avg(prevLogged.map((d) => d.protein)) : null,
  };
}

export const isToday = (day: DayKey) => day === toDayKey();

const dateOf = (day: DayKey) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
};
/** One-letter weekday ("M", or "सो" in Hindi). */
export function weekdayLetter(day: DayKey, locale?: string): string {
  return dateOf(day).toLocaleDateString(locale ?? "en", { weekday: "narrow" });
}
export function weekdayShort(day: DayKey, locale?: string): string {
  return dateOf(day).toLocaleDateString(locale ?? [], { weekday: "short" });
}
