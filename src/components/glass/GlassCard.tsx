"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export type GlassCardVariant = "default" | "strong" | "subtle";
export type GlassCardPadding = "none" | "sm" | "md" | "lg";

const variantClass: Record<GlassCardVariant, string> = {
  default: "bg-white/10 border-white/20",
  strong: "bg-white/[0.16] border-white/30",
  subtle: "bg-white/[0.06] border-white/[0.12]",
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
        "relative isolate overflow-hidden rounded-glass border backdrop-blur-2xl backdrop-saturate-150",
        "shadow-glass text-white",
        variantClass[variant],
        paddingClass[padding],
        interactive && "cursor-pointer",
        className,
      )}
      {...rest}
    >
      {/* Specular sheen along the top edge */}
      <span
        aria-hidden
        className="glass-sheen pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
      />
      {children}
    </motion.div>
  );
});
