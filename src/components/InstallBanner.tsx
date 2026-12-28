"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CloseIcon, GlassButton, ShareIcon, springs } from "@/components/glass";
import { useT } from "@/lib/i18n";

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
  const t = useT();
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
          className="-mx-5 -mb-10 px-5 pb-10"
          aria-label={t("Install ProteinSnap")}
          initial={{ height: 0, opacity: 0, overflow: "hidden" }}
          animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }}
          exit={{ height: 0, opacity: 0, overflow: "hidden" }}
          transition={springs.smooth}
        >
          <div className="glass mb-5 mt-3 flex items-center gap-3 rounded-3xl p-2.5 pl-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon-192.png" alt="" className="relative size-10 shrink-0 rounded-xl shadow-[3px_3px_7px_var(--neu-lo),-3px_-3px_7px_var(--neu-hi)]" />
            <div className="relative min-w-0 flex-1">
              <p className="font-round text-[15px] font-bold leading-tight">{t("Install ProteinSnap")}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-mute">
                {mode === "ios" ? (
                  <>
                    {t("Tap")} <ShareIcon className="-mt-0.5 inline size-4 align-middle" aria-label={t("Share")} /> {t("then “Add to Home Screen”")}
                  </>
                ) : (
                  t("One tap to open, works offline.")
                )}
              </p>
            </div>
            {mode === "android" && (
              <GlassButton variant="primary" size="sm" onClick={install} className="relative shrink-0">
                {t("Install")}
              </GlassButton>
            )}
            <button
              type="button"
              onClick={dismiss}
              aria-label={t("Dismiss")}
              className="glass-sm glass-press relative grid size-11 shrink-0 place-items-center rounded-full text-mute outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
            >
              <CloseIcon className="size-5" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
