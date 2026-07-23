/**
 * prompts.ts — Gemini prompt engineering for MoneyLens AI product analysis.
 *
 * The model is instructed to return ONLY a JSON object (no markdown fences,
 * no prose) that exactly matches the AnalysisResult interface.
 */

import type { ProductInput } from '../types/analysis';

/* ── JSON schema description embedded in the prompt ─────────────── */
const JSON_SCHEMA = `
{
  "product": {
    "name": "string — full product name",
    "brand": "string — manufacturer/brand",
    "category": "string — e.g. 'Electronics / Audio'",
    "url": "string — the original URL provided",
    "image": "string — a publicly accessible product image URL (use a reliable CDN or Unsplash fallback: https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80)",
    "price": {
      "current": "number — current listed price",
      "original": "number — MRP / was-price (estimate if unknown)",
      "currency": "string — e.g. 'USD' or 'INR'",
      "discount": "number — discount % (0 if none)"
    },
    "rating": "number — star rating 1-5",
    "reviewCount": "number — total review count"
  },
  "smartPurchaseScore": {
    "total": "number 0-100 — weighted composite score",
    "status": "string — one of: 'Excellent Buy' | 'Worth Buying' | 'Buy with Caution' | 'Wait for a Deal' | 'Skip It'",
    "statusColor": "string — one of: 'green' | 'orange' | 'red'",
    "breakdown": {
      "priceFairness": "number 0-100",
      "reviewQuality": "number 0-100",
      "darkPatternRisk": "number 0-100 (higher = safer, lower = riskier)",
      "sustainability": "number 0-100",
      "longevity": "number 0-100"
    },
    "verdict": "string — 2-3 sentence AI verdict on whether to buy"
  },
  "priceFairness": {
    "score": "number 0-100",
    "verdict": "string — short verdict like 'Fair price' or 'Overpriced'",
    "currentPrice": "number",
    "averageMarketPrice": "number — estimated market average",
    "lowestFound": "number — estimated lowest price available",
    "lowestFoundAt": "string — retailer name where lowest price found",
    "priceHistory": [
      { "month": "string — abbreviated month", "price": "number" }
    ],
    "insights": ["string — 3 concise price insights"]
  },
  "reviewIntelligence": {
    "score": "number 0-100",
    "totalReviews": "number",
    "authenticReviews": "number — estimated genuine reviews",
    "suspiciousReviews": "number — estimated fake/paid reviews",
    "authenticityRate": "number — % of authentic reviews",
    "sentimentBreakdown": {
      "positive": "number — % positive",
      "neutral": "number — % neutral",
      "negative": "number — % negative"
    },
    "pros": ["string — 4-6 genuine pros extracted from real reviews"],
    "cons": ["string — 3-5 genuine cons extracted from real reviews"],
    "reviewSentimentData": [
      { "category": "string — e.g. 'Sound Quality'", "score": "number 0-100" }
    ]
  },
  "darkPatterns": {
    "riskScore": "number 0-100 (higher = more manipulation detected)",
    "riskLevel": "string — one of: 'High' | 'Medium' | 'Low'",
    "detected": [
      {
        "type": "string — pattern type e.g. 'Fake Urgency'",
        "severity": "string — one of: 'high' | 'medium' | 'low'",
        "description": "string — what the pattern looks like on this listing",
        "evidence": "string — specific evidence or signal"
      }
    ],
    "safeElements": ["string — positive trustworthy elements found"]
  },
  "sustainability": {
    "score": "number 0-100",
    "carbonFootprint": "string — e.g. '12.4 kg CO₂'",
    "recyclability": "string — brief description",
    "repairability": "number 0-10",
    "expectedLifespan": "string — e.g. '4-6 years'",
    "certifications": ["string — e.g. 'RoHS Compliant'"],
    "insights": ["string — 2-3 sustainability insights"]
  },
  "sustainableAlternative": {
    "name": "string — full product name of the alternative",
    "brand": "string",
    "image": "string — publicly accessible image URL",
    "price": "number — price of the alternative",
    "savings": "number — how much cheaper than the main product",
    "sustainabilityScore": "number 0-100",
    "purchaseScore": "number 0-100",
    "carbonSaved": "string — e.g. '8.2 kg CO₂'",
    "features": ["string — 4 key advantages over the main product"],
    "tradeoffs": ["string — 2 honest tradeoffs"],
    "comparisonTable": [
      {
        "feature": "string",
        "sony": "string — value for main product (label as the actual brand, not 'sony')",
        "alternative": "string — value for alternative",
        "winner": "string — 'sony' | 'alternative'"
      }
    ]
  },
  "longevity": {
    "score": "number 0-100",
    "predictedLifespan": "string — e.g. '5.2 years'",
    "commonFailurePoints": ["string — 2-3 known failure points"],
    "repairDifficulty": "string — e.g. 'Easy' | 'Moderate' | 'Hard'",
    "spartsAvailability": "string — brief description"
  }
}`;

/* ── Prompt builder ──────────────────────────────────────────────── */

/**
 * Builds the full Gemini prompt for product analysis.
 *
 * @param input - ProductInput with URL(s) or screenshot
 * @returns Complete prompt string ready to send to Gemini
 */
export function buildProductPrompt(input: ProductInput): string {
  const urlLine = input.amazonUrl || input.flipkartUrl
    ? `Product URL: ${input.amazonUrl || input.flipkartUrl}`
    : 'No URL provided — analyze from screenshot context if available.';

  const hasScreenshot = !!input.screenshotBase64;

  return `You are MoneyLens AI, an expert consumer intelligence analyst. Your job is to analyze a product and provide a comprehensive, honest assessment to help shoppers make smart purchasing decisions.

${urlLine}
${hasScreenshot ? 'A product screenshot has been provided as additional context.' : ''}

CRITICAL INSTRUCTIONS:
1. Return ONLY a valid JSON object. No markdown code fences. No prose before or after. Just the raw JSON.
2. Your JSON must exactly match the schema below — every field is required.
3. Be specific, honest, and realistic. Don't inflate scores.
4. For prices: if you can't determine exact prices, make realistic estimates based on the product type and market knowledge.
5. For the "sony" field in comparisonTable, use the actual brand name of the analyzed product, not "sony".
6. For image URLs: use a real product image if you know it, or a relevant Unsplash image as fallback.
7. Generate 7 months of price history with realistic seasonal variation.
8. The darkPatterns.riskScore measures manipulation (0=none, 100=extremely manipulative). darkPatternRisk in the breakdown is inverted (100=totally safe, 0=very risky).
9. Generate 6 categories for reviewSentimentData relevant to the specific product type.
10. The sustainable alternative should be a real, existing, more affordable and eco-friendly product in the same category.

JSON SCHEMA (follow exactly):
${JSON_SCHEMA}

Analyze the product now and return the JSON:`;
}
