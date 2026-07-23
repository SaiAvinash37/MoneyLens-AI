/**
 * src/services/subscriptionDetector.js
 * ─────────────────────────────────────────────────────────────────
 * Parses raw PDF text extracted from a bank statement and identifies
 * recurring subscription payments.
 *
 * Architecture:
 *   1. Parse raw text into a list of Transaction objects
 *   2. Pattern-match each transaction against the SERVICE_REGISTRY
 *   3. Group matched transactions by service → DetectedSubscription[]
 *
 * Exported API:
 *   detectSubscriptions(rawText)  → DetectedSubscription[]
 *   parseTransactions(rawText)    → Transaction[]  (exposed for testing)
 *
 * @module subscriptionDetector
 */

/* ═══════════════════════════════════════════════════════════════
   TYPE DEFINITIONS (JSDoc — no TypeScript dependency)
═══════════════════════════════════════════════════════════════ */

/**
 * @typedef {{ date: string, description: string, amount: number }} Transaction
 */

/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   category: string,
 *   icon: string,
 *   color: string,
 *   monthlyPrice: number,
 *   billingFrequency: 'Monthly' | 'Annual' | 'Unknown',
 *   annualCost: number,
 *   status: 'active' | 'possible-duplicate' | 'unknown',
 *   lastSeen: string,
 *   transactions: Transaction[],
 * }} DetectedSubscription
 */

/* ═══════════════════════════════════════════════════════════════
   SERVICE REGISTRY
   Each entry defines a known subscription service.
   `patterns` are tested against the transaction description (case-insensitive).
═══════════════════════════════════════════════════════════════ */

/** @type {Array<{ name: string, patterns: RegExp[], category: string, icon: string, color: string }>} */
const SERVICE_REGISTRY = [
  // ── Streaming ──────────────────────────────────────────────────
  { name: 'Netflix',          patterns: [/netflix/i],                   category: 'Streaming',    icon: '🎬', color: '#EF4444' },
  { name: 'Disney+',          patterns: [/disney[\s+]?plus|hotstar/i],  category: 'Streaming',    icon: '⭐', color: '#4F8EF7' },
  { name: 'Hulu',             patterns: [/hulu/i],                      category: 'Streaming',    icon: '📺', color: '#22C55E' },
  { name: 'HBO Max',          patterns: [/hbo\s?max|max\.com/i],        category: 'Streaming',    icon: '📺', color: '#8B5CF6' },
  { name: 'Amazon Prime',     patterns: [/amazon\s?prime|amzn\s?prime/i], category: 'Shopping', icon: '📦', color: '#F59E0B' },
  { name: 'Apple TV+',        patterns: [/apple\s?tv/i],                category: 'Streaming',    icon: '🍎', color: '#94a3b8' },
  { name: 'Peacock',          patterns: [/peacock/i],                   category: 'Streaming',    icon: '🦚', color: '#4F8EF7' },
  { name: 'Paramount+',       patterns: [/paramount/i],                 category: 'Streaming',    icon: '⛰️', color: '#4F8EF7' },

  // ── Music ──────────────────────────────────────────────────────
  { name: 'Spotify',          patterns: [/spotify/i],                   category: 'Music',        icon: '🎵', color: '#22C55E' },
  { name: 'Apple Music',      patterns: [/apple\s?music/i],             category: 'Music',        icon: '🎶', color: '#EF4444' },
  { name: 'YouTube Music',    patterns: [/youtube\s?music/i],           category: 'Music',        icon: '🎵', color: '#EF4444' },
  { name: 'Tidal',            patterns: [/tidal/i],                     category: 'Music',        icon: '🌊', color: '#4F8EF7' },
  { name: 'Deezer',           patterns: [/deezer/i],                    category: 'Music',        icon: '🎵', color: '#F59E0B' },

  // ── Productivity ───────────────────────────────────────────────
  { name: 'YouTube Premium',  patterns: [/youtube\s?premium/i],         category: 'Productivity', icon: '▶️', color: '#EF4444' },
  { name: 'Google One',       patterns: [/google\s?one/i],              category: 'Cloud',        icon: '☁️', color: '#4F8EF7' },
  { name: 'Microsoft 365',    patterns: [/microsoft\s?365|office\s?365|msft/i], category: 'Productivity', icon: '📄', color: '#4F8EF7' },
  { name: 'Notion',           patterns: [/notion/i],                    category: 'Productivity', icon: '📝', color: '#94a3b8' },
  { name: 'Evernote',         patterns: [/evernote/i],                  category: 'Productivity', icon: '📓', color: '#22C55E' },
  { name: 'Todoist',          patterns: [/todoist/i],                   category: 'Productivity', icon: '✅', color: '#EF4444' },
  { name: 'Trello',           patterns: [/trello/i],                    category: 'Productivity', icon: '📋', color: '#4F8EF7' },

  // ── AI Tools ──────────────────────────────────────────────────
  { name: 'ChatGPT Plus',     patterns: [/chatgpt|openai/i],            category: 'AI Tools',     icon: '🤖', color: '#22C55E' },
  { name: 'GitHub Copilot',   patterns: [/github\s?copilot|gh\s?copilot/i], category: 'AI Tools', icon: '🤖', color: '#94a3b8' },
  { name: 'Midjourney',       patterns: [/midjourney/i],                category: 'AI Tools',     icon: '🎨', color: '#8B5CF6' },
  { name: 'Claude',           patterns: [/anthropic|claude\.ai/i],      category: 'AI Tools',     icon: '🤖', color: '#F59E0B' },

  // ── Software / Creative ────────────────────────────────────────
  { name: 'Adobe Creative Cloud', patterns: [/adobe/i],                 category: 'Software',     icon: '🎨', color: '#EF4444' },
  { name: 'Canva',            patterns: [/canva/i],                     category: 'Software',     icon: '🖼️', color: '#8B5CF6' },
  { name: 'Figma',            patterns: [/figma/i],                     category: 'Software',     icon: '✏️', color: '#F59E0B' },
  { name: 'Sketch',           patterns: [/sketch\.com/i],               category: 'Software',     icon: '✏️', color: '#F59E0B' },

  // ── Cloud Storage ─────────────────────────────────────────────
  { name: 'Dropbox',          patterns: [/dropbox/i],                   category: 'Cloud',        icon: '📁', color: '#4F8EF7' },
  { name: 'Apple iCloud+',    patterns: [/icloud/i],                    category: 'Cloud',        icon: '☁️', color: '#94a3b8' },
  { name: 'OneDrive',         patterns: [/onedrive/i],                  category: 'Cloud',        icon: '☁️', color: '#4F8EF7' },
  { name: 'Box',              patterns: [/\bbox\b/i],                   category: 'Cloud',        icon: '📦', color: '#4F8EF7' },

  // ── Gaming ────────────────────────────────────────────────────
  { name: 'Xbox Game Pass',   patterns: [/xbox|game\s?pass/i],          category: 'Gaming',       icon: '🎮', color: '#22C55E' },
  { name: 'PlayStation Plus', patterns: [/playstation|ps\s?plus|psn/i], category: 'Gaming',       icon: '🎮', color: '#4F8EF7' },
  { name: 'Steam',            patterns: [/steam/i],                     category: 'Gaming',       icon: '🎮', color: '#94a3b8' },
  { name: 'EA Play',          patterns: [/ea\s?play|origin/i],          category: 'Gaming',       icon: '🎮', color: '#EF4444' },
  { name: 'Nintendo Switch Online', patterns: [/nintendo/i],            category: 'Gaming',       icon: '🎮', color: '#EF4444' },

  // ── Professional / Other ──────────────────────────────────────
  { name: 'LinkedIn Premium', patterns: [/linkedin/i],                  category: 'Professional', icon: '💼', color: '#4F8EF7' },
  { name: 'Grammarly',        patterns: [/grammarly/i],                 category: 'Productivity', icon: '📝', color: '#22C55E' },
  { name: 'Zoom',             patterns: [/zoom/i],                      category: 'Productivity', icon: '📹', color: '#4F8EF7' },
  { name: 'Slack',            patterns: [/slack/i],                     category: 'Productivity', icon: '💬', color: '#8B5CF6' },
  { name: 'LastPass',         patterns: [/lastpass/i],                  category: 'Software',     icon: '🔑', color: '#EF4444' },
  { name: '1Password',        patterns: [/1password/i],                 category: 'Software',     icon: '🔑', color: '#4F8EF7' },
  { name: 'NordVPN',          patterns: [/nordvpn|nord\s?vpn/i],        category: 'Software',     icon: '🔒', color: '#4F8EF7' },
  { name: 'ExpressVPN',       patterns: [/expressvpn/i],                category: 'Software',     icon: '🔒', color: '#EF4444' },
  { name: 'Duolingo',         patterns: [/duolingo/i],                  category: 'Education',    icon: '🦉', color: '#22C55E' },
  { name: 'Coursera',         patterns: [/coursera/i],                  category: 'Education',    icon: '🎓', color: '#4F8EF7' },
  { name: 'Udemy',            patterns: [/udemy/i],                     category: 'Education',    icon: '🎓', color: '#8B5CF6' },
];

/* ═══════════════════════════════════════════════════════════════
   TRANSACTION PARSING
═══════════════════════════════════════════════════════════════ */

/**
 * Common date patterns found in bank statement PDFs.
 * These cover most international formats:
 *   DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD, "Jan 01 2024", "01 Jan 2024"
 */
const DATE_PATTERNS = [
  /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/,
  /\b(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})\b/,
  /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})\b/i,
  /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2}),?\s+(\d{4})\b/i,
];

/**
 * Amount patterns: negative or positive numbers that look like prices.
 * Handles: -13.99, (13.99), $13.99, ₹1,299.00, 13.99 Dr
 */
const AMOUNT_PATTERN = /(?:[-−]?\s*[$₹€£¥]?\s*[\d,]+\.\d{2}|\([\d,]+\.\d{2}\))/g;

/**
 * Attempt to parse a date string from a line of text.
 * Returns the raw matched string or null.
 * @param {string} line
 * @returns {string|null}
 */
function extractDate(line) {
  for (const pattern of DATE_PATTERNS) {
    const match = line.match(pattern);
    if (match) return match[0];
  }
  return null;
}

/**
 * Parse all amount-like numbers from a line.
 * Returns the absolute value of the first debit-like amount found.
 * @param {string} line
 * @returns {number|null}
 */
function extractAmount(line) {
  const matches = [...line.matchAll(AMOUNT_PATTERN)];
  if (matches.length === 0) return null;

  // Prefer the last amount (often the debit column in multi-column statements)
  const raw = matches[matches.length - 1][0];
  // Strip symbols, commas, parentheses
  const cleaned = raw.replace(/[$₹€£¥,() −]/g, '').replace('−', '-').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : Math.abs(num);
}

/**
 * Parses raw PDF text into an array of transaction objects.
 * Handles multi-column bank statement layouts by processing line-by-line.
 *
 * @param {string} rawText - Full text extracted from a PDF
 * @returns {Transaction[]}
 */
export function parseTransactions(rawText) {
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
  const transactions = [];

  for (const line of lines) {
    // Skip header/footer lines
    if (line.length < 8) continue;
    if (/^(date|description|debit|credit|balance|opening|closing|statement)/i.test(line)) continue;

    const date = extractDate(line);
    const amount = extractAmount(line);

    if (date && amount && amount > 0) {
      // Description is the part of the line between date and amount
      const description = line
        .replace(date, '')
        .replace(AMOUNT_PATTERN, '')
        .replace(/\s+/g, ' ')
        .trim();

      if (description.length > 1) {
        transactions.push({ date, description, amount });
      }
    }
  }

  return transactions;
}

/* ═══════════════════════════════════════════════════════════════
   SUBSCRIPTION MATCHING
═══════════════════════════════════════════════════════════════ */

/**
 * Given a transaction description, returns the matching service entry
 * from the registry, or null if not found.
 *
 * @param {string} description
 * @returns {typeof SERVICE_REGISTRY[0] | null}
 */
function matchService(description) {
  for (const service of SERVICE_REGISTRY) {
    for (const pattern of service.patterns) {
      if (pattern.test(description)) return service;
    }
  }
  return null;
}

/**
 * Groups an array of transactions that match the same service.
 * Uses median amount as the monthly price to smooth out annual vs monthly billing.
 *
 * @param {Transaction[]} txns - All transactions matching one service
 * @returns {{ monthlyPrice: number, billingFrequency: 'Monthly' | 'Annual' | 'Unknown' }}
 */
function inferBilling(txns) {
  if (txns.length === 0) return { monthlyPrice: 0, billingFrequency: 'Unknown' };

  // Sort amounts ascending
  const amounts = txns.map((t) => t.amount).sort((a, b) => a - b);
  const median = amounts[Math.floor(amounts.length / 2)];

  // Heuristic: amounts > $50 charged once = likely annual
  const billingFrequency =
    amounts.length === 1 && median > 50 ? 'Annual' :
    amounts.length >= 2 ? 'Monthly' : 'Unknown';

  // Monthly price: if annual, divide by 12
  const monthlyPrice =
    billingFrequency === 'Annual' ? parseFloat((median / 12).toFixed(2)) : median;

  return { monthlyPrice, billingFrequency };
}

/* ═══════════════════════════════════════════════════════════════
   PUBLIC API
═══════════════════════════════════════════════════════════════ */

/**
 * Parses raw bank statement text and returns an array of detected
 * subscription services, deduplicated and enriched with billing info.
 *
 * @param {string} rawText - Full text extracted from a bank statement PDF
 * @returns {DetectedSubscription[]} Sorted by monthly price, descending
 *
 * @example
 *   const subs = detectSubscriptions(pdfText);
 *   // [{ name: 'Netflix', monthlyPrice: 15.49, category: 'Streaming', ... }, ...]
 */
export function detectSubscriptions(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];

  /* 1 — Parse all transactions */
  const transactions = parseTransactions(rawText);
  if (transactions.length === 0) return [];

  /* 2 — Group transactions by matched service */
  /** @type {Map<string, { service: typeof SERVICE_REGISTRY[0], txns: Transaction[] }>} */
  const grouped = new Map();

  for (const txn of transactions) {
    const service = matchService(txn.description);
    if (!service) continue;

    if (!grouped.has(service.name)) {
      grouped.set(service.name, { service, txns: [] });
    }
    grouped.get(service.name).txns.push(txn);
  }

  /* 3 — Build DetectedSubscription objects */
  const results = [];
  let idCounter = 1;

  for (const [, { service, txns }] of grouped) {
    const { monthlyPrice, billingFrequency } = inferBilling(txns);
    const annualCost = parseFloat((monthlyPrice * 12).toFixed(2));

    // Sort by date descending to find most recent
    const sortedTxns = [...txns].sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    results.push({
      id: String(idCounter++),
      name: service.name,
      category: service.category,
      icon: service.icon,
      color: service.color,
      monthlyPrice,
      billingFrequency,
      annualCost,
      status: 'active',       // subscriptionAnalyzer updates this
      lastSeen: sortedTxns[0]?.date ?? 'Unknown',
      transactions: txns,
    });
  }

  /* 4 — Sort by monthly price descending (biggest leaks first) */
  return results.sort((a, b) => b.monthlyPrice - a.monthlyPrice);
}
