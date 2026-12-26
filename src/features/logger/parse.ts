import { FOODS, makeEntry, type Food } from "./foods";
import type { EntrySource } from "./types";

const WORD_NUMS: Record<string, number> = {
  half: 0.5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  // Hindi, Roman and Devanagari, for voice and typing.
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5, aadha: 0.5, aadhi: 0.5, dedh: 1.5, dhai: 2.5,
  "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पाँच": 5, "पांच": 5, "आधा": 0.5, "आधी": 0.5, "डेढ़": 1.5, "ढाई": 2.5,
};
const UNIT = "katoris?|कटोरी|कटोरा|bowls?|scoops?|glass(?:es)?|cups?|pcs|pieces?|kg|gms|gm|grams?|g";
const SEGMENT = new RegExp(
  `^(\\d+\\s*/\\s*\\d+|\\d+(?:\\.\\d+)?|(?:half|an?|one|two|three|four|five|six|ek|do|teen|char|paanch|aadha|aadhi|dedh|dhai|एक|दो|तीन|चार|पाँच|पांच|आधा|आधी|डेढ़|ढाई)(?=\\s))?\\s*(?:x\\s*)?(?:(${UNIT})\\b)?\\s*(?:of\\s+)?(.*)$`,
  "iu",
);

function toNumber(raw: string | undefined): number {
  if (!raw) return 1;
  const word = WORD_NUMS[raw.toLowerCase()];
  if (word !== undefined) return word;
  if (raw.includes("/")) {
    const [a, b] = raw.split("/").map((x) => parseFloat(x));
    return b ? a / b : 1;
  }
  return parseFloat(raw);
}

const aliasCache = new Map<string, RegExp>();
/** Unicode-aware whole-word match (`\\b` breaks on Devanagari and other scripts), with an optional plural s. */
function aliasRegex(alias: string): RegExp {
  let re = aliasCache.get(alias);
  if (!re) {
    re = new RegExp(`(?<![\\p{L}\\p{N}])${alias}s?(?![\\p{L}\\p{N}])`, "u");
    aliasCache.set(alias, re);
  }
  return re;
}

/** Longest alias wins, so "urad dal" beats "dal" and "paneer bhurji" beats "paneer". */
export function findFood(text: string): Food | undefined {
  const t = text.toLowerCase();
  let best: { food: Food; len: number } | undefined;
  for (const food of FOODS) {
    for (const alias of food.aliases) {
      // Whole words only (optional plural s), so "dalia" never matches "dal".
      if (!best || alias.length > best.len) {
        if (aliasRegex(alias).test(t)) best = { food, len: alias.length };
      }
    }
  }
  return best?.food;
}

export interface ParsedMeal {
  entries: ReturnType<typeof makeEntry>[];
  unmatched: string[];
}

/**
 * Fast on-device parser for quick text like "2 rotis, 1 katori urad dal, curd"
 * or "100g paneer bhurji" or "1 scoop whey with milk".
 */
export function parseMeal(input: string, source: EntrySource = "text"): ParsedMeal {
  const entries: ParsedMeal["entries"] = [];
  const unmatched: string[] = [];

  for (const raw of input.split(/,|\+|;|\band\b|\bwith\b|\baur\b|\bevam\b|\sऔर\s|\sके साथ\s|\n/i)) {
    const seg = raw.trim();
    if (!seg) continue;
    const m = SEGMENT.exec(seg);
    if (!m) { unmatched.push(seg); continue; }
    const [, numRaw, unitRaw, nameRaw] = m;
    const food = findFood(nameRaw);
    if (!food) { unmatched.push(seg); continue; }

    let n = toNumber(numRaw);
    if (!Number.isFinite(n) || n <= 0) n = 1;
    const unit = unitRaw?.toLowerCase();
    let factor = n;
    if (unit && /^(kg|gms?|grams?|g)$/.test(unit)) {
      const grams = unit === "kg" ? n * 1000 : n;
      factor = grams / food.grams;
    }
    entries.push(makeEntry(food, factor, source));
  }
  return { entries, unmatched };
}
