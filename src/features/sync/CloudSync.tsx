"use client";

import { useEffect } from "react";
import { usePrefs } from "@/lib/prefs";
import { startCloud, useCloud } from "./cloud";
import { cloudEnabled } from "./firebase";
import { LoginScreen } from "./LoginScreen";

/** Mounts the sync engine and the login screen. Does nothing (and loads no Firebase code) until configured. */
export function CloudSync() {
  useEffect(() => {
    if (!cloudEnabled) return;
    return startCloud();
  }, []);

  const { phase, user, loginOpen } = useCloud();
  const { loginSkipped } = usePrefs();
  const open = cloudEnabled && !user && (loginOpen || (phase === "signedOut" && !loginSkipped));
  return <LoginScreen open={open} />;
}
