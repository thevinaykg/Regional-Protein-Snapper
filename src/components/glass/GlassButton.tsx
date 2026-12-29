"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export type GlassButtonVariant = "glass" | "primary" | "ghost";
export type GlassButtonSize = "sm" | "md" | "lg" | "icon";

const variantClass: Record<GlassButtonVariant, string> = {
  glass: "glass-sm glass-press text-ink",
  primary: "glass-accent",
  ghost: "text-ink",
};

const sizeClass: Record<GlassButtonSize, string> = {
  sm: "h-11 min-w-11 px-4 text-[15px] gap-1.5",
  md: "h-12 px-6 text-[16px] gap-2",
  lg: "h-14 px-8 text-[17px] gap-2.5",
  icon: "size-12 p-0",
};

export interface GlassButtonProps extends Omit<HTMLMotionProps<"button">, "ref" | "children"> {
  children?: React.ReactNode;
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  /** Selected/toggled state, for pills and chips. */
  active?: boolean;
  /** Tiny haptic tick on supporting devices. */
  haptic?: boolean;
}

/** Pill button with an immediate spring press (feedback starts on pointer-down). */
export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(function GlassButton(
  { variant = "glass", size = "md", active = false, haptic = true, className, children, onClick, type = "button", ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={{ scale: variant === "glass" ? 1.05 : 0.97 }}
      transition={springs.snappy}
      onClick={(e) => {
        if (haptic && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(6);
        onClick?.(e);
      }}
      aria-pressed={active || undefined}
      className={cn(
        "inline-flex select-none items-center justify-center rounded-full font-round font-semibold track-title",
        "outline-none focus-visible:ring-2 focus-visible:ring-protein-soft disabled:pointer-events-none disabled:opacity-40",
        variantClass[variant],
        sizeClass[size],
        active && variant === "glass" && "text-protein",
        className,
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
});
