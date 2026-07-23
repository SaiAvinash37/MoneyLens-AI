/**
 * src/utils/regretCalculator.js
 * ─────────────────────────────────────────────────────────────────
 * Money Regret Meter — pure client-side calculation.
 *
 * Uses existing AI response fields (financialImpact, purchaseTiming,
 * sustainability) to produce a 0–100 regret score.
 *
 * IMPORTANT: This file contains ALL business logic.
 *            React components must only display the returned data —
 *            they must never contain calculation logic.
 *
 * Exported API:
 *   calculateRegret(financialData) → { regretScore, regretLevel, regretReason, factors }
 *
 * @module regretCalculator
 */

/* ── Constants ──────────────────────────────────────────────────── */

/** Starting neutral point before applying factor adjustments. */
const BASE_SCORE = 50;

/** Valid impulse risk values from Gemini schema. */
const IMPULSE_RISK_VALUES = ['Low', 'Medium', 'High'];

/** Valid purchase timing values from Gemini schema. */
const TIMING_VALUES = ['Buy Today', 'Wait', 'Avoid'];

/* ── Level map (inclusive ranges, matched top-down) ─────────────── */
const REGRET_LEVELS = [
  { max: 20,  level: 'Very Low', color: '#22C55E', variant: 'green'  },
  { max: 40,  level: 'Low',      color: '#4F8EF7', variant: 'blue'   },
  { max: 70,  level: 'Moderate', color: '#F59E0B', variant: 'orange' },
  { max: 100, level: 'High',     color: '#EF4444', variant: 'red'    },
];

/* ── Private helpers ─────────────────────────────────────────────── */

/**
 * Safely read a numeric value, returning null when unavailable.
 * @param {*} val
 * @returns {number|null}
 */
function safeNumber(val) {
  const n = Number(val);
  return (isFinite(n) && !isNaN(n)) ? n : null;
}

/**
 * Clamp a number between min and max (inclusive).
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Resolve the regret level metadata from a clamped score.
 * @param {number} score - Clamped 0–100 value
 * @returns {{ level: string, color: string, variant: string }}
 */
function resolveLevel(score) {
  return REGRET_LEVELS.find((l) => score <= l.max) ?? REGRET_LEVELS[REGRET_LEVELS.length - 1];
}

/**
 * Build a human-readable reason sentence from the collected factor notes.
 * @param {string[]} positiveFactors - Factors that INCREASE regret risk
 * @param {string[]} negativeFactors - Factors that DECREASE regret risk
 * @returns {string}
 */
function buildReason(positiveFactors, negativeFactors) {
  const parts = [];

  if (positiveFactors.length > 0) {
    const list = positiveFactors.join(' and ');
    parts.push(
      `${positiveFactors.length > 1 ? list : positiveFactors[0]} increase${positiveFactors.length === 1 ? 's' : ''} the chance of regretting this purchase.`
    );
  }

  if (negativeFactors.length > 0) {
    const list = negativeFactors.join(' and ');
    parts.push(
      `${negativeFactors.length > 1 ? list : negativeFactors[0]} work${negativeFactors.length === 1 ? 's' : ''} in your favour.`
    );
  }

  if (parts.length === 0) {
    return 'Insufficient data to generate a detailed reason.';
  }

  return parts.join(' ');
}

/* ── Public API ──────────────────────────────────────────────────── */

/**
 * Calculate the Money Regret score from existing AI analysis data.
 *
 * Accepts the normalised financial data already resolved in DashboardPage:
 *   { financialImpact, purchaseTiming, aiSustainability }
 *
 * All fields are optional — the function degrades gracefully and returns
 * a result with regretLevel = 'Unknown' when no usable data is present.
 *
 * @param {{
 *   financialImpact?:  { impulseRisk?: string, affordabilityScore?: number, valueForMoney?: number },
 *   purchaseTiming?:   { recommendation?: string },
 *   aiSustainability?: { score?: number },
 * }} financialData - Pre-parsed data from analyzeProduct()
 *
 * @returns {{
 *   regretScore:   number,        // 0–100, clamped
 *   regretLevel:   string,        // 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Unknown'
 *   regretReason:  string,        // Human-readable explanation
 *   regretColor:   string,        // Hex colour for the level
 *   regretVariant: string,        // Badge variant ('green'|'blue'|'orange'|'red'|'gray')
 *   factors: {                    // Breakdown for debugging / detailed display
 *     impulseRiskDelta:      number,
 *     affordabilityDelta:    number,
 *     valueForMoneyDelta:    number,
 *     purchaseTimingDelta:   number,
 *     sustainabilityDelta:   number,
 *     hasData:               boolean,
 *   },
 * }}
 */
export function calculateRegret(financialData = {}) {
  const { financialImpact = {}, purchaseTiming = {}, aiSustainability = {} } = financialData;

  /* Track whether we have any usable data at all */
  let hasData = false;

  /* Accumulate score deltas and human-readable factor notes */
  let delta = 0;
  const positiveFactors = []; // increase regret
  const negativeFactors = []; // reduce regret

  /* Breakdown record (returned for transparency) */
  const factors = {
    impulseRiskDelta:    0,
    affordabilityDelta:  0,
    valueForMoneyDelta:  0,
    purchaseTimingDelta: 0,
    sustainabilityDelta: 0,
    hasData:             false,
  };

  /* ── 1. Impulse Risk ─────────────────────────────────────────── */
  const impulseRisk = financialImpact.impulseRisk;
  if (IMPULSE_RISK_VALUES.includes(impulseRisk)) {
    hasData = true;
    let d = 0;
    if (impulseRisk === 'High') {
      d = +20;
      positiveFactors.push('High impulse risk');
    } else if (impulseRisk === 'Medium') {
      d = +10;
      positiveFactors.push('Moderate impulse risk');
    }
    // Low → no change
    delta += d;
    factors.impulseRiskDelta = d;
  }

  /* ── 2. Affordability Score ──────────────────────────────────── */
  const affordability = safeNumber(financialImpact.affordabilityScore);
  if (affordability !== null) {
    hasData = true;
    let d = 0;
    if (affordability >= 80) {
      d = -20;
      negativeFactors.push('strong affordability');
    } else if (affordability >= 60) {
      d = -10;
      negativeFactors.push('reasonable affordability');
    } else if (affordability >= 40) {
      d = +5;
      positiveFactors.push('moderate affordability concerns');
    } else {
      d = +15;
      positiveFactors.push('low affordability');
    }
    delta += d;
    factors.affordabilityDelta = d;
  }

  /* ── 3. Value For Money ──────────────────────────────────────── */
  const valueForMoney = safeNumber(financialImpact.valueForMoney);
  if (valueForMoney !== null) {
    hasData = true;
    let d = 0;
    if (valueForMoney >= 90) {
      d = -15;
      negativeFactors.push('excellent value for money');
    } else if (valueForMoney >= 75) {
      d = -10;
      negativeFactors.push('good value for money');
    } else if (valueForMoney >= 60) {
      d = 0;
      // neutral — no note
    } else {
      d = +15;
      positiveFactors.push('poor value for money');
    }
    delta += d;
    factors.valueForMoneyDelta = d;
  }

  /* ── 4. Purchase Timing ──────────────────────────────────────── */
  const timingRec = purchaseTiming.recommendation;
  if (TIMING_VALUES.includes(timingRec)) {
    hasData = true;
    let d = 0;
    if (timingRec === 'Buy Today') {
      d = -10;
      negativeFactors.push('good purchase timing');
    } else if (timingRec === 'Wait') {
      d = +10;
      positiveFactors.push('AI recommends waiting');
    } else if (timingRec === 'Avoid') {
      d = +20;
      positiveFactors.push('AI recommends avoiding this purchase');
    }
    delta += d;
    factors.purchaseTimingDelta = d;
  }

  /* ── 5. Sustainability Score ─────────────────────────────────── */
  const sustainScore = safeNumber(aiSustainability.score);
  if (sustainScore !== null) {
    hasData = true;
    let d = 0;
    if (sustainScore >= 80) {
      d = -5;
      negativeFactors.push('high sustainability score');
    } else if (sustainScore < 50) {
      d = +5;
      positiveFactors.push('low sustainability score');
    }
    // 50–79 → no change
    delta += d;
    factors.sustainabilityDelta = d;
  }

  /* ── Assemble result ─────────────────────────────────────────── */
  factors.hasData = hasData;

  if (!hasData) {
    return {
      regretScore:   0,
      regretLevel:   'Unknown',
      regretReason:  'Financial data is unavailable. Regret score could not be calculated.',
      regretColor:   '#94a3b8',
      regretVariant: 'gray',
      factors,
    };
  }

  const rawScore = BASE_SCORE + delta;
  const regretScore = clamp(Math.round(rawScore), 0, 100);

  const { level, color, variant } = resolveLevel(regretScore);
  const regretReason = buildReason(positiveFactors, negativeFactors);

  return {
    regretScore,
    regretLevel:   level,
    regretReason,
    regretColor:   color,
    regretVariant: variant,
    factors,
  };
}
