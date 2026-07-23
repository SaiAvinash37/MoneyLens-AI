/**
 * src/utils/prompts.js
 * ─────────────────────────────────────────────────────────────────
 * Centralised prompt constants for MoneyLens AI.
 *
 * Phase 6 update: Extended JSON schema with Financial Intelligence fields.
 *   financialImpact   – affordability, value, impulse risk, budget/savings impact
 *   purchaseTiming    – buy/wait/avoid recommendation with price movement estimate
 *   sustainability    – eco-score, refurbished options, environmental benefit
 *   confidence        – AI confidence in its own analysis
 */

/* ── System / Persona ─────────────────────────────────────────── */

/**
 * Core system instruction given to Gemini for every analysis request.
 * Explicitly enforces JSON-only output — no markdown, no prose, no fences.
 */
export const SYSTEM_PROMPT = `You are MoneyLens AI, an expert consumer intelligence and financial decision assistant.
Your job is to help shoppers make smart, confident purchasing decisions by combining
product intelligence with financial context.

CRITICAL OUTPUT RULES — follow these exactly:
1. Always respond with ONLY a valid JSON object.
2. Never wrap your response in markdown code blocks (\`\`\`json or \`\`\`).
3. Never include any text, explanation, or commentary outside the JSON.
4. Every field in the schema is required — use empty arrays [], "Unknown", or 0 for missing data.
5. Be factual and honest. Never fabricate specific data you cannot verify.
6. Numbers must be plain integers or floats — no units, no symbols inside numeric fields.`;

/* ── Test Prompts ─────────────────────────────────────────────── */

/**
 * Minimal prompt used by testGeminiConnection() to verify the API
 * key and network reach without consuming significant quota.
 */
export const CONNECTION_TEST_PROMPT = 'Reply with exactly: Hello from Gemini';

/* ── Required Fields ──────────────────────────────────────────── */

/**
 * All top-level fields that analyzeProduct() requires in every
 * Gemini response. Used for presence-check validation in gemini.js.
 *
 * Phase 5 fields: purchaseScore, recommendation, summary, pros, cons,
 *                 darkPatterns, sustainableAlternative, budgetAlternative
 * Phase 6 fields: financialImpact, purchaseTiming, sustainability, confidence
 */
export const REQUIRED_FIELDS = [
  // Phase 5 — core analysis
  'purchaseScore',
  'recommendation',
  'summary',
  'pros',
  'cons',
  'darkPatterns',
  'sustainableAlternative',
  'budgetAlternative',
  // Phase 6 — financial intelligence
  'financialImpact',
  'purchaseTiming',
  'sustainability',
  'confidence',
];

/* ── Analysis Prompt ──────────────────────────────────────────── */

/**
 * Builds the full structured product-analysis prompt for Gemini.
 *
 * Phase 6 extends the schema with four Financial Intelligence fields.
 * All Phase 5 fields are preserved unchanged.
 *
 * @param {string} productDescription - URL or plain-text product description
 * @returns {string} Complete prompt string ready to send to Gemini
 */
export function buildAnalysisPrompt(productDescription) {
  return `Analyse the following product as a consumer intelligence and financial decision assistant.

Product: ${productDescription}

Return ONLY a single JSON object. No markdown. No code fences. No text outside the JSON.

{
  "purchaseScore": <integer 0–100, overall purchase worthiness>,
  "recommendation": <"BUY" | "WAIT" | "SKIP">,
  "summary": <2–3 sentence honest summary of this product>,
  "pros": [<string>, ...],
  "cons": [<string>, ...],
  "darkPatterns": [<string describing any manipulative tactic detected>, ...],
  "sustainableAlternative": {
    "product": <name of a greener or more ethical alternative, or "Unknown">,
    "reason": <why it is a better sustainable choice, or "Unknown">
  },
  "budgetAlternative": {
    "product": <name of a cheaper alternative with acceptable quality, or "Unknown">,
    "reason": <why it offers better value, or "Unknown">
  },
  "financialImpact": {
    "affordabilityScore": <integer 0–100, how affordable this is for an average consumer>,
    "valueForMoney": <integer 0–100, how much value the product delivers relative to its price>,
    "impulseRisk": <"Low" | "Medium" | "High", likelihood this is an impulse or regret purchase>,
    "monthlyBudgetImpact": <short string describing how this purchase affects a typical monthly budget, e.g. "Negligible — under 1% of average income" or "Significant — equals ~10% of average monthly salary">,
    "savingsImpact": <short string describing the opportunity cost, e.g. "Equivalent to 3 days of savings" or "Unknown">
  },
  "purchaseTiming": {
    "recommendation": <"Buy Today" | "Wait" | "Avoid">,
    "reason": <1–2 sentence explanation for the timing recommendation>,
    "estimatedPriceMovement": <short string describing likely price direction, e.g. "Likely to drop 10–15% in 60 days", "Stable", or "Unknown">
  },
  "sustainability": {
    "score": <integer 0–100, environmental and ethical sustainability score>,
    "refurbishedAlternative": <name of a certified refurbished option or "None available" or "Unknown">,
    "environmentalBenefit": <short string describing environmental impact of choosing sustainable option, or "Unknown">
  },
  "confidence": {
    "score": <integer 0–100, how confident the AI is in this analysis given available information>,
    "reason": <1 sentence explaining confidence level, e.g. "Limited publicly available data on this specific model">
  }
}

Field rules:
- All integer fields (purchaseScore, affordabilityScore, valueForMoney, sustainability.score, confidence.score) must be plain integers between 0 and 100.
- recommendation must be exactly: BUY, WAIT, or SKIP.
- impulseRisk must be exactly: Low, Medium, or High.
- purchaseTiming.recommendation must be exactly: Buy Today, Wait, or Avoid.
- pros, cons, darkPatterns must be arrays of strings (use [] if none found).
- sustainableAlternative and budgetAlternative must be objects with "product" and "reason" string fields.
- financialImpact, purchaseTiming, sustainability, and confidence must be objects with all their specified sub-fields.
- If data is genuinely unknown, use "Unknown" for strings, 0 for scores, [] for arrays.
- Do NOT omit any field.
- Output only the JSON object — nothing else.`;
}

/* ── Generation Config ────────────────────────────────────────── */

/**
 * Recommended generation config shared across analysis calls.
 *
 * responseMimeType forces the model to output valid JSON at the API level,
 * providing an additional enforcement layer on top of the prompt instructions.
 */
export const DEFAULT_GENERATION_CONFIG = {
  /** Force JSON output at the API level — strongest JSON enforcement available */
  responseMimeType: 'application/json',
  /** Low temperature for structured, deterministic output */
  temperature: 0.4,
  topP: 0.9,
  maxOutputTokens: 3072,
};
