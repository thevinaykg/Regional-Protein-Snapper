"use client";

import { useCallback } from "react";
import { usePrefs, type Lang } from "@/lib/prefs";
import { HI } from "./hi";
import { formatQty } from "@/features/logger/portion";

export type TFn = (en: string, vars?: Record<string, string | number>) => string;

/** English text is the key. Missing translations fall back to English, so a gap never shows a blank. */
export function translate(lang: Lang, en: string, vars?: Record<string, string | number>): string {
  const text = (lang === "hi" && HI[en]) || en;
  return vars ? text.replace(/\{(\w+)\}/g, (_: string, k: string) => String(vars[k] ?? "")) : text;
}

export function useT(): TFn {
  const { lang } = usePrefs();
  return useCallback((en, vars) => translate(lang, en, vars), [lang]);
}

export const localeOf = (lang: Lang) => (lang === "hi" ? "hi-IN" : undefined);
export function useLocale() {
  return localeOf(usePrefs().lang);
}

/** "2 rotis" in English, "2 रोटी" in Hindi (Hindi units don't take an English plural). */
export function useFormatQty() {
  const { lang } = usePrefs();
  return useCallback(
    (qty: number, unit: string) => (lang === "hi" && HI[unit] ? `${qty} ${HI[unit]}` : formatQty(qty, unit)),
    [lang],
  );
}
