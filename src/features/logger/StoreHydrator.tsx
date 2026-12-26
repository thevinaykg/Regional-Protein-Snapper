"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useProteinStore } from "./store";

/** Rehydrates the persisted store from localStorage once the client has mounted. */
export function StoreHydrator() {
  useEffect(() => {
    void useProteinStore.persist.rehydrate();
  }, []);
  return null;
}

/** True once persisted data has been loaded. Gate UI on this to avoid a flash of empty state. */
export function useStoreHydrated(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const unsub = useProteinStore.persist.onFinishHydration(cb);
      return unsub;
    },
    () => useProteinStore.persist.hasHydrated(),
    () => false,
  );
}
