"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "hi";
export type ThemePref = "system" | "light" | "dark";
export interface Prefs {
  lang: Lang;
  theme: ThemePref;
  /** Chose "Continue without an account" on the login screen. */
  loginSkipped: boolean;
}

export const PREFS_KEY = "proteinsnap:prefs";
const DEFAULTS: Prefs = { lang: "en", theme: "system", loginSkipped: false };

let cache: Prefs | null = null;
const listeners = new Set<() => void>();

function read(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") as Partial<Prefs>;
    return {
      lang: raw.lang === "hi" ? "hi" : "en",
      theme: raw.theme === "light" || raw.theme === "dark" ? raw.theme : "system",
      loginSkipped: raw.loginSkipped === true,
    };
  } catch {
    return DEFAULTS;
  }
}

function snapshot(): Prefs {
  return (cache ??= read());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === PREFS_KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Language and theme, persisted in their own key so they apply before the app data hydrates. */
export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULTS);
}

export function setPrefs(patch: Partial<Prefs>) {
  cache = { ...snapshot(), ...patch };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(cache));
  } catch {
    /* private mode: keep the in-memory value for this session */
  }
  listeners.forEach((l) => l());
}

export const resolveTheme = (pref: ThemePref): "light" | "dark" =>
  pref === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : pref;

/**
 * Runs in <head> before first paint so a dark phone never flashes light.
 * Keep in step with `resolveTheme` and PREFS_KEY.
 */
export const THEME_BOOT_SCRIPT = `try{var p=JSON.parse(localStorage.getItem("${PREFS_KEY}")||"{}");var t=p.theme;if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var d=document.documentElement;d.dataset.theme=t;d.lang=p.lang==="hi"?"hi":"en"}catch(e){}`;
