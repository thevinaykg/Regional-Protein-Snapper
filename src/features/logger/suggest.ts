import { FOODS, makeEntry, type Food } from "./foods";
import type { DayKey, FoodEntry, UsualMeal } from "./types";
import { lastNDayKeys, toDayKey } from "@/lib/date";
import type { TFn } from "@/lib/i18n";

export type Slot = "breakfast" | "lunch" | "snack" | "dinner" | "late";

export function slotOf(hour: number): Slot {
  if (hour >= 5 && hour < 11) return "breakfast";
  if (hour >= 11 && hour < 15.5) return "lunch";
  if (hour >= 15.5 && hour < 19) return "snack";
  if (hour >= 19 && hour < 23) return "dinner";
  return "late";
}

export const SLOT_LABEL: Record<Slot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
  late: "Late bite",
};

const hourOf = (d: Date) => d.getHours() + d.getMinutes() / 60;

/** What people usually eat when, as a prior for people with no history yet. */
const SLOT_WORDS: Record<Slot, RegExp> = {
  breakfast: /whey|milk|egg|oats|idli|dosa|poha|upma|paratha|curd|sprout|cheela|chilla/i,
  lunch: /roti|phulka|chapati|dal|rice|rajma|chole|sambar|thali|curd/i,
  snack: /sprout|chana|peanut|makhana|curd|whey|chaas|soya|bar|paneer/i,
  dinner: /roti|phulka|dal|paneer|chicken|bhurji|fish|egg|soya|tofu/i,
  late: /milk|curd|whey|paneer/i,
};

const mealText = (m: UsualMeal) => `${m.name} ${m.items.map((i) => i.name).join(" ")}`;

/** Circular distance between two clock hours. */
const hourGap = (a: number, b: number) => Math.min(Math.abs(a - b), 24 - Math.abs(a - b));

/**
 * The pinned meal most likely to be eaten right now, or null when nothing stands out.
 * Score = how often its items were logged near this time of day in the last 30 days,
 * plus a small prior from typical foods for this slot.
 */
export function suggestUsualMeal(
  meals: UsualMeal[],
  logs: Record<DayKey, FoodEntry[]>,
  now: Date = new Date(),
): UsualMeal | null {
  if (meals.length === 0) return null;
  const nowH = hourOf(now);
  const slot = slotOf(nowH);
  const past: Array<{ name: string; hour: number }> = [];
  for (const day of lastNDayKeys(30, now)) {
    for (const e of logs[day] ?? []) past.push({ name: e.name.toLowerCase(), hour: hourOf(new Date(e.loggedAt)) });
  }
  let best: { meal: UsualMeal; score: number } | null = null;
  for (const meal of meals) {
    const names = new Set(meal.items.map((i) => i.name.toLowerCase()));
    const history = past.filter((p) => names.has(p.name) && hourGap(p.hour, nowH) <= 1.5).length;
    const prior = SLOT_WORDS[slot].test(mealText(meal)) ? 1 : 0;
    const score = Math.min(history, 10) + prior;
    if (!best || score > best.score) best = { meal, score };
  }
  return best && best.score >= 1 ? best.meal : null;
}

/** Pinned order, with the time-of-day pick moved to the front. */
export function orderUsualMeals(meals: UsualMeal[], pick: UsualMeal | null): UsualMeal[] {
  if (!pick) return meals;
  return [pick, ...meals.filter((m) => m.id !== pick.id)];
}

export interface LoggedMeal {
  key: string;
  slot: Slot;
  label: string;
  items: FoodEntry[];
  protein: number;
  calories: number;
}

/** Group a day's entries into meals: items logged within 45 minutes of each other belong together. */
export function groupMeals(entries: FoodEntry[]): LoggedMeal[] {
  const sorted = [...entries].sort((a, b) => a.loggedAt.localeCompare(b.loggedAt));
  const groups: FoodEntry[][] = [];
  let lastT = -Infinity;
  for (const e of sorted) {
    const t = new Date(e.loggedAt).getTime();
    if (t - lastT > 45 * 60_000) groups.push([]);
    groups[groups.length - 1].push(e);
    lastT = t;
  }
  return groups.map((items) => {
    const slot = slotOf(hourOf(new Date(items[0].loggedAt)));
    return {
      key: items[0].id,
      slot,
      label: SLOT_LABEL[slot],
      items,
      protein: items.reduce((s, e) => s + e.protein, 0),
      calories: items.reduce((s, e) => s + e.calories, 0),
    };
  });
}

/** Distinct recent items (newest first) for "pin from the log", skipping already pinned names. */
export function recentDistinct(
  logs: Record<DayKey, FoodEntry[]>,
  usual: UsualMeal[],
  limit = 8,
  now: Date = new Date(),
): FoodEntry[] {
  const pinned = new Set(usual.flatMap((m) => m.items.map((i) => i.name.toLowerCase())));
  const seen = new Set<string>();
  const out: FoodEntry[] = [];
  for (const day of lastNDayKeys(14, now).reverse()) {
    for (const e of [...(logs[day] ?? [])].reverse()) {
      const k = e.name.toLowerCase();
      if (pinned.has(k) || seen.has(k)) continue;
      seen.add(k);
      out.push(e);
      if (out.length >= limit) return out;
    }
  }
  return out;
}

export interface Nudge {
  kind: "goal" | "close" | "remind" | "done";
  title: string;
  body: string;
  /** One-tap add for the suggested food. */
  suggestion?: { label: string; entry: ReturnType<typeof makeEntry> };
}

// Easy protein by slot, tried in order. Keys match foods.ts.
const IDEAS: Record<Slot, string[]> = {
  breakfast: ["egg", "whey", "curd", "sprouts", "paneer"],
  lunch: ["paneer", "dal", "curd", "chicken", "soya"],
  snack: ["sprouts", "curd", "roasted-chana", "whey", "peanuts"],
  dinner: ["paneer", "chicken", "dal", "egg", "tofu"],
  late: ["curd", "milk", "whey", "paneer"],
};

const food = (key: string): Food | undefined => FOODS.find((f) => f.key === key);

/** Closest whole-ish serving count of `f` to cover `grams` of protein. */
function servingsFor(f: Food, grams: number): number {
  const raw = grams / f.base.protein;
  const step = f.unit === "g" ? 0.5 : 0.5;
  return Math.max(step, Math.min(4, Math.round(raw / step) * step));
}

/**
 * A short, kind nudge for the dashboard. Returns null when there is nothing helpful to say
 * (e.g. early morning with nothing logged), so the home screen stays quiet.
 */
export function nudgeFor(
  entries: FoodEntry[],
  target: number,
  t: TFn,
  now: Date = new Date(),
): Nudge | null {
  const hour = hourOf(now);
  const slot = slotOf(hour);
  const protein = entries.reduce((s, e) => s + e.protein, 0);
  const remaining = Math.round(target - protein);

  if (entries.length === 0) {
    if (hour < 11) return null;
    return { kind: "remind", title: t("Nothing logged yet"), body: t("Log what you've eaten so far. It takes a few seconds.") };
  }
  if (remaining <= 0) {
    return { kind: "done", title: t("Target hit"), body: t("{n}g in. Anything more is a bonus.", { n: Math.round(protein) }) };
  }
  // Only nudge once the day is well along or the gap is small enough to close with one item.
  if (hour < 14 && remaining > 40) return null;
  const idea = IDEAS[slot].map(food).find((f): f is Food => !!f && f.base.protein <= remaining + 4);
  if (!idea) return { kind: "close", title: t("{n}g to go", { n: remaining }), body: t("A glass of milk or a bowl of curd gets you closer.") };
  const servings = servingsFor(idea, Math.min(remaining, 30));
  const entry = makeEntry(idea, servings, "manual");
  const kind = remaining <= 30 ? "close" : "goal";
  return {
    kind,
    title: t("{n}g to go", { n: remaining }),
    body: t("{name} adds about {g}g.", { name: t(entry.name), g: Math.round(entry.protein) }),
    suggestion: { label: `${entry.qty} ${t(entry.unit)} ${t(entry.name)}`, entry },
  };
}

export const todayKey = toDayKey;
