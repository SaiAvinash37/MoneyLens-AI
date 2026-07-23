/**
 * src/services/gemini.js
 * ─────────────────────────────────────────────────────────────────
 * Reusable Gemini AI service for MoneyLens AI.
 *
 * Uses the official @google/genai SDK (v2+) — NOT deprecated SDKs.
 * API key is always read from import.meta.env.VITE_GEMINI_API_KEY.
 *
 * Exported API:
 *   initializeGemini()         – returns a configured GoogleGenAI client
 *   testGeminiConnection()     – sends a health-check prompt; returns text
 *   analyzeProduct(input)      – sends a product-analysis prompt; returns text
 *   isGeminiError(result)      – type guard: true if result has an error code
 *
 * NOTE: analyzeProduct() is NOT connected to any UI component yet.
 *       That wiring happens in Phase 5 – Step 2.
 */

import { GoogleGenAI } from '@google/genai';
import {
  SYSTEM_PROMPT,
  CONNECTION_TEST_PROMPT,
  buildAnalysisPrompt,
  DEFAULT_GENERATION_CONFIG,
  REQUIRED_FIELDS,
} from '../utils/prompts.js';

/* ── Model to use ─────────────────────────────────────────────── */
const GEMINI_MODEL = 'gemini-2.0-flash';

/* ── Client singleton (lazily initialised) ────────────────────── */
let _client = null;

/* ── Private helpers ───────────────────────────────────────── */

/**
 * Strip markdown code fences that Gemini occasionally wraps JSON in,
 * even when responseMimeType: 'application/json' is set.
 *
 * Handles: ```json ... ``` and ``` ... ```
 *
 * @param {string} text - Raw response text from Gemini
 * @returns {string} Text with code fences removed
 */
function stripCodeFences(text) {
  // Remove opening fence: ```json or ```
  let clean = text.trim();
  clean = clean.replace(/^```(?:json)?\s*/i, '');
  // Remove closing fence
  clean = clean.replace(/\s*```\s*$/, '');
  return clean.trim();
}

/**
 * Validates that a parsed Gemini response contains all required fields
 * and that their types match the expected schema.
 *
 * @param {object} obj - Parsed JSON object from Gemini
 * @throws {Error} With a descriptive message if any field is missing or wrong type
 */
function validateAnalysisResponse(obj) {
  // ── 1. Top-level field presence ────────────────────────────────
  const missing = REQUIRED_FIELDS.filter((f) => !(f in obj));
  if (missing.length > 0) {
    throw new Error(
      `[MoneyLens] Gemini response is missing required fields: ${missing.join(', ')}`
    );
  }

  // ── 2. purchaseScore: number 0–100 ─────────────────────────────
  if (typeof obj.purchaseScore !== 'number' ||
      obj.purchaseScore < 0 || obj.purchaseScore > 100) {
    throw new Error(
      `[MoneyLens] purchaseScore must be a number 0–100, got: ${obj.purchaseScore}`
    );
  }

  // ── 3. recommendation: BUY | WAIT | SKIP ──────────────────────
  if (!['BUY', 'WAIT', 'SKIP'].includes(obj.recommendation)) {
    throw new Error(
      `[MoneyLens] recommendation must be BUY, WAIT, or SKIP, got: "${obj.recommendation}"`
    );
  }

  // ── 4. Array fields ────────────────────────────────────────────
  for (const field of ['pros', 'cons', 'darkPatterns']) {
    if (!Array.isArray(obj[field])) {
      throw new Error(
        `[MoneyLens] "${field}" must be an array, got: ${typeof obj[field]}`
      );
    }
  }

  // ── 5. Phase 5 alternative objects ────────────────────────────
  for (const field of ['sustainableAlternative', 'budgetAlternative']) {
    const alt = obj[field];
    if (typeof alt !== 'object' || alt === null ||
        typeof alt.product !== 'string' || typeof alt.reason !== 'string') {
      throw new Error(
        `[MoneyLens] "${field}" must be an object with "product" and "reason" string fields.`
      );
    }
  }

  // ── 6. financialImpact (Phase 6) ──────────────────────────────
  const fi = obj.financialImpact;
  if (typeof fi !== 'object' || fi === null) {
    throw new Error('[MoneyLens] "financialImpact" must be an object.');
  }
  for (const scoreField of ['affordabilityScore', 'valueForMoney']) {
    if (typeof fi[scoreField] !== 'number' || fi[scoreField] < 0 || fi[scoreField] > 100) {
      throw new Error(
        `[MoneyLens] financialImpact.${scoreField} must be a number 0–100, got: ${fi[scoreField]}`
      );
    }
  }
  if (!['Low', 'Medium', 'High'].includes(fi.impulseRisk)) {
    throw new Error(
      `[MoneyLens] financialImpact.impulseRisk must be Low, Medium, or High, got: "${fi.impulseRisk}"`
    );
  }
  for (const strField of ['monthlyBudgetImpact', 'savingsImpact']) {
    if (typeof fi[strField] !== 'string') {
      throw new Error(
        `[MoneyLens] financialImpact.${strField} must be a string, got: ${typeof fi[strField]}`
      );
    }
  }

  // ── 7. purchaseTiming (Phase 6) ───────────────────────────────
  const pt = obj.purchaseTiming;
  if (typeof pt !== 'object' || pt === null) {
    throw new Error('[MoneyLens] "purchaseTiming" must be an object.');
  }
  if (!['Buy Today', 'Wait', 'Avoid'].includes(pt.recommendation)) {
    throw new Error(
      `[MoneyLens] purchaseTiming.recommendation must be "Buy Today", "Wait", or "Avoid", ` +
      `got: "${pt.recommendation}"`
    );
  }
  for (const strField of ['reason', 'estimatedPriceMovement']) {
    if (typeof pt[strField] !== 'string') {
      throw new Error(
        `[MoneyLens] purchaseTiming.${strField} must be a string, got: ${typeof pt[strField]}`
      );
    }
  }

  // ── 8. sustainability (Phase 6) ───────────────────────────────
  const sus = obj.sustainability;
  if (typeof sus !== 'object' || sus === null) {
    throw new Error('[MoneyLens] "sustainability" must be an object.');
  }
  if (typeof sus.score !== 'number' || sus.score < 0 || sus.score > 100) {
    throw new Error(
      `[MoneyLens] sustainability.score must be a number 0–100, got: ${sus.score}`
    );
  }
  for (const strField of ['refurbishedAlternative', 'environmentalBenefit']) {
    if (typeof sus[strField] !== 'string') {
      throw new Error(
        `[MoneyLens] sustainability.${strField} must be a string, got: ${typeof sus[strField]}`
      );
    }
  }

  // ── 9. confidence (Phase 6) ───────────────────────────────────
  const conf = obj.confidence;
  if (typeof conf !== 'object' || conf === null) {
    throw new Error('[MoneyLens] "confidence" must be an object.');
  }
  if (typeof conf.score !== 'number' || conf.score < 0 || conf.score > 100) {
    throw new Error(
      `[MoneyLens] confidence.score must be a number 0–100, got: ${conf.score}`
    );
  }
  if (typeof conf.reason !== 'string') {
    throw new Error(
      `[MoneyLens] confidence.reason must be a string, got: ${typeof conf.reason}`
    );
  }
}


/* ═══════════════════════════════════════════════════════════════
   initializeGemini()
   Returns a configured GoogleGenAI client instance.
   The client is created once and reused on subsequent calls.
═══════════════════════════════════════════════════════════════ */
/**
 * Initialises and returns a GoogleGenAI client.
 *
 * @returns {GoogleGenAI} Configured Gemini client
 * @throws  {Error} If VITE_GEMINI_API_KEY is missing or empty
 */
export function initializeGemini() {
  // Return cached client if already initialised
  if (_client) return _client;

  // Read the API key from Vite environment — never hardcode
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '') {
    throw new Error(
      '[MoneyLens] Gemini API key is missing. ' +
      'Add VITE_GEMINI_API_KEY to your .env file and restart the dev server.'
    );
  }

  _client = new GoogleGenAI({ apiKey: apiKey.trim() });
  return _client;
}

/* ═══════════════════════════════════════════════════════════════
   testGeminiConnection()
   Sends a minimal prompt to verify API key + network reachability.
   Returns the raw text response from Gemini.
═══════════════════════════════════════════════════════════════ */
/**
 * Verifies that the Gemini API key is valid and the service is reachable.
 *
 * @returns {Promise<string>} Response text (expected: "Hello from Gemini")
 * @throws  {Error} On missing key, network failure, or unexpected response
 *
 * @example
 *   const reply = await testGeminiConnection();
 *   console.log(reply); // "Hello from Gemini"
 */
export async function testGeminiConnection() {
  // Initialise client (throws if key is missing)
  const client = initializeGemini();

  try {
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: CONNECTION_TEST_PROMPT,
    });

    // Extract the text response safely
    const text = response?.text;

    if (typeof text !== 'string' || text.trim() === '') {
      throw new Error(
        '[MoneyLens] Gemini returned an empty response during connection test.'
      );
    }

    return text.trim();
  } catch (err) {
    // Re-throw errors we already formatted
    if (err.message?.startsWith('[MoneyLens]')) throw err;

    // Classify common SDK / network errors
    if (err.message?.includes('API_KEY_INVALID') || err.message?.includes('403')) {
      throw new Error('[MoneyLens] Invalid Gemini API key. Check VITE_GEMINI_API_KEY.');
    }
    if (err.message?.includes('fetch') || err.message?.includes('network') || err.name === 'TypeError') {
      throw new Error('[MoneyLens] Network error — could not reach Gemini. Check your connection.');
    }
    if (err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error('[MoneyLens] Gemini rate limit reached. Please wait and try again.');
    }

    // Generic fallback
    throw new Error(`[MoneyLens] Gemini connection test failed: ${err.message}`);
  }
}

/* ═══════════════════════════════════════════════════════════════
   analyzeProduct(productInput)
   Calls Gemini with a structured JSON prompt and returns a validated
   JavaScript object matching the MoneyLens analysis schema.
═══════════════════════════════════════════════════════════════ */
/**
 * Analyses a product using Gemini AI and returns a structured result object.
 *
 * @param {Object} productInput               - Input describing the product
 * @param {string} [productInput.amazonUrl]   - Amazon product page URL
 * @param {string} [productInput.flipkartUrl] - Flipkart product page URL
 * @param {string} [productInput.description] - Plain-text product description
 * @param {string} [productInput.imageBase64] - Base64 image (future-ready, unused now)
 *
 * @returns {Promise<{
 *   purchaseScore:          number,
 *   recommendation:         'BUY'|'WAIT'|'SKIP',
 *   summary:                string,
 *   pros:                   string[],
 *   cons:                   string[],
 *   darkPatterns:           string[],
 *   sustainableAlternative: { product: string, reason: string },
 *   budgetAlternative:      { product: string, reason: string },
 *   financialImpact: {
 *     affordabilityScore:   number,
 *     valueForMoney:        number,
 *     impulseRisk:          'Low'|'Medium'|'High',
 *     monthlyBudgetImpact:  string,
 *     savingsImpact:        string,
 *   },
 *   purchaseTiming: {
 *     recommendation:       'Buy Today'|'Wait'|'Avoid',
 *     reason:               string,
 *     estimatedPriceMovement: string,
 *   },
 *   sustainability: {
 *     score:                number,
 *     refurbishedAlternative: string,
 *     environmentalBenefit: string,
 *   },
 *   confidence: {
 *     score:                number,
 *     reason:               string,
 *   },
 * }>} Validated JS object ready for use in React components
 *
 * @throws {Error} On empty input, network failure, API error, or invalid response
 *
 * @example
 *   const result = await analyzeProduct({ amazonUrl: 'https://amazon.in/...' });
 *   console.log(result.purchaseScore);   // 82
 *   console.log(result.recommendation);  // 'BUY'
 */
export async function analyzeProduct(productInput = {}) {
  /* 1 ─ Validate input ──────────────────────────────────── */
  const { amazonUrl, flipkartUrl, description, imageBase64 } = productInput;

  const resolvedInput =
    amazonUrl?.trim() ||
    flipkartUrl?.trim() ||
    description?.trim();

  if (!resolvedInput) {
    throw new Error(
      '[MoneyLens] analyzeProduct() requires at least one of: ' +
      'amazonUrl, flipkartUrl, or description.'
    );
  }

  /* 2 ─ Initialise client ───────────────────────────────── */
  const client = initializeGemini();

  /* 3 ─ Build the structured JSON prompt ─────────────────── */
  const userPrompt = buildAnalysisPrompt(resolvedInput);

  /* 4 ─ Assemble contents array ─────────────────────────── */
  const parts = [{ text: userPrompt }];

  // Future-ready: attach inline image data when provided
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: 'image/png', // caller should pass the correct MIME type
        data: imageBase64,
      },
    });
  }

  /* 5 ─ Call Gemini ───────────────────────────────────────── */
  try {
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        // DEFAULT_GENERATION_CONFIG includes responseMimeType: 'application/json'
        // which instructs the API to enforce valid JSON output at the model level
        ...DEFAULT_GENERATION_CONFIG,
      },
    });

    /* 6 ─ Extract raw text ──────────────────────────────────── */
    const rawText = response?.text;

    if (typeof rawText !== 'string' || rawText.trim() === '') {
      throw new Error(
        '[MoneyLens] Gemini returned an empty response. ' +
        'The content may have been filtered or blocked.'
      );
    }

    /* 7 ─ Strip any accidental markdown code fences ─────────── */
    const cleanText = stripCodeFences(rawText);

    /* 8 ─ Parse JSON safely ──────────────────────────────────── */
    let parsed;
    try {
      parsed = JSON.parse(cleanText);
    } catch {
      throw new Error(
        '[MoneyLens] Gemini returned invalid JSON. ' +
        `Raw response (first 200 chars): ${cleanText.slice(0, 200)}`
      );
    }

    /* 9 ─ Validate schema ─────────────────────────────────────── */
    validateAnalysisResponse(parsed);

    // Return the validated, ready-to-use JavaScript object
    return parsed;

  } catch (err) {
    // Re-throw errors we already formatted
    if (err.message?.startsWith('[MoneyLens]')) throw err;

    // Classify common SDK / network failures
    if (err.message?.includes('API_KEY_INVALID') || err.message?.includes('403')) {
      throw new Error('[MoneyLens] Invalid Gemini API key. Check VITE_GEMINI_API_KEY.');
    }
    if (err.message?.includes('fetch') || err.name === 'TypeError') {
      throw new Error('[MoneyLens] Network error — could not reach Gemini.');
    }
    if (err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error('[MoneyLens] Rate limit reached. Please wait and try again.');
    }
    if (err.message?.includes('SAFETY') || err.message?.includes('blocked')) {
      throw new Error('[MoneyLens] Gemini blocked the request due to safety filters.');
    }

    throw new Error(`[MoneyLens] Product analysis failed: ${err.message}`);
  }
}

/* ═══════════════════════════════════════════════════════════════
   isGeminiError(result)
   Simple guard that distinguishes a structured error object from
   a successful text response. Used by callers to branch cleanly.
═══════════════════════════════════════════════════════════════ */
/**
 * Returns true if the given value is a structured Gemini error object.
 * A Gemini error object has a `code` string field (e.g. 'MISSING_API_KEY').
 *
 * @param {*} result - Any value returned by a Gemini service function
 * @returns {boolean}
 *
 * @example
 *   const result = await analyzeProduct({ amazonUrl: '...' });
 *   if (isGeminiError(result)) {
 *     console.error(result.code, result.message);
 *   }
 */
export function isGeminiError(result) {
  return (
    result !== null &&
    typeof result === 'object' &&
    typeof result.code === 'string'
  );
}
