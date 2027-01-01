"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { toDayKey } from "@/lib/date";
import type { DayKey, EntrySource, FoodEntry, UsualMeal } from "./types";
import { scaleEntry } from "./portion";
import { SEED_USUAL_MEALS } from "./foods";
import type { GoalKind } from "@/features/insights/goal";
import type { Scan, Sex } from "@/features/body/body";

export const DEFAULT_PROTEIN_TARGET = 110;

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export type NewEntry = Omit<FoodEntry, "id" | "loggedAt" | "source"> & {
  source?: EntrySource;
};

export interface Profile {
  weightKg?: number;
  heightCm?: number;
  age?: number;
  sex?: Sex;
  /** Values typed in from a body-composition scan. */
  scan?: Scan;
  goal?: GoalKind;
}

/** Bookkeeping for cloud sync. Timestamps are ms since epoch of the last local change. */
export interface SyncMeta {
  /** Account the local data last synced with. Data from a different account is never mixed in. */
  uid?: string;
  days: Record<DayKey, number>;
  settings: number;
  /** Newest remote change already pulled, so a pull only fetches what is new. */
  lastPull: number;
}

export const EMPTY_SYNC_META: SyncMeta = { days: {}, settings: 0, lastPull: 0 };

export interface RemoteSnapshot {
  logs: Record<DayKey, FoodEntry[]>;
  usualMeals?: UsualMeal[];
  proteinTarget?: number;
  profile?: Profile;
  syncMeta: SyncMeta;
}

interface ProteinState {
  /** Daily logs keyed by local day. */
  logs: Record<DayKey, FoodEntry[]>;
  usualMeals: UsualMeal[];
  proteinTarget: number;
  profile: Profile;
  syncMeta: SyncMeta;

  addEntry: (entry: NewEntry, day?: DayKey) => FoodEntry;
  addEntries: (entries: NewEntry[], day?: DayKey) => FoodEntry[];
  updateEntry: (day: DayKey, id: string, patch: Partial<Omit<FoodEntry, "id">>) => void;
  removeEntry: (day: DayKey, id: string) => void;
  /** Portion Tweaker: rescale an entry from its 1x base (0.5x, 1x, 1.5x, 2x). */
  setPortion: (day: DayKey, id: string, multiplier: number) => void;

  pinUsualMeal: (meal: Omit<UsualMeal, "id">) => UsualMeal;
  unpinUsualMeal: (id: string) => void;
  updateUsualMeal: (id: string, patch: Partial<Omit<UsualMeal, "id">>) => void;
  /** Move a pinned meal to a new position (drag-to-reorder). */
  reorderUsualMeals: (ids: string[]) => void;
  /** One-tap log of a pinned meal into today (or `day`). */
  logUsualMeal: (id: string, day?: DayKey) => FoodEntry[];

  setProteinTarget: (grams: number) => void;
  setProfile: (patch: Partial<Profile>) => void;

  /** Apply data pulled from the cloud without marking it as a local edit. */
  applyRemote: (snap: RemoteSnapshot) => void;
  /** Forget everything tied to a previous account. */
  resetForAccountSwitch: (uid: string) => void;
}

export const useProteinStore = create<ProteinState>()(
  persist(
    (set, get) => ({
      logs: {},
      usualMeals: SEED_USUAL_MEALS,
      proteinTarget: DEFAULT_PROTEIN_TARGET,
      profile: {},
      syncMeta: EMPTY_SYNC_META,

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

      updateUsualMeal: (id, patch) =>
        set((s) => ({ usualMeals: s.usualMeals.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),

      reorderUsualMeals: (ids) =>
        set((s) => {
          const byId = new Map(s.usualMeals.map((m) => [m.id, m]));
          const ordered = ids.map((id) => byId.get(id)).filter((m): m is UsualMeal => !!m);
          // Anything not named keeps its place at the end, so a stale list can never drop a meal.
          const rest = s.usualMeals.filter((m) => !ids.includes(m.id));
          return { usualMeals: [...ordered, ...rest] };
        }),

      logUsualMeal: (id, day = toDayKey()) => {
        const meal = get().usualMeals.find((m) => m.id === id);
        if (!meal) return [];
        return get().addEntries(
          meal.items.map((item) => ({ ...item, source: "usual" as const })),
          day,
        );
      },

      setProteinTarget: (grams) => set({ proteinTarget: Math.max(1, Math.round(grams)) }),
      setProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),

      applyRemote: (snap) => {
        applyingRemote = true;
        try {
          set((s) => ({
            logs: snap.logs,
            usualMeals: snap.usualMeals ?? s.usualMeals,
            proteinTarget: snap.proteinTarget ?? s.proteinTarget,
            profile: snap.profile ?? s.profile,
            syncMeta: snap.syncMeta,
          }));
        } finally {
          applyingRemote = false;
        }
      },

      resetForAccountSwitch: (uid) => {
        applyingRemote = true;
        try {
          set({
            logs: {},
            usualMeals: SEED_USUAL_MEALS,
            proteinTarget: DEFAULT_PROTEIN_TARGET,
            profile: {},
            syncMeta: { ...EMPTY_SYNC_META, uid },
          });
        } finally {
          applyingRemote = false;
        }
      },
    }),
    {
      name: "proteinsnap:v1",
      version: 2,
      // v1 -> v2 only added `profile`; the shallow merge supplies its default.
      migrate: (persisted) => persisted as ProteinState,
      storage: createJSONStorage(() => localStorage),
      // Only persist data, never action functions.
      partialize: (s) => ({
        logs: s.logs,
        usualMeals: s.usualMeals,
        proteinTarget: s.proteinTarget,
        profile: s.profile,
        syncMeta: s.syncMeta,
      }),
      // Hydrate on the client after mount (see StoreHydrator) to avoid SSR mismatches.
      skipHydration: true,
    },
  ),
);

/** True while the cloud layer is writing, so those writes aren't stamped as local edits. */
let applyingRemote = false;

/**
 * Stamp every local change with the time it happened, per day and for settings. Cloud sync uses
 * these to decide which side is newer. Skipped during hydration and while applying remote data.
 */
useProteinStore.subscribe((state, prev) => {
  if (applyingRemote || !useProteinStore.persist.hasHydrated()) return;
  const now = Date.now();
  let days: Record<DayKey, number> | null = null;
  for (const day of new Set([...Object.keys(state.logs), ...Object.keys(prev.logs)])) {
    if (state.logs[day] !== prev.logs[day]) (days ??= { ...state.syncMeta.days })[day] = now;
  }
  const settingsChanged =
    state.usualMeals !== prev.usualMeals || state.proteinTarget !== prev.proteinTarget || state.profile !== prev.profile;
  if (!days && !settingsChanged) return;
  useProteinStore.setState({
    syncMeta: {
      ...state.syncMeta,
      days: days ?? state.syncMeta.days,
      settings: settingsChanged ? now : state.syncMeta.settings,
    },
  });
});
