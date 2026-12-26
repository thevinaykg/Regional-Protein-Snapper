export type EntrySource = "snap" | "text" | "voice" | "usual" | "manual";

export interface FoodEntry {
  id: string;
  name: string;
  /** Quantity in `unit`s (e.g. 2 rotis, 1.5 katori). */
  qty: number;
  unit: string;
  protein: number; // grams, total for this entry
  calories: number; // kcal, total for this entry
  source: EntrySource;
  loggedAt: string; // ISO timestamp
}

/** A pinned "Usual Meal": one tap logs all of its items. */
export interface UsualMeal {
  id: string;
  name: string;
  emoji?: string;
  items: Array<Omit<FoodEntry, "id" | "loggedAt" | "source">>;
}

/** Local calendar day, "YYYY-MM-DD". Logs are keyed by the user's local day. */
export type DayKey = string;
