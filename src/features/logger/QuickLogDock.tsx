"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CameraIcon, GlassButton, SendIcon, springs } from "@/components/glass";

export interface QuickLogDockProps {
  onText: (text: string) => void;
  onPhoto: (file: File) => void;
  /** An analysis is running: disable inputs so requests don't stack. */
  busy?: boolean;
}

/** Floating glass dock: [camera] [quick text input]. Camera opens the phone camera directly. */
export function QuickLogDock({ onText, onPhoto, busy = false }: QuickLogDockProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    onText(t);
    setText("");
  };

  return (
    <nav
      aria-label="Quick log"
      style={{ bottom: "var(--kb-inset)" }}
      className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4 pb-[max(0.75rem,var(--safe-bottom))]"
    >
      <motion.form
        onSubmit={submit}
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={springs.smooth}
        className="pointer-events-auto flex w-full max-w-md items-center gap-2.5"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onPhoto(file);
            e.target.value = ""; // allow re-selecting the same shot
          }}
        />
        <GlassButton
          variant="primary"
          size="icon"
          aria-label="Snap a photo of your meal"
          className="size-14"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          <CameraIcon className="size-6" />
        </GlassButton>

        <div className="glass glass-chrome flex h-14 min-w-0 flex-1 items-center rounded-full p-1.5 pl-4">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g., 2 rotis, 1 katori urad dal, curd"
            id="quick-text"
            aria-label="Quick text log"
            enterKeyHint="send"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            maxLength={500}
            className="h-full min-w-0 flex-1 bg-transparent pl-2 pr-2 text-white outline-none placeholder:text-white/60"
          />

          <AnimatePresence initial={false}>
            {text.trim() && (
              <motion.div
                key="send"
                initial={{ width: 0, opacity: 0, scale: 0.6 }}
                animate={{ width: 44, opacity: 1, scale: 1 }}
                exit={{ width: 0, opacity: 0, scale: 0.6 }}
                transition={springs.snappy}
                className="shrink-0 overflow-visible"
              >
                <GlassButton type="submit" variant="primary" size="icon" aria-label="Log it" disabled={busy} className="size-11">
                  <SendIcon className="size-5" />
                </GlassButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.form>
    </nav>
  );
}
