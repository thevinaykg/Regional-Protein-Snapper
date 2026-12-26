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
  // Regional dishes, by state/cuisine. Rough per-serving estimates.
  f("poha", "Poha", ["poha", "pohe", "पोहा"], "katori", 150, 4, 190), // Maharashtra / MP
  f("upma", "Upma", ["upma", "uppittu", "उपमा"], "katori", 150, 5, 210), // South
  f("khichdi", "Khichdi", ["khichdi", "khichri", "खिचड़ी"], "katori", 200, 8, 230),
  f("besan-chilla", "Besan chilla", ["besan chilla", "besan cheela", "chilla", "cheela", "बेसन चीला"], "chilla", 70, 6, 130),
  f("moong-chilla", "Moong dal chilla", ["moong chilla", "moong dal chilla", "pesarattu"], "chilla", 80, 7, 120), // Andhra
  f("uttapam", "Uttapam", ["uttapam", "uthappam"], "uttapam", 120, 5, 190), // Tamil Nadu / Karnataka
  f("appam", "Appam", ["appam", "aappam"], "appam", 60, 2, 120), // Kerala
  f("puttu-kadala", "Puttu with kadala curry", ["puttu", "kadala curry", "puttu kadala"], "plate", 250, 11, 330), // Kerala
  f("idiyappam", "Idiyappam", ["idiyappam", "string hopper", "noolputtu"], "piece", 40, 1.5, 70),
  f("sundal", "Sundal", ["sundal", "chana sundal"], "katori", 100, 9, 150), // Tamil Nadu
  f("rasam", "Rasam", ["rasam", "saaru"], "katori", 150, 1.5, 40),
  f("avial", "Avial", ["avial", "aviyal"], "katori", 150, 3, 150),
  f("thepla", "Thepla", ["thepla", "methi thepla", "थेपला"], "thepla", 50, 3.5, 120), // Gujarat
  f("dhokla", "Dhokla", ["dhokla", "khaman", "ढोकला"], "piece", 40, 3, 75), // Gujarat
  f("khandvi", "Khandvi", ["khandvi"], "piece", 20, 1.5, 40),
  f("kadhi", "Kadhi", ["kadhi", "kadi", "कढ़ी"], "katori", 150, 4, 130),
  f("misal", "Misal", ["misal", "misal pav", "usal", "मिसल"], "plate", 250, 14, 350), // Maharashtra
  f("sattu", "Sattu drink", ["sattu", "sattu sharbat", "सत्तू"], "glass", 250, 8, 140), // Bihar / UP
  f("litti", "Litti chokha", ["litti", "litti chokha", "लिट्टी"], "litti", 100, 7, 240), // Bihar
  f("egg-bhurji", "Egg bhurji", ["egg bhurji", "anda bhurji", "अंडा भुर्जी"], "egg", 60, 6.5, 110),
  f("egg-curry", "Egg curry", ["egg curry", "anda curry", "अंडा करी"], "egg", 100, 8, 170),
  f("omelette", "Omelette", ["omelette", "omelet", "ऑमलेट"], "egg", 60, 6.5, 100),
  f("chicken-curry", "Chicken curry", ["chicken curry", "murgh curry", "kozhi curry"], "katori", 150, 20, 250),
  f("tandoori-chicken", "Tandoori chicken", ["tandoori chicken", "chicken tikka", "tikka"], "piece", 100, 24, 190),
  f("biryani", "Chicken biryani", ["biryani", "chicken biryani", "बिरयानी"], "plate", 300, 22, 480),
  f("fish-curry", "Fish curry", ["fish curry", "machher jhol", "meen curry", "meen kuzhambu", "macher jhol"], "katori", 150, 18, 200), // Bengal / Kerala
  f("prawn-curry", "Prawn curry", ["prawn curry", "prawns", "prawn", "shrimp", "chingri"], "katori", 150, 20, 190),
  per100("mutton", "Mutton", ["mutton", "lamb", "gosht", "मटन"], 25, 230),
  f("palak-paneer", "Palak paneer", ["palak paneer", "saag paneer", "पालक पनीर"], "katori", 150, 11, 250), // Punjab
  f("sarson-saag", "Sarson da saag", ["sarson da saag", "sarson saag", "saag"], "katori", 150, 5, 140), // Punjab
  f("matar-paneer", "Matar paneer", ["matar paneer", "mutter paneer", "मटर पनीर"], "katori", 150, 10, 240),
  f("kadai-paneer", "Paneer curry", ["kadai paneer", "paneer butter masala", "paneer curry", "shahi paneer", "paneer masala"], "katori", 150, 11, 290),
  f("paneer-tikka", "Paneer tikka", ["paneer tikka"], "piece", 25, 4.5, 70),
  f("rajma-chawal", "Rajma chawal", ["rajma chawal", "राजमा चावल"], "plate", 350, 15, 420),
  f("chole-bhature", "Chole bhature", ["chole bhature", "छोले भटूरे"], "plate", 300, 15, 620),
  f("dal-makhani", "Dal makhani", ["dal makhani", "दाल मखनी"], "katori", 150, 8, 220),
  f("tadka-dal", "Tadka dal", ["tadka dal", "dal tadka", "dal fry", "तड़का दाल"], "katori", 150, 7, 160),
  f("masoor", "Masoor dal", ["masoor dal", "masoor", "मसूर दाल"], "katori", 150, 9, 150),
  f("toor", "Toor dal", ["toor dal", "arhar dal", "tuvar dal", "तूर दाल", "अरहर दाल"], "katori", 150, 8, 150),
  f("lobia", "Lobia", ["lobia", "black eyed peas", "chawli", "raungi"], "katori", 150, 8, 150),
  f("pongal", "Ven pongal", ["pongal", "ven pongal"], "katori", 200, 7, 250),
  f("curd-rice", "Curd rice", ["curd rice", "thayir sadam", "daddojanam"], "katori", 200, 6, 230),
  f("lassi", "Lassi", ["lassi", "लस्सी"], "glass", 250, 8, 190),
  f("raita", "Raita", ["raita", "रायता"], "katori", 100, 3.5, 65),
  f("oats", "Oats (cooked)", ["oats", "oatmeal", "ओट्स", "daliya", "dalia"], "katori", 200, 6, 170),
  f("makhana", "Makhana", ["makhana", "fox nuts", "phool makhana", "मखाना"], "g", 30, 4, 100, 30),
  f("almonds", "Almonds", ["almonds", "almond", "badam", "बादाम"], "g", 30, 6.5, 175, 30),
  f("protein-bar", "Protein bar", ["protein bar"], "bar", 60, 20, 220),
  f("tofu-bhurji", "Tofu bhurji", ["tofu bhurji"], "katori", 120, 11, 160),
  f("soya-chunks-curry", "Soya chunk curry", ["soya curry", "soya chunk curry", "meal maker curry"], "katori", 150, 15, 220),
  f("tur-roti", "Missi roti", ["missi roti", "besan roti", "makki di roti", "makki roti", "bajra roti", "jowar roti", "bhakri", "ragi roti"], "roti", 50, 4, 120),
  f("naan", "Naan", ["naan", "kulcha", "नान"], "naan", 90, 8, 260),
  f("chapati-ghee", "Ghee roti", ["ghee roti", "ghee phulka"], "roti", 45, 3.2, 140),
];

/** Hindi (Devanagari) and regional names for the starter foods, so voice and typing work in either script. */
const EXTRA_ALIASES: Record<string, string[]> = {
  roti: ["रोटी", "फुल्का", "चपाती", "chapathi"],
  paratha: ["पराठा", "parota", "porotta"],
  rice: ["चावल", "bhaat", "sadam", "annam", "choru"],
  dal: ["दाल", "dhal", "pappu", "paruppu", "varan"],
  urad: ["उड़द दाल", "ulundu"],
  moong: ["मूंग दाल", "pasi paruppu"],
  rajma: ["राजमा"],
  chole: ["छोले", "chickpea curry"],
  sambar: ["सांभर", "sambhar"],
  paneer: ["पनीर", "cottage cheese"],
  "paneer-bhurji": ["पनीर भुर्जी"],
  curd: ["दही", "thayir", "perugu", "mosaru"],
  chaas: ["छाछ", "mattha", "moru", "majjiga"],
  egg: ["अंडा", "अंडे", "mutta", "guddu"],
  chicken: ["चिकन", "murgh", "kozhi"],
  fish: ["मछली", "machhli", "maach", "meen", "macher"],
  whey: ["व्हे प्रोटीन", "protein shake"],
  milk: ["दूध", "paal", "paalu"],
  sprouts: ["अंकुरित", "ankurit", "moong sprouts"],
  soya: ["सोया चंक्स"],
  idli: ["इडली"],
  dosa: ["डोसा", "dose", "dosai"],
  tofu: ["टोफू"],
  peanuts: ["मूंगफली", "shengdana", "verkadalai"],
};
for (const food of FOODS) food.aliases.push(...(EXTRA_ALIASES[food.key] ?? []));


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
