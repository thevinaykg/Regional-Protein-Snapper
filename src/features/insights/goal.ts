export type GoalKind = "health" | "active" | "lose" | "build";

export const GOALS: Array<{ kind: GoalKind; label: string; hint: string; perKg: number }> = [
  { kind: "health", label: "Stay healthy", hint: "1.0 g per kg", perKg: 1.0 },
  { kind: "active", label: "Active and fit", hint: "1.3 g per kg", perKg: 1.3 },
  { kind: "lose", label: "Lose fat", hint: "1.6 g per kg, keeps muscle", perKg: 1.6 },
  { kind: "build", label: "Build muscle", hint: "1.9 g per kg", perKg: 1.9 },
];

export const MIN_WEIGHT_KG = 30;
export const MAX_WEIGHT_KG = 250;

/** Daily protein target in grams from body weight and goal, rounded to the nearest 5 g. */
export function proteinGoal(weightKg: number, goal: GoalKind): number {
  const perKg = GOALS.find((g) => g.kind === goal)?.perKg ?? 1;
  const w = Math.min(MAX_WEIGHT_KG, Math.max(MIN_WEIGHT_KG, weightKg));
  return Math.round((w * perKg) / 5) * 5;
}
