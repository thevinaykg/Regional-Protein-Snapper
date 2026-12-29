"use client";

import { useSyncExternalStore } from "react";

/** How many columns the home layout has room for: 1 on a phone, 2 on a tablet, 3 on a wide screen. */
export function useColumns(): 1 | 2 | 3 {
  return useSyncExternalStore(
    (notify) => {
      const queries = [window.matchMedia("(min-width: 768px)"), window.matchMedia("(min-width: 1100px)")];
      queries.forEach((q) => q.addEventListener("change", notify));
      return () => queries.forEach((q) => q.removeEventListener("change", notify));
    },
    () => (window.matchMedia("(min-width: 1100px)").matches ? 3 : window.matchMedia("(min-width: 768px)").matches ? 2 : 1),
    () => 1,
  );
}
