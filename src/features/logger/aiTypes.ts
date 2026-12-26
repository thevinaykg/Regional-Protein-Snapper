/** Shared by the /api/parse-meal route and the client. No server-only imports here. */

export interface AiMealItem {
  name: string;
  /** Natural regional unit: roti, katori, piece, scoop, glass, g, ... */
  regional_unit: string;
  quantity: number;
  /** Totals for the whole `quantity`, not per unit. */
  protein_g: number;
  calories: number;
  carbs_g: number;
  fat_g: number;
  /** 0..1 */
  confidence: number;
}

export interface ParseMealRequest {
  text?: string;
  image?: { media_type: "image/jpeg" | "image/png" | "image/webp"; data: string };
}

export interface ParseMealResponse {
  items: AiMealItem[];
}

/** Free tier: AI parses per local day. On-device text parsing and Usual Meals are unlimited. */
export const AI_DAILY_LIMIT = 3;

export type MealAiErrorCode =
  | "daily_limit"
  | "not_configured"
  | "rate_limited"
  | "network"
  | "bad_request"
  | "too_large"
  | "refused"
  | "bad_response"
  | "server";

export const MEAL_ITEMS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      description: "One entry per distinct food or drink. Empty if no food is present.",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "name",
          "regional_unit",
          "quantity",
          "protein_g",
          "calories",
          "carbs_g",
          "fat_g",
          "confidence",
        ],
        properties: {
          name: { type: "string", description: "Simple English food name, e.g. 'Urad dal'." },
          regional_unit: {
            type: "string",
            description:
              "Singular natural unit: roti, phulka, paratha, katori, idli, dosa, piece, scoop, glass, cup, g.",
          },
          quantity: { type: "number", description: "How many of regional_unit (0.5 steps are fine)." },
          protein_g: { type: "number", description: "Total grams of protein for the whole quantity." },
          calories: { type: "number", description: "Total kcal for the whole quantity." },
          carbs_g: { type: "number", description: "Total grams of carbohydrate for the whole quantity." },
          fat_g: { type: "number", description: "Total grams of fat for the whole quantity." },
          confidence: { type: "number", description: "0 to 1. Lower when portion or dish is a guess." },
        },
      },
    },
  },
} as const;
