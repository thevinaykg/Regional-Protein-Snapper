import type { Profile, SyncMeta } from "@/features/logger/store";
import type { DayKey, FoodEntry, UsualMeal } from "@/features/logger/types";

export interface DayDoc {
  entries: FoodEntry[];
  updatedAt: number;
}

export interface SettingsDoc {
  usualMeals: UsualMeal[];
  proteinTarget: number;
  profile: Profile;
  updatedAt: number;
}

export interface LocalData {
  logs: Record<DayKey, FoodEntry[]>;
  usualMeals: UsualMeal[];
  proteinTarget: number;
  profile: Profile;
  syncMeta: SyncMeta;
}

export interface MergeResult {
  logs: Record<DayKey, FoodEntry[]>;
  usualMeals?: UsualMeal[];
  proteinTarget?: number;
  profile?: Profile;
  syncMeta: SyncMeta;
  /** Days where local is newer (or remote has nothing): write these up. */
  pushDays: DayKey[];
  pushSettings: boolean;
  /** Anything changed locally by the merge. */
  changed: boolean;
}

/**
 * Last-write-wins per day and for settings. Whichever side changed a day most recently owns it,
 * so an edit on one phone replaces that day on another. A day only one side has is kept.
 * `remoteDays` may be a partial pull (only days newer than `lastPull`).
 */
export function mergeRemote(
  local: LocalData,
  remoteDays: Record<DayKey, DayDoc>,
  remoteSettings: SettingsDoc | null,
  allRemote: boolean,
): MergeResult {
  const logs = { ...local.logs };
  const days = { ...local.syncMeta.days };
  let lastPull = local.syncMeta.lastPull;
  let changed = false;

  for (const [day, doc] of Object.entries(remoteDays)) {
    lastPull = Math.max(lastPull, doc.updatedAt);
    if (doc.updatedAt > (days[day] ?? 0)) {
      logs[day] = doc.entries;
      days[day] = doc.updatedAt;
      changed = true;
    }
  }

  const pushDays: DayKey[] = [];
  for (const day of Object.keys(logs)) {
    const remote = remoteDays[day];
    if (remote) {
      if ((days[day] ?? 0) > remote.updatedAt) pushDays.push(day);
    } else if (allRemote) {
      // Full pull and the cloud has no such day: it has never been uploaded.
      if (logs[day].length > 0 || (days[day] ?? 0) > 0) {
        days[day] ??= local.syncMeta.days[day] ?? 1;
        pushDays.push(day);
      }
    }
  }

  let settings: Pick<MergeResult, "usualMeals" | "proteinTarget" | "profile"> = {};
  let settingsStamp = local.syncMeta.settings;
  let pushSettings = false;
  if (remoteSettings) {
    if (remoteSettings.updatedAt > settingsStamp) {
      settings = {
        usualMeals: remoteSettings.usualMeals,
        proteinTarget: remoteSettings.proteinTarget,
        profile: remoteSettings.profile,
      };
      settingsStamp = remoteSettings.updatedAt;
      changed = true;
    } else if (settingsStamp > remoteSettings.updatedAt) {
      pushSettings = true;
    }
  } else if (allRemote && settingsStamp > 0) {
    pushSettings = true;
  }

  return {
    logs,
    ...settings,
    syncMeta: { ...local.syncMeta, days, settings: settingsStamp, lastPull },
    pushDays,
    pushSettings,
    changed,
  };
}

/** Firestore rejects `undefined`; JSON round-trip drops those fields. */
export const clean = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
