import type { Transition } from "motion/react";

/** Shared spring presets so every surface moves with the same physics. */
export const springs = {
  /** Taps and presses: quick, no overshoot. */
  snappy: { type: "spring", stiffness: 520, damping: 34, mass: 0.8 },
  /** Sheets, cards entering: confident with a touch of settle. */
  smooth: { type: "spring", stiffness: 320, damping: 32, mass: 1 },
  /** Nav lens, chips: a little playful. */
  bouncy: { type: "spring", stiffness: 420, damping: 24, mass: 0.9 },
  /** Progress rings and bars. */
  gentle: { type: "spring", stiffness: 140, damping: 22, mass: 1.1 },
} as const satisfies Record<string, Transition>;
