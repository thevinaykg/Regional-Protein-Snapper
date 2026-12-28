"use client";

import { motion, useAnimate, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export interface GlassChipProps extends Omit<HTMLMotionProps<"button">, "children" | "onClick"> {
  children?: React.ReactNode;
  onPress?: () => void;
}

/** One-tap raised capsule. Presses in on touch-down, then springs past 1x and settles (the "bounce"). */
export function GlassChip({ children, onPress, className, ...rest }: GlassChipProps) {
  const [scope, animate] = useAnimate<HTMLButtonElement>();

  return (
    <motion.button
      ref={scope}
      type="button"
      whileTap={{ scale: 1.04 }}
      transition={springs.snappy}
      onClick={async () => {
        if ("vibrate" in navigator) navigator.vibrate?.(8);
        onPress?.();
        if (!scope.current) return;
        await animate(scope.current, { scale: 1.06 }, springs.snappy);
        if (scope.current) animate(scope.current, { scale: 1 }, springs.bouncy);
      }}
      className={cn(
        "glass-sm glass-press shrink-0 snap-start text-ink",
        "min-h-12 min-w-[44px] outline-none focus-visible:ring-2 focus-visible:ring-protein-soft",
        className,
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
