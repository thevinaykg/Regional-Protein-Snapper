import { round1 } from "./portion";

export interface PackagedFood {
  name: string;
  brand?: string;
  /** Label basis for the numbers below: one serving when the pack lists it, otherwise 100 g. */
  basis: { qty: number; unit: string; label: string };
  protein: number;
  calories: number;
  carbs?: number;
  fat?: number;
}

interface OffNutriments {
  [k: string]: number | string | undefined;
}

const num = (v: number | string | undefined): number | undefined => {
  const n = typeof v === "string" ? parseFloat(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : undefined;
};

/** Look a barcode up in Open Food Facts (free, open data, decent Indian coverage). */
export async function lookupBarcode(code: string, signal?: AbortSignal): Promise<PackagedFood | null> {
  const clean = code.replace(/\D/g, "");
  if (clean.length < 8 || clean.length > 14) return null;
  const url =
    `https://world.openfoodfacts.org/api/v2/product/${clean}.json` +
    "?fields=product_name,brands,serving_size,serving_quantity,nutriments";
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    status?: number;
    product?: { product_name?: string; brands?: string; serving_size?: string; serving_quantity?: number | string; nutriments?: OffNutriments };
  };
  const p = data.product;
  if (data.status !== 1 || !p?.product_name) return null;
  const n = p.nutriments ?? {};
  const servingG = num(p.serving_quantity);

  const pick = (key: string) => {
    const serving = num(n[`${key}_serving`]);
    const per100 = num(n[`${key}_100g`]);
    if (servingG && serving !== undefined) return { v: serving, perServing: true };
    if (servingG && per100 !== undefined) return { v: (per100 * servingG) / 100, perServing: true };
    return per100 === undefined ? undefined : { v: per100, perServing: false };
  };
  const protein = pick("proteins");
  if (!protein) return null; // no protein data on the label: useless for this app
  const kcal = pick("energy-kcal") ?? (num(n["energy_100g"]) !== undefined ? { v: (num(n["energy_100g"]) as number) / 4.184, perServing: false } : undefined);
  const carbs = pick("carbohydrates");
  const fat = pick("fat");
  const perServing = protein.perServing && !!servingG;
  const scale = (x?: { v: number; perServing: boolean }) => (x ? round1(perServing === x.perServing ? x.v : perServing ? (x.v * (servingG as number)) / 100 : x.v) : undefined);
  return {
    name: p.product_name.trim().slice(0, 60),
    brand: p.brands?.split(",")[0]?.trim() || undefined,
    basis: perServing
      ? { qty: 1, unit: "serving", label: `1 serving (${p.serving_size ?? `${servingG} g`})` }
      : { qty: 100, unit: "g", label: "100 g" },
    protein: scale(protein) ?? 0,
    calories: Math.round(scale(kcal) ?? 0),
    carbs: scale(carbs),
    fat: scale(fat),
  };
}

interface DetectorLike {
  detect(source: CanvasImageSource): Promise<Array<{ rawValue: string }>>;
}
type DetectorCtor = new (opts?: { formats?: string[] }) => DetectorLike;

/** Native BarcodeDetector (Chrome/Android, recent Safari). Null when the browser has none. */
export function createDetector(): DetectorLike | null {
  const Ctor = (globalThis as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
  if (!Ctor) return null;
  try {
    return new Ctor({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
  } catch {
    return new Ctor();
  }
}
