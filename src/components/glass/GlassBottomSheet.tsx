"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "motion/react";
import { cn } from "@/lib/cn";
import { springs } from "./springs";

export interface GlassBottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  /** Distance (px) or fling velocity (px/s) past which a drag dismisses the sheet. */
  dismissDistance?: number;
  dismissVelocity?: number;
}

const subscribe = () => () => {};

/**
 * Draggable glass sheet that springs up from the bottom.
 * Drag the handle area down to dismiss; scrim tap and Escape also close.
 * Rendered in a portal so it sits above the nav bar.
 */
export function GlassBottomSheet({
  open,
  onClose,
  title,
  children,
  className,
  dismissDistance = 120,
  dismissVelocity = 600,
}: GlassBottomSheetProps) {
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  const titleId = useId();
  const dragControls = useDragControls();
  const sheetRef = useRef<HTMLDivElement>(null);

  // Escape to close, body scroll lock, focus in and restore.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheetRef.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  const handleDragEnd = (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (info.offset.y > dismissDistance || info.velocity.y > dismissVelocity) onClose();
  };

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{ paddingBottom: "var(--kb-inset)" }}
        >
          <motion.div
            key="scrim"
            aria-hidden
            className="absolute inset-0 bg-black/40 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            className={cn(
              "relative isolate flex max-h-[calc(88dvh-var(--kb-inset))] w-full max-w-md flex-col overflow-hidden outline-none",
              "rounded-t-[32px] border border-b-0 border-white/25 bg-white/[0.12] text-white",
              "backdrop-blur-3xl backdrop-saturate-150",
              "shadow-[inset_0_1px_0_0_rgb(255_255_255/0.45),inset_0_0_30px_0_rgb(255_255_255/0.05),0_-20px_60px_-10px_rgb(0_0_0/0.5)]",
              className,
            )}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={springs.smooth}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.6 }}
            onDragEnd={handleDragEnd}
          >
            <span
              aria-hidden
              className="glass-sheen pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
            />
            {/* Drag handle region: only this area starts a drag so content can scroll. */}
            <div
              className="flex shrink-0 cursor-grab touch-none flex-col items-center px-6 pb-2 pt-3 active:cursor-grabbing"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <span className="h-1.5 w-10 rounded-full bg-white/40" />
              {title && (
                <h2 id={titleId} className="mt-3 w-full text-lg font-semibold tracking-tight">
                  {title}
                </h2>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-2 pb-[max(1.5rem,var(--safe-bottom))]">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
