import type { DayKey } from "@/features/logger/types";

export function toDayKey(d: Date = new Date()): DayKey {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** The last `n` local day keys, oldest first, ending today. */
export function lastNDayKeys(n: number, from: Date = new Date()): DayKey[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(from);
    d.setDate(d.getDate() - (n - 1 - i));
    return toDayKey(d);
  });
}
