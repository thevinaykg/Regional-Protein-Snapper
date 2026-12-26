import type { Transition } from "motion/react";

/**
 * Shared spring presets. Tuned from Apple's damping-ratio / response model
 * (stiffness = (2π/response)², damping = 2·ratio·(2π/response), mass 1).
 */
export const springs = {
  /** Taps and presses: response 0.22, critically damped. */
  snappy: { type: "spring", stiffness: 780, damping: 56, mass: 1 },
  /** Default UI: response 0.35, ratio 1.0. No overshoot, graceful settle. */
  smooth: { type: "spring", stiffness: 322, damping: 36, mass: 1 },
  /** Sheets and anything thrown by a gesture: response 0.3, ratio 0.82. */
  sheet: { type: "spring", stiffness: 439, damping: 34, mass: 1 },
  /** Nav lens, segmented thumb, chips: response 0.32, ratio 0.78. */
  bouncy: { type: "spring", stiffness: 385, damping: 31, mass: 1 },
  /** Progress rings and bars: slow and fluid. */
  gentle: { type: "spring", stiffness: 120, damping: 24, mass: 1 },
} as const satisfies Record<string, Transition>;
