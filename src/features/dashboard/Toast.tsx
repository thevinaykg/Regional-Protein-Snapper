"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { springs } from "@/components/glass";

export interface ToastMsg {
  id: number;
  text: string;
  tone: "ok" | "warn";
}

export function useToast() {
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((text: string, tone: ToastMsg["tone"] = "ok") => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), text, tone });
    timer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { toast, show };
}

/** Transient glass pill that floats above the dock. */
export function Toast({ toast }: { toast: ToastMsg | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--kb-inset)+5.75rem+var(--safe-bottom))] z-40 flex justify-center px-4"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={springs.snappy}
            className={
              "rounded-full border px-4 py-2 text-sm font-medium backdrop-blur-2xl shadow-glass " +
              (toast.tone === "warn"
                ? "border-flame/40 bg-flame/20 text-white"
                : "border-white/25 bg-white/15 text-white")
            }
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
