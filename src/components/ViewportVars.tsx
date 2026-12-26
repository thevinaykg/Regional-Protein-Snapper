"use client";

import { useEffect } from "react";

/**
 * Tracks the on-screen keyboard through the Visual Viewport API and exposes
 * `--kb-inset` (px covered by the keyboard) and `--safe-bottom` (home-bar inset, 0 while the
 * keyboard is up). iOS Safari never shrinks the layout viewport (so `dvh` and fixed bottoms
 * stay put under the keyboard); this lifts the dock and sheets above it. On Android Chrome the
 * viewport meta (`resizes-content`) already does this, and the inset stays 0.
 */
export function ViewportVars() {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement.style;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
        const open = inset > 80; // ignore URL-bar jitter
        root.setProperty("--kb-inset", open ? `${Math.round(inset)}px` : "0px");
        root.setProperty("--safe-bottom", open ? "0px" : "env(safe-area-inset-bottom)");
      });
    };
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      root.removeProperty("--kb-inset");
      root.removeProperty("--safe-bottom");
    };
  }, []);
  return null;
}
