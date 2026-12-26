export type EntrySource = "snap" | "text" | "voice" | "usual" | "manual";

export interface FoodEntry {
  id: string;
  name: string;
  /** Quantity in `unit`s (e.g. 2 rotis, 1.5 katori). */
  qty: number;
  unit: string;
  protein: number; // grams, total for this entry (already scaled by `portion`)
  calories: number; // kcal, total for this entry (already scaled by `portion`)
  /** The entry at 1x. The Portion Tweaker scales from this so repeated tweaks never drift. */
  base?: { qty: number; protein: number; calories: number; carbs?: number; fat?: number };
  /** Current portion multiplier (0.5, 1, 1.5, 2). Defaults to 1. */
  portion?: number;
  carbs?: number; // g, total (AI-parsed entries)
  fat?: number; // g, total (AI-parsed entries)
  /** 0..1 model confidence for AI-parsed entries. */
  confidence?: number;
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
