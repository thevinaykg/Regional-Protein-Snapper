"use client";

import { motion, useAnimate, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export interface GlassChipProps extends Omit<HTMLMotionProps<"button">, "children" | "onClick"> {
  children?: React.ReactNode;
  onPress?: () => void;
}

/** One-tap glass pill. Presses in, then springs past 1x and settles (the "bounce"). */
export function GlassChip({ children, onPress, className, ...rest }: GlassChipProps) {
  const [scope, animate] = useAnimate<HTMLButtonElement>();

  return (
    <motion.button
      ref={scope}
      type="button"
      whileTap={{ scale: 0.92 }}
      transition={springs.snappy}
      onClick={async () => {
        if ("vibrate" in navigator) navigator.vibrate?.(8);
        onPress?.();
        if (!scope.current) return;
        await animate(scope.current, { scale: 1.1 }, springs.snappy);
        if (scope.current) animate(scope.current, { scale: 1 }, springs.bouncy);
      }}
      className={cn(
        "relative shrink-0 snap-start overflow-hidden rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-left text-white",
        "backdrop-blur-xl backdrop-saturate-150 outline-none focus-visible:ring-2 focus-visible:ring-white/70",
        "shadow-[inset_0_1px_0_0_rgb(255_255_255/0.4),inset_0_-1px_0_0_rgb(255_255_255/0.05),0_6px_18px_-6px_rgb(0_0_0/0.45)]",
        className,
      )}
      {...rest}
    >
      <span aria-hidden className="glass-sheen pointer-events-none absolute inset-0 rounded-[inherit]" />
      <span className="relative">{children}</span>
    </motion.button>
  );
}
