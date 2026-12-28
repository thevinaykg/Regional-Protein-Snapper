"use client";

import { AnimatePresence, motion } from "motion/react";
import { SparkIcon, springs } from "@/components/glass";
import { useT } from "@/lib/i18n";

export interface SnapItem {
  name: string;
  protein: number;
}

const BARS = Array.from({ length: 30 }, (_, i) => ({
  h: 8 + Math.round(Math.abs(Math.sin(i * 1.7)) * 20),
  delay: (i % 9) * 0.09,
}));

// Where the item labels float. They are placed around the frame, not pinned to food: the AI
// reads what is on the plate but does not return where.
const SLOTS = [
  "left-4 top-[26%]",
  "right-4 top-[34%]",
  "left-4 bottom-[34%]",
  "right-4 bottom-[26%]",
];

/**
 * Full-screen view of the photo while the AI reads it, then the items it found as floating
 * raised labels. The portion sheet slides up over it, so the results appear with no extra wait.
 */
export function SnapScreen({
  photoUrl,
  phase,
  items,
  confidence,
  onContinue,
}: {
  photoUrl: string | null;
  phase: "parsing" | "done";
  items: SnapItem[];
  /** 0..1, average of the AI's own confidence for the items. */
  confidence?: number;
  /** Skip the callouts moment and go straight to the portion sheet. */
  onContinue?: () => void;
}) {
  const t = useT();
  const parsing = phase === "parsing";
  return (
    <AnimatePresence>
      {photoUrl && (
        <motion.div
          key="snap"
          role={parsing ? "status" : undefined}
          aria-live="polite"
          aria-label={parsing ? t("Reading your plate…") : undefined}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={springs.smooth}
          className="fixed inset-0 z-[45] overflow-hidden bg-base"
        >
          <div className="relative mx-auto h-full w-full max-w-md overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl} alt={t("Your plate")} className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(43_38_32/0.4),transparent_26%,transparent_58%,rgb(43_38_32/0.4))]" />

            {parsing && (
              <div
                aria-hidden
                className="absolute inset-x-6 top-32 h-16 animate-scan bg-[linear-gradient(180deg,transparent,rgb(28_154_115/0.45),transparent)] [mask-image:linear-gradient(90deg,transparent,#000_20%,#000_80%,transparent)]"
              />
            )}

            <div className="absolute inset-x-4 top-[max(1rem,env(safe-area-inset-top))]">
              <div className="flex items-center gap-3 rounded-3xl bg-base px-4 py-3 shadow-[0_10px_26px_rgb(43_38_32/0.4)]">
                <SparkIcon className="size-6 shrink-0 text-protein" />
                <div className="min-w-0 flex-1">
                  <p className="font-round text-[15px] font-bold">{parsing ? t("AI parsing meal…") : t("Meal parsed")}</p>
                  <div className="mt-1.5 flex h-6 items-center gap-[3px]" aria-hidden>
                    {BARS.map((b, i) => (
                      <span
                        key={i}
                        className={"w-[3px] origin-center rounded-full bg-gradient-to-t from-protein to-protein-soft " + (parsing ? "animate-wave-bars" : "")}
                        style={{ height: b.h, animationDelay: `${b.delay}s`, transform: parsing ? undefined : "scaleY(0.5)", opacity: parsing ? 1 : 0.55 }}
                      />
                    ))}
                  </div>
                </div>
                {!parsing && confidence !== undefined && (
                  <p className="font-round text-[17px] font-bold text-protein tnum">{Math.round(confidence * 100)}%</p>
                )}
              </div>
            </div>

            {!parsing && onContinue && (
              <button
                type="button"
                onClick={onContinue}
                className="neu-accent absolute inset-x-6 bottom-[max(1.5rem,var(--safe-bottom))] h-14 rounded-full font-round text-[17px] font-bold text-white outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
              >
                {t("Review portions")}
              </button>
            )}

            {!parsing &&
              items.slice(0, SLOTS.length).map((it, i) => (
                <motion.div
                  key={`${it.name}-${i}`}
                  initial={{ opacity: 0, scale: 0.7, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ ...springs.bouncy, delay: 0.08 * i }}
                  className={`absolute max-w-[60%] rounded-2xl bg-base px-3 py-2 shadow-[0_8px_20px_rgb(43_38_32/0.4)] ${SLOTS[i]}`}
                >
                  <p className="truncate text-[14px] font-semibold leading-tight">{t(it.name)}</p>
                  <p className="font-round text-[13px] font-bold text-protein tnum">{it.protein.toFixed(1)}g {t("protein")}</p>
                </motion.div>
              ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
