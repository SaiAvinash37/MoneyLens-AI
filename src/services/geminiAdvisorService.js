/**
 * src/services/geminiAdvisorService.js
 * ─────────────────────────────────────────────────────────────────
 * Sends the user's financial profile to Gemini and returns
 * structured, personalized financial advice.
 *
 * Only the numeric summary is sent — never raw personal data beyond
 * what is strictly required for the advice.
 *
 * Exported API:
 *   getFinancialAdvice(financialProfile) → Promise<FinancialAdvice>
 *
 * @module geminiAdvisorService
 */

import { initializeGemini } from './gemini.js';

const GEMINI_MODEL = 'gemini-2.0-flash';

/* ── System prompt ───────────────────────────────────────────────── */
const ADVISOR_SYSTEM_PROMPT = `
You are a certified personal financial advisor. You give honest, practical,
empathetic advice based on the user's financial data.

Rules:
- Always respond with valid JSON only — no markdown, no explanations outside JSON.
- Be specific, not generic. Reference the actual numbers provided.
- Never judge or shame. Be encouraging but realistic.
- If the purchase is risky, say so clearly but constructively.
`.trim();

/* ── Prompt builder ──────────────────────────────────────────────── */

/**
 * @typedef {{
 *   monthlyIncome:    number,
 *   monthlyExpenses:  number,
 *   currentSavings:   number,
 *   monthlySavings:   number,
 *   targetGoal:       number|null,
 *   productPrice:     number,
 *   disposableIncome: number,
 *   savingsRate:      number,
 *   emergencyFundMonths: number,
 *   monthsToSave:     number,
 *   safePurchaseScore: number,
 *   budgetHealthScore: number,
 *   budgetHealthLabel: string,
 * }} FinancialProfile
 */

/**
 * @param {FinancialProfile} profile
 * @returns {string}
 */
function buildAdvisorPrompt(profile) {
  const {
    monthlyIncome, monthlyExpenses, currentSavings, monthlySavings,
    targetGoal, productPrice, disposableIncome, savingsRate,
    emergencyFundMonths, monthsToSave, safePurchaseScore,
    budgetHealthLabel,
  } = profile;

  return `
Analyze this user's financial situation and advise on a planned purchase.

Financial Profile:
- Monthly income: $${monthlyIncome.toFixed(2)}
- Monthly expenses: $${monthlyExpenses.toFixed(2)}
- Monthly savings: $${monthlySavings.toFixed(2)}
- Current savings / emergency fund: $${currentSavings.toFixed(2)}
- Emergency fund coverage: ${emergencyFundMonths} months
- Disposable income after expenses: $${disposableIncome.toFixed(2)}
- Savings rate: ${savingsRate}%
- Budget health: ${budgetHealthLabel}
- Safe Purchase Score (0–100): ${safePurchaseScore}
${targetGoal ? `- Savings goal: $${targetGoal.toFixed(2)}` : ''}

Planned Purchase:
- Product price: $${productPrice.toFixed(2)}
- Months needed to save for it: ${monthsToSave === Infinity ? 'Not feasible' : monthsToSave}

Return ONLY this JSON object:
{
  "canAfford": <true | false>,
  "recommendation": <"Buy Now" | "Save First" | "Reconsider">,
  "financialHealthSummary": "<2-3 sentence honest summary of their financial health>",
  "savingsPlan": "<specific, actionable saving plan to reach this purchase if not immediate>",
  "personalizedAdvice": "<2-3 sentences of warm, specific, personalized advice for this person>",
  "keyRisk": "<the single biggest financial risk right now, 1 sentence>",
  "positiveNote": "<1 genuine positive aspect of their finances, 1 sentence>"
}
`.trim();
}

/* ── Response validation ─────────────────────────────────────────── */

/**
 * @typedef {{
 *   canAfford:              boolean,
 *   recommendation:         'Buy Now' | 'Save First' | 'Reconsider',
 *   financialHealthSummary: string,
 *   savingsPlan:            string,
 *   personalizedAdvice:     string,
 *   keyRisk:                string,
 *   positiveNote:           string,
 * }} FinancialAdvice
 */

/**
 * Validates and normalises the Gemini response.
 * @param {unknown} parsed
 * @returns {FinancialAdvice}
 */
function validateAdvice(parsed) {
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Response is not an object.');
  }

  const validRecs = ['Buy Now', 'Save First', 'Reconsider'];
  return {
    canAfford: Boolean(parsed.canAfford),
    recommendation: validRecs.includes(parsed.recommendation)
      ? parsed.recommendation
      : 'Save First',
    financialHealthSummary: String(parsed.financialHealthSummary ?? 'Unable to generate summary.'),
    savingsPlan:            String(parsed.savingsPlan ?? 'Build savings before this purchase.'),
    personalizedAdvice:     String(parsed.personalizedAdvice ?? 'Focus on building your emergency fund first.'),
    keyRisk:                String(parsed.keyRisk ?? 'Low emergency fund buffer.'),
    positiveNote:           String(parsed.positiveNote ?? 'You are tracking your finances — that is a great first step.'),
  };
}

/* ═══════════════════════════════════════════════════════════════
   PUBLIC API
═══════════════════════════════════════════════════════════════ */

/**
 * Sends the user's financial profile to Gemini and returns
 * structured, personalized financial advice.
 *
 * @param {FinancialProfile} financialProfile - Computed financial metrics
 * @returns {Promise<FinancialAdvice>}
 *
 * @throws {Error} On API failure (callers should catch and handle)
 *
 * @example
 *   const advice = await getFinancialAdvice(profile);
 *   // { canAfford: false, recommendation: 'Save First', ... }
 */
export async function getFinancialAdvice(financialProfile) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey?.trim()) {
    throw new Error('[MoneyLens] Gemini API key missing.');
  }

  const client = initializeGemini();
  const prompt  = buildAdvisorPrompt(financialProfile);

  try {
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: ADVISOR_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        temperature: 0.35,
        maxOutputTokens: 1024,
      },
    });

    const rawText = response?.text ?? '';
    if (!rawText.trim()) throw new Error('Empty Gemini response.');

    const clean = rawText.trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/, '')
      .trim();

    let parsed;
    try { parsed = JSON.parse(clean); }
    catch { throw new Error(`Invalid JSON from Gemini: ${clean.slice(0, 200)}`); }

    return validateAdvice(parsed);

  } catch (err) {
    if (err.message?.includes('API_KEY_INVALID') || err.message?.includes('403')) {
      throw new Error('[MoneyLens] Invalid Gemini API key.');
    }
    if (err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error('[MoneyLens] Rate limit reached. Please try again shortly.');
    }
    throw new Error(`[MoneyLens] Financial advisor request failed: ${err.message}`);
  }
}
