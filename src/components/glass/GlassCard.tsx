"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export type GlassCardVariant = "default" | "strong" | "subtle";
export type GlassCardPadding = "none" | "sm" | "md" | "lg";

const variantClass: Record<GlassCardVariant, string> = {
  default: "glass",
  strong: "glass glass-thick",
  subtle: "glass glass-clear",
};

const paddingClass: Record<GlassCardPadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-5",
  lg: "p-6",
};

export interface GlassCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children?: React.ReactNode;
  variant?: GlassCardVariant;
  padding?: GlassCardPadding;
  /** Adds a press (scale + pressed shadow) response. Use for tappable cards. */
  interactive?: boolean;
  /** Skip the spring entrance. */
  static?: boolean;
}

/**
 * Translucent layered surface: blurred backdrop, 1px specular border,
 * inner highlight, and a spring entrance.
 */
export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
  {
    variant = "default",
    padding = "md",
    interactive = false,
    static: isStatic = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <motion.div
      ref={ref}
      initial={isStatic ? false : { opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={springs.smooth}
      whileTap={interactive ? { scale: 0.975 } : undefined}
      className={cn(
        "overflow-hidden rounded-glass text-white",
        variantClass[variant],
        paddingClass[padding],
        interactive && "cursor-pointer",
        className,
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
});
