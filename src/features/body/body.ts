export const MIN_HEIGHT_CM = 100;
export const MAX_HEIGHT_CM = 230;
export const MIN_AGE = 10;
export const MAX_AGE = 100;

export type Sex = "male" | "female";
export type BmiCategory = "under" | "healthy" | "over" | "obese";
export type Segment = "la" | "ra" | "trunk" | "ll" | "rl";
export const SEGMENTS: Array<{ key: Segment; label: string }> = [
  { key: "la", label: "Left arm" },
  { key: "ra", label: "Right arm" },
  { key: "trunk", label: "Trunk" },
  { key: "ll", label: "Left leg" },
  { key: "rl", label: "Right leg" },
];
export type SegmentValues = Partial<Record<Segment, number>>;

/** Values read off a body-composition scan (gym scale or scanner). Anything missing stays empty. */
export interface Scan {
  bodyFatPct?: number;
  smmKg?: number;
  visceral?: number;
  bmr?: number;
  tbwL?: number;
  icwL?: number;
  ecwL?: number;
  boneKg?: number;
  proteinKg?: number;
  mineralKg?: number;
  metabolicAge?: number;
  lean?: SegmentValues;
  fat?: SegmentValues;
}

export interface BodyInput {
  weightKg?: number;
  heightCm?: number;
  age?: number;
  sex?: Sex;
  scan?: Scan;
}

/** WHO adult cut-offs. */
export const BMI_CATEGORIES: Array<{ kind: BmiCategory; label: string; below: number }> = [
  { kind: "under", label: "Underweight", below: 18.5 },
  { kind: "healthy", label: "Healthy", below: 25 },
  { kind: "over", label: "Overweight", below: 30 },
  { kind: "obese", label: "Obese", below: Infinity },
];

const r1 = (n: number) => Math.round(n * 10) / 10;
const ok = (n: number | undefined, lo: number, hi: number): n is number => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;

/** BMI to one decimal, or null when the inputs are missing or out of range. */
export function bmi(weightKg?: number, heightCm?: number): number | null {
  if (!ok(weightKg, 30, 250) || !ok(heightCm, MIN_HEIGHT_CM, MAX_HEIGHT_CM)) return null;
  const m = heightCm / 100;
  return r1(weightKg / (m * m));
}

export function bmiCategory(value: number) {
  return BMI_CATEGORIES.find((c) => value < c.below) ?? BMI_CATEGORIES[3];
}

/** Weight range (kg) that keeps BMI in the healthy band for a height. */
export function healthyRange(heightCm: number): [number, number] {
  const m = heightCm / 100;
  return [Math.ceil(18.5 * m * m), Math.floor(24.9 * m * m)];
}

export type Source = "scan" | "est";
export interface Metric {
  value: number;
  source: Source;
}

export interface BodyMetrics {
  bmi: number | null;
  bodyFatPct: Metric | null;
  fatMassKg: Metric | null;
  leanMassKg: Metric | null;
  smmKg: Metric | null;
  visceral: Metric | null;
  bmr: Metric | null;
  metabolicAge: Metric | null;
  tbwL: Metric | null;
  icwL: Metric | null;
  ecwL: Metric | null;
  boneKg: Metric | null;
  proteinKg: Metric | null;
  mineralKg: Metric | null;
}

const m = (value: number | undefined | null, source: Source): Metric | null =>
  typeof value === "number" && Number.isFinite(value) ? { value, source } : null;

/**
 * Every metric the app can show. A value from a scan always wins. Otherwise a metric is estimated
 * only where a standard formula supports it from height, weight, age and sex; the rest stay empty
 * instead of being guessed.
 *
 * - Body fat: Deurenberg (BMI, age, sex).
 * - BMR: Mifflin-St Jeor.
 * - Total body water: Watson.
 * - Protein mass: lean mass minus water minus minerals (minerals taken as bone / 0.8).
 */
export function computeBody(input: BodyInput): BodyMetrics {
  const { weightKg: w, heightCm: h, age, sex, scan = {} } = input;
  const validW = ok(w, 30, 250) ? w : undefined;
  const validH = ok(h, MIN_HEIGHT_CM, MAX_HEIGHT_CM) ? h : undefined;
  const validAge = ok(age, MIN_AGE, MAX_AGE) ? age : undefined;
  const b = bmi(validW, validH);
  const male = sex === "male";

  let bf: Metric | null = ok(scan.bodyFatPct, 2, 70) ? m(scan.bodyFatPct, "scan") : null;
  if (!bf && b !== null && validAge !== undefined && sex) {
    const est = 1.2 * b + 0.23 * validAge - 10.8 * (male ? 1 : 0) - 5.4;
    bf = m(r1(Math.min(60, Math.max(3, est))), "est");
  }
  const fat = validW !== undefined && bf ? m(r1((validW * bf.value) / 100), bf.source) : null;
  const lean = validW !== undefined && fat ? m(r1(validW - fat.value), fat.source) : null;

  let bmr: Metric | null = ok(scan.bmr, 500, 4000) ? m(Math.round(scan.bmr), "scan") : null;
  if (!bmr && validW !== undefined && validH !== undefined && validAge !== undefined && sex) {
    bmr = m(Math.round(10 * validW + 6.25 * validH - 5 * validAge + (male ? 5 : -161)), "est");
  }

  let tbw: Metric | null = ok(scan.tbwL, 10, 90) ? m(scan.tbwL, "scan") : null;
  if (!tbw && validW !== undefined && validH !== undefined && validAge !== undefined && sex) {
    const est = male
      ? 2.447 - 0.09156 * validAge + 0.1074 * validH + 0.3362 * validW
      : -2.097 + 0.1069 * validH + 0.2466 * validW;
    tbw = m(r1(est), "est");
  }

  const bone = ok(scan.boneKg, 0.5, 8) ? m(scan.boneKg, "scan") : null;
  const mineral = ok(scan.mineralKg, 0.5, 12) ? m(scan.mineralKg, "scan") : bone ? m(r1(bone.value / 0.8), "est") : null;
  let protein: Metric | null = ok(scan.proteinKg, 2, 40) ? m(scan.proteinKg, "scan") : null;
  if (!protein && lean && tbw && mineral) {
    const est = lean.value - tbw.value - mineral.value;
    if (est > 0) protein = m(r1(est), "est");
  }

  // Metabolic age: the age whose standard BMR matches the scan's BMR. Needs the scan's own BMR.
  let metaAge: Metric | null = ok(scan.metabolicAge, 5, 99) ? m(Math.round(scan.metabolicAge), "scan") : null;
  if (!metaAge && ok(scan.bmr, 500, 4000) && validW !== undefined && validH !== undefined && sex) {
    const a = (10 * validW + 6.25 * validH + (male ? 5 : -161) - scan.bmr) / 5;
    metaAge = m(Math.round(Math.min(90, Math.max(12, a))), "est");
  }

  return {
    bmi: b,
    bodyFatPct: bf,
    fatMassKg: fat,
    leanMassKg: lean,
    smmKg: ok(scan.smmKg, 5, 80) ? m(scan.smmKg, "scan") : null,
    visceral: ok(scan.visceral, 1, 30) ? m(scan.visceral, "scan") : null,
    bmr,
    metabolicAge: metaAge,
    tbwL: tbw,
    icwL: ok(scan.icwL, 5, 60) ? m(scan.icwL, "scan") : null,
    ecwL: ok(scan.ecwL, 3, 40) ? m(scan.ecwL, "scan") : null,
    boneKg: bone,
    proteinKg: protein,
    mineralKg: mineral,
  };
}
