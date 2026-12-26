"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export interface LiquidNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface LiquidNavBarProps {
  items: LiquidNavItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

/**
 * Floating glass tab bar. A "liquid lens" highlight springs between tabs
 * (shared layout animation). Sits above the iOS home bar via safe-area inset.
 */
export function LiquidNavBar({ items, activeId, onChange, className }: LiquidNavBarProps) {
  const lensId = useId();

  return (
    <nav
      aria-label="Primary"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <motion.ul
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={springs.smooth}
        className={cn(
          "pointer-events-auto relative isolate flex w-full max-w-sm items-center justify-between gap-1 overflow-hidden rounded-full p-1.5",
          "border border-white/25 bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-[1.8]",
          "shadow-[inset_0_1px_0_0_rgb(255_255_255/0.45),inset_0_-1px_0_0_rgb(255_255_255/0.06),0_16px_40px_-10px_rgb(0_0_0/0.55)]",
          className,
        )}
      >
        <span
          aria-hidden
          className="glass-sheen pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        />
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id} className="flex-1">
              <motion.button
                type="button"
                onClick={() => onChange(item.id)}
                aria-current={active ? "page" : undefined}
                aria-label={item.label}
                whileTap={{ scale: 0.9 }}
                transition={springs.snappy}
                className={cn(
                  "relative flex h-14 w-full flex-col items-center justify-center gap-0.5 rounded-full outline-none",
                  "focus-visible:ring-2 focus-visible:ring-white/70",
                  active ? "text-white" : "text-white/55",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${lensId}-lens`}
                    transition={springs.bouncy}
                    aria-hidden
                    className="absolute inset-0 rounded-full border border-white/30 bg-white/20 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.55),0_4px_14px_-4px_rgb(0_0_0/0.4)]"
                  />
                )}
                <span className="relative">{item.icon}</span>
                <span className="relative text-[10px] font-semibold tracking-wide">
                  {item.label}
                </span>
              </motion.button>
            </li>
          );
        })}
      </motion.ul>
    </nav>
  );
}
