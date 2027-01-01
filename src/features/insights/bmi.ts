export const MIN_HEIGHT_CM = 100;
export const MAX_HEIGHT_CM = 230;

export type BmiCategory = "under" | "healthy" | "over" | "obese";

/** WHO adult cut-offs. */
export const BMI_CATEGORIES: Array<{ kind: BmiCategory; label: string; below: number }> = [
  { kind: "under", label: "Underweight", below: 18.5 },
  { kind: "healthy", label: "Healthy", below: 25 },
  { kind: "over", label: "Overweight", below: 30 },
  { kind: "obese", label: "Obese", below: Infinity },
];

/** BMI to one decimal, or null when the inputs are missing or out of range. */
export function bmi(weightKg: number, heightCm: number): number | null {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm)) return null;
  if (heightCm < MIN_HEIGHT_CM || heightCm > MAX_HEIGHT_CM || weightKg < 30 || weightKg > 250) return null;
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiCategory(value: number) {
  return BMI_CATEGORIES.find((c) => value < c.below) ?? BMI_CATEGORIES[3];
}

/** Weight range (kg) that keeps BMI in the healthy band for a height. */
export function healthyRange(heightCm: number): [number, number] {
  const m = heightCm / 100;
  return [Math.ceil(18.5 * m * m), Math.floor(24.9 * m * m)];
}
