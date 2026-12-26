"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { toDayKey } from "@/lib/date";
import type { DayKey, EntrySource, FoodEntry, UsualMeal } from "./types";
import { scaleEntry } from "./portion";
import { SEED_USUAL_MEALS } from "./foods";

export const DEFAULT_PROTEIN_TARGET = 110;

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export type NewEntry = Omit<FoodEntry, "id" | "loggedAt" | "source"> & {
  source?: EntrySource;
};

interface ProteinState {
  /** Daily logs keyed by local day. */
  logs: Record<DayKey, FoodEntry[]>;
  usualMeals: UsualMeal[];
  proteinTarget: number;

  addEntry: (entry: NewEntry, day?: DayKey) => FoodEntry;
  addEntries: (entries: NewEntry[], day?: DayKey) => FoodEntry[];
  updateEntry: (day: DayKey, id: string, patch: Partial<Omit<FoodEntry, "id">>) => void;
  removeEntry: (day: DayKey, id: string) => void;
  /** Portion Tweaker: rescale an entry from its 1x base (0.5x, 1x, 1.5x, 2x). */
  setPortion: (day: DayKey, id: string, multiplier: number) => void;

  pinUsualMeal: (meal: Omit<UsualMeal, "id">) => UsualMeal;
  unpinUsualMeal: (id: string) => void;
  /** One-tap log of a pinned meal into today (or `day`). */
  logUsualMeal: (id: string, day?: DayKey) => FoodEntry[];

  setProteinTarget: (grams: number) => void;
}

export const useProteinStore = create<ProteinState>()(
  persist(
    (set, get) => ({
      logs: {},
      usualMeals: SEED_USUAL_MEALS,
      proteinTarget: DEFAULT_PROTEIN_TARGET,

      addEntry: (entry, day = toDayKey()) => get().addEntries([entry], day)[0],

      addEntries: (entries, day = toDayKey()) => {
        const now = new Date().toISOString();
        const created: FoodEntry[] = entries.map((e) => ({
          ...e,
          source: e.source ?? "manual",
          id: newId(),
          loggedAt: now,
        }));
        set((s) => ({ logs: { ...s.logs, [day]: [...(s.logs[day] ?? []), ...created] } }));
        return created;
      },

      updateEntry: (day, id, patch) =>
        set((s) => ({
          logs: {
            ...s.logs,
            [day]: (s.logs[day] ?? []).map((e) => (e.id === id ? { ...e, ...patch } : e)),
          },
        })),

      removeEntry: (day, id) =>
        set((s) => ({
          logs: { ...s.logs, [day]: (s.logs[day] ?? []).filter((e) => e.id !== id) },
        })),

      setPortion: (day, id, multiplier) =>
        set((s) => ({
          logs: {
            ...s.logs,
            [day]: (s.logs[day] ?? []).map((e) => (e.id === id ? scaleEntry(e, multiplier) : e)),
          },
        })),

      pinUsualMeal: (meal) => {
        const created: UsualMeal = { ...meal, id: newId() };
        set((s) => ({ usualMeals: [...s.usualMeals, created] }));
        return created;
      },

      unpinUsualMeal: (id) =>
        set((s) => ({ usualMeals: s.usualMeals.filter((m) => m.id !== id) })),

      logUsualMeal: (id, day = toDayKey()) => {
        const meal = get().usualMeals.find((m) => m.id === id);
        if (!meal) return [];
        return get().addEntries(
          meal.items.map((item) => ({ ...item, source: "usual" as const })),
          day,
        );
      },

      setProteinTarget: (grams) => set({ proteinTarget: Math.max(1, Math.round(grams)) }),
    }),
    {
      name: "proteinsnap:v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Only persist data, never action functions.
      partialize: (s) => ({
        logs: s.logs,
        usualMeals: s.usualMeals,
        proteinTarget: s.proteinTarget,
      }),
      // Hydrate on the client after mount (see StoreHydrator) to avoid SSR mismatches.
      skipHydration: true,
    },
  ),
);
