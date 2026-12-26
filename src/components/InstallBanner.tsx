"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CloseIcon, GlassButton, ShareIcon, springs } from "@/components/glass";

const KEY = "proteinsnap:a2hs-dismissed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Mode = "ios" | "android";

/**
 * Subtle, dismissible "Add to Home Screen" prompt for first-time mobile visitors.
 * Android Chrome: real install button (beforeinstallprompt). iOS: Share-sheet instructions.
 * Hidden when already installed, on desktop, or after dismissal.
 */
export function InstallBanner() {
  const [mode, setMode] = useState<Mode | null>(null);
  const deferred = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const mobile = window.matchMedia("(pointer: coarse)").matches && window.innerWidth < 820;
    if (standalone || !mobile) return;

    const timers: number[] = [];
    const reveal = (m: Mode) => timers.push(window.setTimeout(() => setMode(m), 2500));

    const ua = navigator.userAgent;
    const ios =
      /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) reveal("ios");

    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferred.current = e as BeforeInstallPromptEvent;
      reveal("android");
    };
    const onInstalled = () => {
      setMode(null);
      try { localStorage.setItem(KEY, "installed"); } catch {}
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setMode(null);
    try { localStorage.setItem(KEY, String(Date.now())); } catch {}
  };

  const install = async () => {
    const ev = deferred.current;
    if (!ev) return;
    await ev.prompt();
    await ev.userChoice.catch(() => null);
    deferred.current = null;
    dismiss();
  };

  return (
    <AnimatePresence>
      {mode && (
        <motion.aside
          key="a2hs"
          role="region"
          aria-label="Install ProteinSnap"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={springs.smooth}
          className="overflow-hidden"
        >
          <div className="relative mb-4 mt-3 flex items-center gap-3 overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-2 pl-3 backdrop-blur-2xl shadow-glass">
            <span aria-hidden className="glass-sheen pointer-events-none absolute inset-0 rounded-[inherit]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon-192.png" alt="" className="relative size-10 shrink-0 rounded-xl" />
            <div className="relative min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight">Install ProteinSnap</p>
              <p className="mt-0.5 text-xs leading-snug text-white/60">
                {mode === "ios" ? (
                  <>
                    Tap <ShareIcon className="-mt-0.5 inline size-4 align-middle" aria-label="Share" /> then
                    &ldquo;Add to Home Screen&rdquo;
                  </>
                ) : (
                  "One tap to open, works offline."
                )}
              </p>
            </div>
            {mode === "android" && (
              <GlassButton variant="primary" size="sm" onClick={install} className="relative shrink-0">
                Install
              </GlassButton>
            )}
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss"
              className="relative grid size-11 shrink-0 place-items-center rounded-full text-white/60 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <CloseIcon className="size-5" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
