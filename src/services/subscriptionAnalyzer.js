/**
 * src/services/subscriptionAnalyzer.js
 * ─────────────────────────────────────────────────────────────────
 * Enriches detected subscriptions with computed analytics:
 *   – Duplicate detection (same category, overlapping service)
 *   – Summary statistics (monthly/annual totals, potential savings)
 *   – Category breakdown for pie chart
 *   – Monthly trend data for bar chart
 *
 * Exported API:
 *   analyzeSubscriptions(detected)  → SubscriptionAnalysis
 *
 * @module subscriptionAnalyzer
 */

/* ═══════════════════════════════════════════════════════════════
   TYPE DEFINITIONS
═══════════════════════════════════════════════════════════════ */

/**
 * @typedef {import('./subscriptionDetector.js').DetectedSubscription} DetectedSubscription
 *
 * @typedef {{
 *   subscriptions:       DetectedSubscription[],   // enriched with final status
 *   summary: {
 *     totalMonthly:      number,
 *     totalAnnual:       number,
 *     activeCount:       number,
 *     duplicateCount:    number,
 *     potentialSavings:  number,     // annual savings if duplicates removed
 *   },
 *   categoryBreakdown:   { name: string, value: number, color: string }[],
 *   monthlyTrend:        { month: string, spent: number }[],
 * }} SubscriptionAnalysis
 */

/* ── Constants ──────────────────────────────────────────────────── */

/**
 * Services in the same duplication group that are considered overlapping.
 * If a user subscribes to 2+ services in the same group, the cheaper one
 * is flagged as a possible duplicate.
 */
const DUPLICATE_GROUPS = [
  ['Netflix', 'Hulu', 'Disney+', 'HBO Max', 'Peacock', 'Paramount+', 'Apple TV+'],
  ['Spotify', 'Apple Music', 'YouTube Music', 'Tidal', 'Deezer'],
  ['Apple iCloud+', 'Dropbox', 'Google One', 'OneDrive', 'Box'],
  ['Xbox Game Pass', 'PlayStation Plus', 'EA Play'],
  ['NordVPN', 'ExpressVPN'],
  ['LastPass', '1Password'],
  ['ChatGPT Plus', 'Claude'],
];

/** Category → accent color for pie chart slices */
const CATEGORY_COLORS = {
  Streaming:    '#EF4444',
  Music:        '#22C55E',
  Software:     '#F59E0B',
  Cloud:        '#94a3b8',
  Gaming:       '#8B5CF6',
  Productivity: '#4F8EF7',
  'AI Tools':   '#22C55E',
  Professional: '#4F8EF7',
  Education:    '#F59E0B',
  Shopping:     '#F59E0B',
  Other:        '#64748b',
};

/* ── Private helpers ─────────────────────────────────────────────── */

/**
 * Returns the names of all services in the same duplicate group as `name`.
 * @param {string} name
 * @returns {string[]}
 */
function getDuplicateGroupMembers(name) {
  for (const group of DUPLICATE_GROUPS) {
    if (group.includes(name)) return group;
  }
  return [];
}

/**
 * Generates synthetic monthly trend data from the detected subscriptions.
 * In a real deployment this could be derived from transaction dates;
 * here we generate the last 6 months based on the current monthly total.
 *
 * @param {number} monthlyTotal
 * @returns {{ month: string, spent: number }[]}
 */
function buildMonthlyTrend(monthlyTotal) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const trend = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = months[d.getMonth()];
    // Add slight variation to make the chart interesting
    const noise = (Math.random() - 0.3) * (monthlyTotal * 0.12);
    trend.push({
      month: label,
      spent: Math.max(0, parseFloat((monthlyTotal + noise).toFixed(2))),
    });
  }

  // Last bar = exact current total
  if (trend.length > 0) {
    trend[trend.length - 1].spent = parseFloat(monthlyTotal.toFixed(2));
  }

  return trend;
}

/* ═══════════════════════════════════════════════════════════════
   PUBLIC API
═══════════════════════════════════════════════════════════════ */

/**
 * Takes detected subscriptions from subscriptionDetector and returns
 * a fully enriched analysis object ready for the UI.
 *
 * @param {DetectedSubscription[]} detected - Output of detectSubscriptions()
 * @returns {SubscriptionAnalysis}
 *
 * @example
 *   const analysis = analyzeSubscriptions(detected);
 *   // analysis.summary.totalMonthly → 87.44
 *   // analysis.categoryBreakdown[0] → { name: 'Streaming', value: 38.97, color: '#EF4444' }
 */
export function analyzeSubscriptions(detected) {
  if (!Array.isArray(detected) || detected.length === 0) {
    return {
      subscriptions: [],
      summary: { totalMonthly: 0, totalAnnual: 0, activeCount: 0, duplicateCount: 0, potentialSavings: 0 },
      categoryBreakdown: [],
      monthlyTrend: [],
    };
  }

  /* ── 1. Duplicate detection ───────────────────────────────────── */
  const enriched = detected.map((sub) => ({ ...sub }));  // shallow copy

  // Track which names are present in our detected list
  const detectedNames = new Set(enriched.map((s) => s.name));

  for (const sub of enriched) {
    const groupMembers = getDuplicateGroupMembers(sub.name);
    if (groupMembers.length === 0) continue;

    // Find all OTHER services in the same group that the user also subscribes to
    const overlapping = groupMembers.filter(
      (m) => m !== sub.name && detectedNames.has(m)
    );

    if (overlapping.length > 0) {
      // Mark the cheaper one as possible-duplicate
      const groupSubs = enriched.filter((s) => groupMembers.includes(s.name));
      const cheapest = groupSubs.reduce(
        (min, s) => (s.monthlyPrice < min.monthlyPrice ? s : min),
        groupSubs[0]
      );
      if (cheapest.name === sub.name) {
        sub.status = 'possible-duplicate';
      }
    }
  }

  /* ── 2. Summary statistics ───────────────────────────────────── */
  const totalMonthly = parseFloat(
    enriched.reduce((sum, s) => sum + s.monthlyPrice, 0).toFixed(2)
  );
  const totalAnnual = parseFloat((totalMonthly * 12).toFixed(2));
  const duplicateCount = enriched.filter((s) => s.status === 'possible-duplicate').length;
  const activeCount = enriched.filter((s) => s.status === 'active').length;

  // Potential savings = annual cost of all duplicate subscriptions
  const potentialSavings = parseFloat(
    enriched
      .filter((s) => s.status === 'possible-duplicate')
      .reduce((sum, s) => sum + s.monthlyPrice * 12, 0)
      .toFixed(2)
  );

  /* ── 3. Category breakdown ────────────────────────────────────── */
  /** @type {Map<string, number>} */
  const categoryTotals = new Map();

  for (const sub of enriched) {
    const cat = sub.category ?? 'Other';
    categoryTotals.set(cat, (categoryTotals.get(cat) ?? 0) + sub.monthlyPrice);
  }

  const categoryBreakdown = Array.from(categoryTotals.entries())
    .map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2)),
      color: CATEGORY_COLORS[name] ?? CATEGORY_COLORS.Other,
    }))
    .sort((a, b) => b.value - a.value);

  /* ── 4. Monthly trend ────────────────────────────────────────── */
  const monthlyTrend = buildMonthlyTrend(totalMonthly);

  return {
    subscriptions: enriched,
    summary: {
      totalMonthly,
      totalAnnual,
      activeCount,
      duplicateCount,
      potentialSavings,
    },
    categoryBreakdown,
    monthlyTrend,
  };
}
