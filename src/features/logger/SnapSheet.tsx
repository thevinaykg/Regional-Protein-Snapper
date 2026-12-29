"use client";

import { useState } from "react";
import { GlassBottomSheet, GlassButton } from "@/components/glass";
import { parseMeal } from "./parse";
import type { NewEntry } from "./store";
import { useT } from "@/lib/i18n";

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
  const t = useT();
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const { entries, unmatched } = parseMeal(text, "snap");
    if (entries.length === 0) {
      setError(unmatched.length ? t("Couldn't match \"{item}\". Try \"2 roti, 1 katori dal\".", { item: unmatched[0] }) : t("Type what's on the plate."));
      return;
    }
    onLog(entries);
    setText("");
    setError("");
  };

  return (
    <GlassBottomSheet open={!!photoUrl} onClose={onClose} title={t("Your plate")}>
      {photoUrl && (
        <div className="space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoUrl} alt={t("Photo of your plate")} className="h-48 w-full rounded-3xl object-cover shadow-[0_6px_16px_rgb(43_38_32/0.25)]" />
          <p className="text-[15px] text-mute">
            {t("Couldn't read the photo automatically. Tell us what's on the plate and we'll do the math.")}
          </p>
          <input
            value={text}
            onChange={(e) => { setText(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder={t("e.g., 2 rotis, 1 katori urad dal, curd")}
            enterKeyHint="done"
            autoCapitalize="none"
            autoComplete="off"
            className="glass-inset h-12 w-full rounded-full px-5 text-ink outline-none placeholder:text-mute focus-visible:ring-2 focus-visible:ring-protein-soft"
          />
          {error && <p role="alert" className="text-sm text-flame">{error}</p>}
          <GlassButton variant="primary" size="lg" className="w-full" onClick={submit} disabled={!text.trim()}>
            {t("Log this plate")}
          </GlassButton>
        </div>
      )}
    </GlassBottomSheet>
  );
}
