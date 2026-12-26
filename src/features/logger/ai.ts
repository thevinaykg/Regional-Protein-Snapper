import { toDayKey } from "@/lib/date";
import type { AiMealItem, MealAiErrorCode, ParseMealRequest } from "./aiTypes";
import type { NewEntry } from "./store";
import type { EntrySource } from "./types";

export class MealAiError extends Error {
  constructor(
    public code: MealAiErrorCode | "no_food",
    message: string,
  ) {
    super(message);
  }
}

const MAX_EDGE = 1024;
const JPEG_QUALITY = 0.8;

/**
 * Downscale to at most 1024px on the long edge and re-encode as JPEG.
 * Typically 100-250KB, far below Vercel's 4.5MB request cap. Respects EXIF orientation.
 */
export async function compressImage(file: File): Promise<NonNullable<ParseMealRequest["image"]>> {
  let source: ImageBitmap | HTMLImageElement;
  let width: number;
  let height: number;
  let revoke: string | undefined;

  try {
    source = await createImageBitmap(file, { imageOrientation: "from-image" });
    ({ width, height } = source);
  } catch {
    // Older browsers: fall back to <img> (which applies EXIF orientation itself).
    const url = URL.createObjectURL(file);
    revoke = url;
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new MealAiError("bad_request", "Couldn't read that image.");
    });
    source = img;
    width = img.naturalWidth;
    height = img.naturalHeight;
  }

  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new MealAiError("bad_request", "Canvas is unavailable.");
    ctx.fillStyle = "#fff"; // flatten transparency (PNG) before JPEG
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(source, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    return { media_type: "image/jpeg", data: dataUrl.slice(dataUrl.indexOf(",") + 1) };
  } finally {
    if ("close" in source) source.close();
    if (revoke) URL.revokeObjectURL(revoke);
  }
}

export async function requestParse(body: ParseMealRequest, signal?: AbortSignal): Promise<AiMealItem[]> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 30_000);
  signal?.addEventListener("abort", () => ctl.abort());
  let res: Response;
  try {
    res = await fetch("/api/parse-meal", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-client-day": toDayKey() },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
  } catch {
    throw new MealAiError("network", "You appear to be offline.");
  } finally {
    clearTimeout(timer);
  }

  const json = (await res.json().catch(() => null)) as
    | { items?: AiMealItem[]; error?: MealAiErrorCode; message?: string }
    | null;

  if (!res.ok || !json?.items) {
    throw new MealAiError(json?.error ?? "server", json?.message ?? `Request failed (${res.status}).`);
  }
  if (json.items.length === 0) throw new MealAiError("no_food", "No food detected.");
  return json.items;
}

export async function parseMealPhoto(file: File, hint?: string) {
  return requestParse({ image: await compressImage(file), text: hint || undefined });
}

export const parseMealText = (text: string) => requestParse({ text });

/** AI items -> log entries. Values are totals for the whole quantity, so that is the 1x base. */
export function itemsToEntries(items: AiMealItem[], source: EntrySource): NewEntry[] {
  return items.map((i) => ({
    name: i.name,
    qty: i.quantity,
    unit: i.regional_unit,
    protein: i.protein_g,
    calories: i.calories,
    carbs: i.carbs_g,
    fat: i.fat_g,
    confidence: i.confidence,
    base: { qty: i.quantity, protein: i.protein_g, calories: i.calories, carbs: i.carbs_g, fat: i.fat_g },
    portion: 1,
    source,
  }));
}
