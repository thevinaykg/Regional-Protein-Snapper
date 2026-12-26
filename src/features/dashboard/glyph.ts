const GLYPHS: Array<[RegExp, string]> = [
  [/roti|phulka|chapati|paratha|naan|thepla/i, "🫓"],
  [/rice|biryani|pulao|khichdi/i, "🍚"],
  [/milk|whey|shake|lassi|protein powder/i, "🥛"],
  [/egg|omelette/i, "🥚"],
  [/chicken|tandoori|tikka/i, "🍗"],
  [/fish|prawn|shrimp/i, "🐟"],
  [/paneer|cheese|tofu/i, "🧀"],
  [/egg|omelette/i, "🥚"],
  [/dosa|uttapam|cheela|chilla/i, "🥞"],
  [/idli|sambar|upma|poha/i, "🍲"],
  [/dal|dhal|rajma|chana|chole|sambhar|lentil|sprout/i, "🍛"],
  [/curd|dahi|yogurt|yoghurt|raita|paneer bhurji/i, "🥣"],
  [/banana|apple|fruit|mango|papaya/i, "🍌"],
  [/nut|almond|peanut|makhana/i, "🥜"],
  [/bar|snack|biscuit/i, "🍪"],
];

/** A small food emoji for a logged item, so the timeline scans at a glance. */
export function foodGlyph(name: string): string {
  for (const [re, g] of GLYPHS) if (re.test(name)) return g;
  return "🍽️";
}
