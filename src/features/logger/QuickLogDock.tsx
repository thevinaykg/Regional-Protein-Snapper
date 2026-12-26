"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CameraIcon, GlassButton, SendIcon, springs } from "@/components/glass";
import { parseMeal } from "./parse";
import { SnapSheet } from "./SnapSheet";
import type { NewEntry } from "./store";

export interface QuickLogDockProps {
  onLog: (entries: NewEntry[]) => void;
  onWarn: (message: string) => void;
}

/** Floating glass dock: [camera] [quick text input]. Camera opens the phone camera directly. */
export function QuickLogDock({ onLog, onWarn }: QuickLogDockProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  // Free the object URL when it changes or on unmount.
  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  const submitText = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) return;
    const { entries, unmatched } = parseMeal(text, "text");
    if (entries.length) {
      onLog(entries);
      if (unmatched.length) onWarn(`Skipped: ${unmatched.join(", ")}`);
      setText("");
    } else {
      onWarn(`Couldn't match "${unmatched[0] ?? text}". Try "2 roti, 1 katori dal".`);
    }
  };

  return (
    <>
      <nav
        aria-label="Quick log"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <motion.form
          onSubmit={submitText}
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={springs.smooth}
          className="pointer-events-auto relative isolate flex w-full max-w-md items-center gap-2 overflow-hidden rounded-full border border-white/25 bg-[rgb(22_18_52/0.6)] p-1.5 backdrop-blur-2xl backdrop-saturate-[1.8] shadow-[inset_0_1px_0_0_rgb(255_255_255/0.45),inset_0_-1px_0_0_rgb(255_255_255/0.06),0_16px_40px_-10px_rgb(0_0_0/0.55)]"
        >
          <span aria-hidden className="glass-sheen pointer-events-none absolute inset-0 -z-10 rounded-[inherit]" />

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setPhotoUrl(URL.createObjectURL(file));
              e.target.value = ""; // allow re-selecting the same shot
            }}
          />
          <GlassButton
            variant="primary"
            size="icon"
            aria-label="Snap a photo of your meal"
            onClick={() => fileRef.current?.click()}
          >
            <CameraIcon className="size-6" />
          </GlassButton>

          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g., 2 rotis, 1 katori urad dal, curd"
            aria-label="Quick text log"
            enterKeyHint="send"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            className="h-12 min-w-0 flex-1 bg-transparent pl-1 pr-2 tracking-tight text-white outline-none placeholder:text-white/45"
          />

          <AnimatePresence initial={false}>
            {text.trim() && (
              <motion.div
                key="send"
                initial={{ width: 0, opacity: 0, scale: 0.6 }}
                animate={{ width: 48, opacity: 1, scale: 1 }}
                exit={{ width: 0, opacity: 0, scale: 0.6 }}
                transition={springs.snappy}
                className="shrink-0 overflow-visible"
              >
                <GlassButton type="submit" variant="primary" size="icon" aria-label="Log it">
                  <SendIcon className="size-5" />
                </GlassButton>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>
      </nav>

      <SnapSheet
        photoUrl={photoUrl}
        onClose={() => setPhotoUrl(null)}
        onLog={(entries) => {
          onLog(entries);
          setPhotoUrl(null);
        }}
      />
    </>
  );
}
