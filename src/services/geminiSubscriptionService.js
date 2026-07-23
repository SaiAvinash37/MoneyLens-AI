/**
 * src/services/geminiSubscriptionService.js
 * ─────────────────────────────────────────────────────────────────
 * Sends the detected subscription list to Gemini AI and receives
 * structured savings suggestions.
 *
 * Only the transaction/subscription list is sent — the raw PDF text
 * is never forwarded to Gemini.
 *
 * Exported API:
 *   getAISavingsSuggestions(subscriptions)  → Promise<AISuggestions>
 *
 * @module geminiSubscriptionService
 */

import { initializeGemini } from './gemini.js';

/* ── Model ───────────────────────────────────────────────────────── */
const GEMINI_MODEL = 'gemini-2.0-flash';

/* ── System prompt ───────────────────────────────────────────────── */
const SUBSCRIPTION_SYSTEM_PROMPT = `
You are a personal finance expert specialising in subscription cost optimisation.
You will receive a JSON array of detected subscription services with their costs.
Your job is to:
1. Identify unnecessary or overpriced subscriptions
2. Suggest cheaper alternatives where applicable
3. Flag subscriptions that are possible duplicates or rarely used
4. Calculate realistic yearly savings

Always respond with valid JSON only — no markdown, no explanations outside the JSON.
`.trim();

/* ── JSON schema prompt builder ─────────────────────────────────── */

/**
 * @param {Array<{ name: string, monthlyPrice: number, category: string, status: string }>} subscriptions
 * @returns {string}
 */
function buildSubscriptionPrompt(subscriptions) {
  const subsList = subscriptions.map((s) => ({
    name: s.name,
    monthlyPrice: s.monthlyPrice,
    annualCost: s.monthlyPrice * 12,
    category: s.category,
    status: s.status,
  }));

  return `
Analyze these subscriptions and return ONLY a JSON object with this exact structure:

{
  "suggestions": [
    {
      "name": "service name",
      "reason": "why this is a concern (1-2 sentences)",
      "alternative": "cheaper or free alternative, or 'Consider cancelling'",
      "monthlySaving": 9.99
    }
  ],
  "topThreeToReview": ["service1", "service2", "service3"],
  "estimatedYearlySavings": 250.00,
  "savingsSummary": "One sentence summary of the savings opportunity."
}

Rules:
- Include only subscriptions worth reviewing (duplicates, alternatives exist, or high cost for low value)
- topThreeToReview must contain exactly 3 service names (or fewer if less than 3 subscriptions detected)
- estimatedYearlySavings is the realistic total if all suggestions are followed
- monthlySaving values must be positive numbers

Subscriptions to analyse:
${JSON.stringify(subsList, null, 2)}
`.trim();
}

/* ── Response validation ─────────────────────────────────────────── */

/**
 * @typedef {{
 *   suggestions: Array<{
 *     name: string,
 *     reason: string,
 *     alternative: string,
 *     monthlySaving: number,
 *   }>,
 *   topThreeToReview: string[],
 *   estimatedYearlySavings: number,
 *   savingsSummary: string,
 * }} AISuggestions
 */

/**
 * Validates and normalises the Gemini response.
 * @param {unknown} parsed
 * @returns {AISuggestions}
 */
function validateSuggestionsResponse(parsed) {
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Response is not an object.');
  }

  const suggestions = Array.isArray(parsed.suggestions)
    ? parsed.suggestions.map((s) => ({
        name: String(s.name ?? ''),
        reason: String(s.reason ?? ''),
        alternative: String(s.alternative ?? ''),
        monthlySaving: Math.abs(Number(s.monthlySaving) || 0),
      }))
    : [];

  const topThreeToReview = Array.isArray(parsed.topThreeToReview)
    ? parsed.topThreeToReview.slice(0, 3).map(String)
    : [];

  const estimatedYearlySavings = Math.abs(Number(parsed.estimatedYearlySavings) || 0);
  const savingsSummary = String(parsed.savingsSummary ?? 'Review your subscriptions to save money.');

  return { suggestions, topThreeToReview, estimatedYearlySavings, savingsSummary };
}

/* ═══════════════════════════════════════════════════════════════
   PUBLIC API
═══════════════════════════════════════════════════════════════ */

/**
 * Sends the detected subscription list to Gemini and returns
 * structured savings suggestions.
 *
 * Falls back gracefully if no API key is configured or if the
 * request fails — callers should always handle the fallback case.
 *
 * @param {Array<{ name: string, monthlyPrice: number, category: string, status: string }>} subscriptions
 * @returns {Promise<AISuggestions>}
 *
 * @throws {Error} If Gemini is unreachable and no fallback is desired
 *
 * @example
 *   const suggestions = await getAISavingsSuggestions(analysis.subscriptions);
 *   // { suggestions: [...], topThreeToReview: [...], estimatedYearlySavings: 250 }
 */
export async function getAISavingsSuggestions(subscriptions) {
  if (!Array.isArray(subscriptions) || subscriptions.length === 0) {
    return {
      suggestions: [],
      topThreeToReview: [],
      estimatedYearlySavings: 0,
      savingsSummary: 'No subscriptions to analyse.',
    };
  }

  /* 1 — Check API key availability */
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    throw new Error(
      '[MoneyLens] Gemini API key is missing. ' +
      'Add VITE_GEMINI_API_KEY to your .env file.'
    );
  }

  /* 2 — Get Gemini client */
  const client = initializeGemini();

  /* 3 — Build prompt */
  const userPrompt = buildSubscriptionPrompt(subscriptions);

  /* 4 — Call Gemini */
  try {
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction: SUBSCRIPTION_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        temperature: 0.3,  // Low temperature for consistent structured output
        maxOutputTokens: 1024,
      },
    });

    const rawText = response?.text;

    if (typeof rawText !== 'string' || rawText.trim() === '') {
      throw new Error('Gemini returned an empty response.');
    }

    /* 5 — Strip code fences if present */
    let cleanText = rawText.trim();
    cleanText = cleanText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();

    /* 6 — Parse JSON */
    let parsed;
    try {
      parsed = JSON.parse(cleanText);
    } catch {
      throw new Error(`Invalid JSON from Gemini: ${cleanText.slice(0, 200)}`);
    }

    /* 7 — Validate and return */
    return validateSuggestionsResponse(parsed);

  } catch (err) {
    // Re-label errors for callers
    if (err.message?.includes('API_KEY_INVALID') || err.message?.includes('403')) {
      throw new Error('[MoneyLens] Invalid Gemini API key.');
    }
    if (err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error('[MoneyLens] Gemini rate limit reached. Please try again shortly.');
    }
    throw new Error(`[MoneyLens] Subscription analysis failed: ${err.message}`);
  }
}
