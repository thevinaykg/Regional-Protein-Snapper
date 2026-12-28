"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CameraIcon, GlassButton, SendIcon, springs } from "@/components/glass";
import { BarcodeIcon, MicIcon } from "@/components/FeatureIcons";
import { useSpeech } from "./useSpeech";
import { useT } from "@/lib/i18n";

export interface QuickLogDockProps {
  onText: (text: string) => void;
  onPhoto: (file: File) => void;
  /** An analysis is running: disable inputs so requests don't stack. */
  busy?: boolean;
  /** Open the barcode scanner. */
  onScan?: () => void;
  /** Voice problems (blocked mic, offline) are surfaced by the parent as a toast. */
  onVoiceError?: (message: string) => void;
}

/** Floating glass dock: [camera] [quick text input]. Camera opens the phone camera directly. */
export function QuickLogDock({ onText, onPhoto, busy = false, onScan, onVoiceError }: QuickLogDockProps) {
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");

  const speech = useSpeech({
    onFinal: (t) => onText(t),
    onError: (m) => onVoiceError?.(m),
  });

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    onText(t);
    setText("");
  };

  return (
    <nav
      aria-label={t("Quick log")}
      style={{ bottom: "var(--kb-inset)" }}
      className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-5 pb-[max(0.75rem,var(--safe-bottom))]"
    >
      <motion.form
        onSubmit={submit}
        initial={{ y: 90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={springs.smooth}
        className="glass-lg pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-full p-2"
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
          size="md"
          aria-label={t("Snap a photo of your meal")}
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="shrink-0 gap-1.5 px-4 text-[15px]"
        >
          <CameraIcon className="size-5" />
          {t("Snap Plate")}
        </GlassButton>

        <div className="glass-inset flex h-12 min-w-0 flex-1 items-center rounded-full pl-4 pr-1 focus-within:ring-2 focus-within:ring-protein-soft">
        <input
          value={speech.listening ? speech.transcript : text}
          readOnly={speech.listening}
          onChange={(e) => setText(e.target.value)}
          placeholder={speech.listening ? t("Listening… say what you ate") : t("2 rotis, 1 dal, curd")}
          id="quick-text"
          aria-label={t("Quick text log")}
          enterKeyHint="send"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          maxLength={500}
          className="h-full min-w-0 flex-1 bg-transparent pl-1 pr-1 text-ink outline-none placeholder:text-mute"
        />

        {onScan && !text.trim() && !speech.listening && (
          <GlassButton
            variant="ghost"
            size="icon"
            aria-label={t("Scan a barcode")}
            disabled={busy}
            onClick={onScan}
            className="size-11 shrink-0"
          >
            <BarcodeIcon className="size-6" />
          </GlassButton>
        )}

        <AnimatePresence initial={false} mode="popLayout">
          {text.trim() && !speech.listening ? (
            <motion.div
              key="send"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={springs.snappy}
              className="shrink-0"
            >
              <GlassButton type="submit" variant="primary" size="icon" aria-label={t("Log it")} disabled={busy} className="size-11">
                <SendIcon className="size-5" />
              </GlassButton>
            </motion.div>
          ) : speech.supported ? (
            <motion.div
              key="mic"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={springs.snappy}
              className="relative shrink-0"
            >
              {speech.listening && (
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-protein-soft/40"
                  animate={{ scale: [1, 1.55], opacity: [0.7, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <GlassButton
                variant={speech.listening ? "primary" : "glass"}
                size="icon"
                aria-label={speech.listening ? t("Stop listening") : t("Log by voice")}
                aria-pressed={speech.listening}
                disabled={busy}
                onClick={() => (speech.listening ? speech.stop() : speech.start())}
                className="relative size-11"
              >
                <MicIcon className="size-5" />
              </GlassButton>
            </motion.div>
          ) : null}
        </AnimatePresence>
        </div>
      </motion.form>
    </nav>
  );
}
