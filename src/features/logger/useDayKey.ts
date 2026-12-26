"use client";

import { useSyncExternalStore } from "react";
import { toDayKey } from "@/lib/date";

function subscribe(cb: () => void) {
  const id = window.setInterval(cb, 60_000);
  document.addEventListener("visibilitychange", cb);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", cb);
  };
}

/** Today's local day key. Empty string on the server. Rolls over at midnight. */
export function useDayKey(): string {
  return useSyncExternalStore(subscribe, () => toDayKey(), () => "");
}
