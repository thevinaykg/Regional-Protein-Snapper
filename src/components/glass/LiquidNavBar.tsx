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
          "glass glass-chrome pointer-events-auto flex w-full max-w-sm items-center justify-between gap-1 overflow-hidden rounded-full p-1.5",
          className,
        )}
      >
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
                  active ? "text-[#031f27]" : "text-white/70",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${lensId}-lens`}
                    transition={springs.bouncy}
                    aria-hidden
                    className="glass glass-accent absolute inset-0 rounded-full"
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
