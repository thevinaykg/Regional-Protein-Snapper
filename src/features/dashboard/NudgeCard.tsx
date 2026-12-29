"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, CloseIcon, GlassButton, springs } from "@/components/glass";
import type { Nudge } from "@/features/logger/suggest";
import { useT } from "@/lib/i18n";

/** One quiet line under the hero, with a one-tap way to act on it. No card: it is a note, not a feature. */
export function NudgeCard({
  nudge,
  onAdd,
  onDismiss,
}: {
  nudge: Nudge | null;
  onAdd: (n: Nudge) => void;
  onDismiss: () => void;
}) {
  const t = useT();
  return (
    <AnimatePresence initial={false}>
      {nudge && (
        <motion.div
          key={nudge.kind + nudge.title}
          layout
          initial={{ opacity: 0, height: 0, y: -8 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -8 }}
          transition={springs.smooth}
          role="status"
        >
          <div className="flex items-center gap-2 border-t border-[var(--g-line)] pt-3">
            {nudge.kind === "done" && <CheckIcon className="size-5 shrink-0" />}
            <p className="min-w-0 flex-1 text-[14px] leading-snug text-mute">
              {(nudge.kind === "remind" || nudge.kind === "done") && <span className="font-bold text-ink">{nudge.title} </span>}{nudge.body}
            </p>
            {nudge.suggestion && (
              <GlassButton size="sm" onClick={() => onAdd(nudge)} aria-label={t("Add {name}", { name: nudge.suggestion.label })}>
                {t("Add")}
              </GlassButton>
            )}
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t("Dismiss")}
              className="grid size-11 shrink-0 place-items-center rounded-full text-mute outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
