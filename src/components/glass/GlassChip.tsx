"use client";

import { motion, useAnimate, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export interface GlassChipProps extends Omit<HTMLMotionProps<"button">, "children" | "onClick"> {
  children?: React.ReactNode;
  onPress?: () => void;
}

/** One-tap glass capsule. Presses in on touch-down, then springs past 1x and settles (the "bounce"). */
export function GlassChip({ children, onPress, className, ...rest }: GlassChipProps) {
  const [scope, animate] = useAnimate<HTMLButtonElement>();

  return (
    <motion.button
      ref={scope}
      type="button"
      whileTap={{ scale: 0.93 }}
      transition={springs.snappy}
      onClick={async () => {
        if ("vibrate" in navigator) navigator.vibrate?.(8);
        onPress?.();
        if (!scope.current) return;
        await animate(scope.current, { scale: 1.08 }, springs.snappy);
        if (scope.current) animate(scope.current, { scale: 1 }, springs.bouncy);
      }}
      className={cn(
        "glass glass-clear shrink-0 snap-start overflow-hidden rounded-full text-left text-white",
        "min-h-12 outline-none focus-visible:ring-2 focus-visible:ring-white/80",
        className,
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
