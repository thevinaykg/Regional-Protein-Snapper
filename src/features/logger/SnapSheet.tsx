"use client";

import { useState } from "react";
import { GlassBottomSheet, GlassButton } from "@/components/glass";
import { parseMeal } from "./parse";
import type { NewEntry } from "./store";

/**
 * Shown after a photo is captured. AI plate estimation isn't wired up yet, so the
 * user names what's on the plate and we log it with the on-device parser.
 */
export function SnapSheet({
  photoUrl,
  onClose,
  onLog,
}: {
  photoUrl: string | null;
  onClose: () => void;
  onLog: (entries: NewEntry[]) => void;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const { entries, unmatched } = parseMeal(text, "snap");
    if (entries.length === 0) {
      setError(unmatched.length ? `Couldn't match "${unmatched[0]}". Try "2 roti, 1 katori dal".` : "Type what's on the plate.");
      return;
    }
    onLog(entries);
    setText("");
    setError("");
  };

  return (
    <GlassBottomSheet open={!!photoUrl} onClose={onClose} title="Your plate">
      {photoUrl && (
        <div className="space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoUrl} alt="Photo of your plate" className="h-48 w-full rounded-3xl object-cover ring-1 ring-white/20" />
          <p className="text-[15px] text-white/75">
            Couldn&apos;t read the photo automatically. Tell us what&apos;s on the plate and we&apos;ll do the math.
          </p>
          <input
            value={text}
            onChange={(e) => { setText(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="e.g., 2 rotis, 1 katori urad dal, curd"
            enterKeyHint="done"
            autoCapitalize="none"
            autoComplete="off"
            className="glass glass-chrome h-12 w-full rounded-full px-5 text-white outline-none placeholder:text-white/55 focus-visible:ring-2 focus-visible:ring-protein/80"
          />
          {error && <p role="alert" className="text-sm text-flame">{error}</p>}
          <GlassButton variant="primary" size="lg" className="w-full" onClick={submit} disabled={!text.trim()}>
            Log this plate
          </GlassButton>
        </div>
      )}
    </GlassBottomSheet>
  );
}
