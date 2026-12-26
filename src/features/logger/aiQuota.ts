"use client";

import { useSyncExternalStore } from "react";
import { toDayKey } from "@/lib/date";
import { AI_DAILY_LIMIT } from "./aiTypes";

/** Free-tier AI parse counter in localStorage. Resets at local midnight (the stored day no longer matches). */
const KEY = "proteinsnap:ai-quota";
const EVENT = "proteinsnap:ai-quota";

function read(): number {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as { day?: string; used?: number } | null;
    return raw?.day === toDayKey() && Number.isFinite(raw.used) ? Math.max(0, raw.used as number) : 0;
  } catch {
    return 0;
  }
}

function write(used: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: toDayKey(), used }));
  } catch {
    /* private mode: the server cookie still enforces the limit */
  }
  window.dispatchEvent(new Event(EVENT));
}

export const getAiUsed = read;
export const recordAiUse = () => write(Math.min(AI_DAILY_LIMIT, read() + 1));
/** Server says we're out (e.g. localStorage was cleared): sync the counter. */
export const markAiExhausted = () => write(AI_DAILY_LIMIT);

function subscribe(cb: () => void) {
  const id = window.setInterval(cb, 60_000); // pick up the midnight reset
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  document.addEventListener("visibilitychange", cb);
  return () => {
    window.clearInterval(id);
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
    document.removeEventListener("visibilitychange", cb);
  };
}

export function useAiQuota() {
  const used = useSyncExternalStore(subscribe, read, () => 0);
  return { used, limit: AI_DAILY_LIMIT, remaining: Math.max(0, AI_DAILY_LIMIT - used) };
}

/** Human text for the time until local midnight, e.g. "6h 12m". Call from event handlers, not render. */
export function timeUntilReset(now = new Date()): string {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const mins = Math.max(1, Math.round((next.getTime() - now.getTime()) / 60_000));
  const h = Math.floor(mins / 60);
  return h > 0 ? `${h}h ${mins % 60}m` : `${mins}m`;
}
