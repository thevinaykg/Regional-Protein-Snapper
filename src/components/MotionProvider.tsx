"use client";

import { MotionConfig } from "motion/react";

/** Honors the OS "reduce motion" setting for every spring in the app (transforms become instant, opacity stays). */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
