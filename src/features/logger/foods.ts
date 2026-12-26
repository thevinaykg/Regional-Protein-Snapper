import type { FoodEntry } from "./types";
import { round1, round2 } from "./portion";

/** Starter regional food table. Values are rough per-serving estimates, not lab data. */
export interface Food {
  key: string;
  name: string;
  aliases: string[];
  /** Display unit for one base serving: "roti", "katori", "g", ... */
  unit: string;
  /** Grams in one base serving, used to convert "150g" style input. */
  grams: number;
  base: { qty: number; protein: number; calories: number };
}

const f = (
  key: string,
  name: string,
  aliases: string[],
  unit: string,
  grams: number,
  protein: number,
  calories: number,
  qty = 1,
): Food => ({ key, name, aliases, unit, grams, base: { qty, protein, calories } });

/** Per 100 g foods use unit "g" with base qty 100. */
const per100 = (key: string, name: string, aliases: string[], protein: number, calories: number) =>
  f(key, name, aliases, "g", 100, protein, calories, 100);

export const FOODS: Food[] = [
  f("roti", "Roti", ["roti", "phulka", "chapati", "chapatti", "fulka"], "roti", 40, 3, 100),
  f("paratha", "Paratha", ["paratha", "parantha"], "paratha", 80, 6, 260),
  f("rice", "Rice", ["rice", "chawal"], "katori", 150, 4, 200),
  f("dal", "Dal", ["dal", "daal"], "katori", 150, 7, 150),
  f("urad", "Urad dal", ["urad dal", "urad daal", "urad"], "katori", 150, 9, 180),
  f("moong", "Moong dal", ["moong dal", "moong daal"], "katori", 150, 8, 140),
  f("chana-dal", "Chana dal", ["chana dal"], "katori", 150, 9, 170),
  f("rajma", "Rajma", ["rajma"], "katori", 150, 8, 160),
  f("chole", "Chole", ["chole", "chana masala"], "katori", 150, 9, 190),
  f("sambar", "Sambar", ["sambar"], "katori", 150, 4, 90),
  per100("paneer", "Paneer", ["paneer"], 18, 265),
  per100("paneer-bhurji", "Paneer bhurji", ["paneer bhurji", "bhurji"], 15, 240),
  f("curd", "Curd", ["curd", "dahi", "yogurt", "yoghurt"], "katori", 100, 4, 65),
  f("chaas", "Chaas", ["chaas", "buttermilk"], "glass", 200, 3, 40),
  f("egg", "Egg", ["egg", "anda", "omelette"], "egg", 50, 6, 75),
  per100("chicken", "Chicken", ["chicken"], 25, 170),
  per100("fish", "Fish", ["fish"], 20, 130),
  f("whey", "Whey protein", ["whey", "protein powder"], "scoop", 30, 24, 120),
  f("milk", "Milk", ["milk", "doodh"], "glass", 200, 6.5, 125),
  f("sprouts", "Sprouts", ["sprouts", "sprout"], "katori", 100, 8, 110),
  per100("soya", "Soya chunks (dry)", ["soya chunks", "soy chunks", "soya", "nutrela"], 52, 345),
  f("idli", "Idli", ["idli"], "idli", 40, 2, 58),
  f("dosa", "Dosa", ["dosa"], "dosa", 100, 3.5, 140),
  per100("tofu", "Tofu", ["tofu"], 8, 76),
  per100("peanuts", "Peanuts", ["peanuts", "peanut", "moongphali"], 26, 567),
  per100("roasted-chana", "Roasted chana", ["roasted chana", "bhuna chana"], 20, 370),
];

/** Entry for `factor` base servings of `food` at 1x portion. */
export function makeEntry(food: Food, factor = 1, source: FoodEntry["source"] = "manual") {
  const qty = round2(food.base.qty * factor);
  const protein = round1(food.base.protein * factor);
  const calories = Math.round(food.base.calories * factor);
  return {
    name: food.name,
    qty,
    unit: food.unit,
    protein,
    calories,
    base: { qty, protein, calories },
    portion: 1,
    source,
  };
}

const byKey = (key: string) => FOODS.find((x) => x.key === key)!;

/** Pre-pinned Usual Meals so the chip row is useful on first launch. */
export const SEED_USUAL_MEALS = [
  {
    id: "seed-phulka-dal",
    name: "2 phulka + dal",
    items: [makeEntry(byKey("roti"), 2), makeEntry(byKey("dal"), 1)],
  },
  {
    id: "seed-bhurji",
    name: "Paneer bhurji 100g",
    items: [makeEntry(byKey("paneer-bhurji"), 1)],
  },
  {
    id: "seed-whey",
    name: "Whey + milk",
    items: [makeEntry(byKey("whey"), 1), makeEntry(byKey("milk"), 1)],
  },
  { id: "seed-curd", name: "Curd bowl", items: [makeEntry(byKey("curd"), 1)] },
  { id: "seed-eggs", name: "2 boiled eggs", items: [makeEntry(byKey("egg"), 2)] },
].map((m) => ({
  ...m,
  items: m.items.map((i) => ({
    name: i.name, qty: i.qty, unit: i.unit, protein: i.protein, calories: i.calories, base: i.base, portion: i.portion,
  })),
}));
