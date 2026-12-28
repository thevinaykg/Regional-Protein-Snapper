"use client";

import { useEffect } from "react";
import { startCloud } from "./cloud";
import { cloudEnabled } from "./firebase";

/** Mounts the sync engine. Does nothing (and loads no Firebase code) until the app is configured. */
export function CloudSync() {
  useEffect(() => {
    if (!cloudEnabled) return;
    return startCloud();
  }, []);
  return null;
}
