"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { GlassBottomSheet, GlassButton, PlusIcon, springs } from "@/components/glass";
import { createDetector, lookupBarcode, type PackagedFood } from "./barcode";
import type { NewEntry } from "./store";
import { useT } from "@/lib/i18n";

type Phase = "scan" | "looking" | "found" | "missing" | "error";

/** Scan a pack's barcode (or type the digits) and log its protein from Open Food Facts. */
export function BarcodeSheet({
  open,
  onClose,
  onLog,
}: {
  open: boolean;
  onClose: () => void;
  onLog: (entry: NewEntry) => void;
}) {
  const t = useT();
  return (
    <GlassBottomSheet open={open} onClose={onClose} title={t("Scan a barcode")}>
      <Scanner onLog={onLog} />
    </GlassBottomSheet>
  );
}

/** Mounted only while the sheet is open, so every open starts fresh and the camera always stops on close. */
function Scanner({ onLog }: { onLog: (entry: NewEntry) => void }) {
  const t = useT();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("scan");
  const [food, setFood] = useState<PackagedFood | null>(null);
  const [manual, setManual] = useState("");
  const [cameraNote, setCameraNote] = useState(() =>
    typeof window !== "undefined" && (!createDetector() || !navigator.mediaDevices?.getUserMedia)
      ? t("This browser can't scan barcodes. Type the number under the bars instead.")
      : "",
  );
  const lookingRef = useRef(false);

  const lookup = async (code: string) => {
    if (lookingRef.current) return;
    lookingRef.current = true;
    setPhase("looking");
    try {
      const f = await lookupBarcode(code);
      setFood(f);
      setPhase(f ? "found" : "missing");
    } catch {
      setPhase("error");
    } finally {
      lookingRef.current = false;
    }
  };

  // Camera + detector loop while scanning.
  useEffect(() => {
    if (phase !== "scan") return;
    const detector = createDetector();
    if (!detector || !navigator.mediaDevices?.getUserMedia) return;
    let stream: MediaStream | null = null;
    let raf = 0;
    let cancelled = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        const v = videoRef.current;
        if (!v) return;
        v.srcObject = stream;
        await v.play();
        let last = 0;
        const tick = async (t: number) => {
          if (cancelled) return;
          if (t - last > 250 && v.readyState >= 2) {
            last = t;
            try {
              const hits = await detector.detect(v);
              if (hits[0]?.rawValue && !cancelled) {
                if ("vibrate" in navigator) navigator.vibrate?.(15);
                void lookup(hits[0].rawValue);
                return;
              }
            } catch {
              /* a failed frame is fine, try the next */
            }
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      } catch {
        setCameraNote(t("Camera isn't available. Type the number under the bars instead."));
      }
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [phase, t]);

  const add = () => {
    if (!food) return;
    const base = { qty: food.basis.qty, protein: food.protein, calories: food.calories, carbs: food.carbs, fat: food.fat };
    onLog({
      name: food.brand ? `${food.name} (${food.brand})`.slice(0, 60) : food.name,
      qty: base.qty,
      unit: food.basis.unit,
      protein: food.protein,
      calories: food.calories,
      carbs: food.carbs,
      fat: food.fat,
      base,
      portion: 1,
      source: "manual",
    });
  };

  return (
    <>
      <div className="space-y-4 pb-2">
        {phase === "scan" && (
          <>
            <div className="glass-inset relative aspect-[4/3] overflow-hidden rounded-[28px]">
              {!cameraNote && (
                <>
                  <video ref={videoRef} playsInline muted className="size-full object-cover" />
                  <motion.span
                    aria-hidden
                    className="absolute inset-x-6 h-0.5 rounded-full bg-protein-soft shadow-[0_0_12px_rgb(28_154_115/0.9)]"
                    initial={{ top: "25%" }}
                    animate={{ top: ["25%", "75%", "25%"] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                </>
              )}
              {cameraNote && <p className="grid size-full place-items-center px-6 text-center text-[15px] text-mute">{cameraNote}</p>}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void lookup(manual);
              }}
              className="glass-inset flex items-center gap-1 rounded-full p-1.5 pl-5"
            >
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value.replace(/\D/g, "").slice(0, 14))}
                inputMode="numeric"
                placeholder={t("Barcode number")}
                aria-label={t("Barcode number")}
                className="h-11 min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-mute/70 tnum"
              />
              <GlassButton type="submit" variant="primary" size="sm" disabled={manual.length < 8}>{t("Look up")}</GlassButton>
            </form>
          </>
        )}

        {phase === "looking" && (
          <div className="glass-shimmer h-40 rounded-[28px]" role="status" aria-label={t("Looking up product")} />
        )}

        {phase === "found" && food && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={springs.smooth} className="space-y-4">
            <div className="glass rounded-[28px] p-5">
              <p className="font-round text-[20px] font-bold leading-tight track-title">{food.name}</p>
              {food.brand && <p className="text-[14px] font-medium text-mute">{food.brand}</p>}
              <p className="mt-3 font-round text-[44px] font-extrabold leading-none track-display text-protein tnum">
                {food.protein}
                <span className="ml-1 text-[20px] text-mute">{t("g protein")}</span>
              </p>
              <p className="mt-1 text-[13px] font-medium text-mute tnum">
                {food.calories} {t("kcal")} · {t("per")} {food.basis.label}
              </p>
            </div>
            <GlassButton variant="primary" size="lg" className="w-full" onClick={add}>
              <PlusIcon className="size-5" /> {t("Log it")}
            </GlassButton>
            <GlassButton size="md" className="w-full" onClick={() => setPhase("scan")}>{t("Scan another")}</GlassButton>
          </motion.div>
        )}

        {(phase === "missing" || phase === "error") && (
          <div className="space-y-3 text-center">
            <p className="glass-inset rounded-[22px] px-4 py-6 text-[15px] text-mute">
              {phase === "missing"
                ? t("That pack isn't in the open database, or has no protein listed. Type it in the log instead.")
                : t("Couldn't reach the product database. Check your connection and try again.")}
            </p>
            <GlassButton size="md" onClick={() => setPhase("scan")}>{t("Try again")}</GlassButton>
          </div>
        )}
      </div>
    </>
  );
}
