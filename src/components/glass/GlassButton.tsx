"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export type GlassButtonVariant = "glass" | "primary" | "ghost";
export type GlassButtonSize = "sm" | "md" | "lg" | "icon";

const variantClass: Record<GlassButtonVariant, string> = {
  glass: "bg-white/10 border-white/20 text-white hover:bg-white/[0.16]",
  primary:
    "bg-protein/25 border-protein/50 text-white shadow-[0_0_28px_-6px_rgb(93_240_182/0.55)] hover:bg-protein/35",
  ghost: "bg-transparent border-transparent text-white/80 hover:bg-white/10",
};

const sizeClass: Record<GlassButtonSize, string> = {
  sm: "h-11 min-w-11 px-4 text-sm gap-1.5",
  md: "h-12 px-6 text-base gap-2",
  lg: "h-14 px-8 text-lg gap-2.5",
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

/** Pill button with spring press feedback. */
export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(function GlassButton(
  {
    variant = "glass",
    size = "md",
    active = false,
    haptic = true,
    className,
    children,
    onClick,
    type = "button",
    ...rest
  },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={{ scale: 0.94 }}
      transition={springs.snappy}
      onClick={(e) => {
        if (haptic && typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate?.(6);
        }
        onClick?.(e);
      }}
      aria-pressed={active || undefined}
      className={cn(
        "relative inline-flex select-none items-center justify-center overflow-hidden rounded-full border font-semibold tracking-tight",
        "backdrop-blur-xl backdrop-saturate-150",
        "shadow-[inset_0_1px_0_0_rgb(255_255_255/0.4),inset_0_-1px_0_0_rgb(255_255_255/0.05),0_6px_20px_-6px_rgb(0_0_0/0.45)]",
        "transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/70",
        "disabled:pointer-events-none disabled:opacity-40",
        variantClass[variant],
        sizeClass[size],
        active && variant !== "primary" && "bg-white/25 border-white/40",
        active && variant === "primary" && "bg-protein/40 border-protein/70",
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden
        className="glass-sheen pointer-events-none absolute inset-0 rounded-[inherit]"
      />
      <span className="relative inline-flex items-center justify-center gap-[inherit]">
        {children}
      </span>
    </motion.button>
  );
});
