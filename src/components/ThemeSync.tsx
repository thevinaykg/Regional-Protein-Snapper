"use client";

import { useEffect, useRef } from "react";
import { resolveTheme, usePrefs } from "@/lib/prefs";

const COLORS = { light: "#eef0f3", dark: "#0a0c10" };

/** Keeps <html data-theme>, lang and the browser chrome colour in step with the saved preferences. */
export function ThemeSync() {
  const { theme, lang } = usePrefs();
  const first = useRef(true);
  useEffect(() => {
    const apply = () => {
      const t = resolveTheme(theme);
      const root = document.documentElement;
      if (!first.current && root.dataset.theme !== t) {
        // Cross-fade the switch, then drop the override so it can't fight component animations.
        root.classList.add("theme-fade");
        window.setTimeout(() => root.classList.remove("theme-fade"), 450);
      }
      first.current = false;
      document.documentElement.dataset.theme = t;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[t]);
    };
    apply();
    document.documentElement.lang = lang;
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme, lang]);
  return null;
}
