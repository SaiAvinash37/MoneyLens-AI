/**
 * analysis.ts — All TypeScript types for MoneyLens AI analysis data.
 *
 * These interfaces mirror the shape of demoData.js so that DashboardPage
 * can consume both real Gemini results and demo data with the same code.
 */

/* ── Input types ─────────────────────────────────────────────────── */

/** Input accepted by analyzeProduct(). At least one field must be provided. */
export interface ProductInput {
  /** Amazon, Flipkart, or any retailer product page URL */
  amazonUrl?: string;
  /** Flipkart product page URL */
  flipkartUrl?: string;
  /** Base64-encoded product screenshot (future-ready) */
  screenshotBase64?: string;
}

/* ── Nested types ────────────────────────────────────────────────── */

export interface ProductPrice {
  current: number;
  original: number;
  currency: string;
  /** Discount percentage, e.g. 30 for 30% */
  discount: number;
}

export interface Product {
  name: string;
  brand: string;
  category: string;
  url: string;
  /** Public image URL for the product */
  image: string;
  price: ProductPrice;
  /** Star rating 1–5 */
  rating: number;
  reviewCount: number;
  asin?: string;
}

export interface SmartScoreBreakdown {
  priceFairness: number;
  reviewQuality: number;
  darkPatternRisk: number;
  sustainability: number;
  longevity: number;
}

export interface SmartPurchaseScore {
  /** 0–100 composite score */
  total: number;
  /** Human-readable verdict, e.g. "Worth Buying" */
  status: string;
  /** Color hint for the status badge: "green" | "orange" | "red" */
  statusColor: 'green' | 'orange' | 'red';
  breakdown: SmartScoreBreakdown;
  verdict: string;
}

export interface PriceHistoryPoint {
  month: string;
  price: number;
}

export interface PriceFairness {
  /** 0–100 score */
  score: number;
  verdict: string;
  currentPrice: number;
  averageMarketPrice: number;
  lowestFound: number;
  lowestFoundAt: string;
  priceHistory: PriceHistoryPoint[];
  insights: string[];
}

export interface SentimentBreakdown {
  positive: number;
  neutral: number;
  negative: number;
}

export interface ReviewSentimentPoint {
  category: string;
  score: number;
}

export interface ReviewIntelligence {
  score: number;
  totalReviews: number;
  authenticReviews: number;
  suspiciousReviews: number;
  /** 0–100 percentage */
  authenticityRate: number;
  sentimentBreakdown: SentimentBreakdown;
  pros: string[];
  cons: string[];
  reviewSentimentData: ReviewSentimentPoint[];
}

export interface DetectedDarkPattern {
  type: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
  evidence: string;
}

export interface DarkPatterns {
  /** 0–100 manipulation risk score */
  riskScore: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  detected: DetectedDarkPattern[];
  safeElements: string[];
}

export interface Sustainability {
  score: number;
  carbonFootprint: string;
  recyclability: string;
  /** e.g. 6.5 out of 10 */
  repairability: number;
  expectedLifespan: string;
  certifications: string[];
  insights: string[];
}

export interface ComparisonRow {
  feature: string;
  /** Value for the main product */
  sony: string;
  /** Value for the alternative */
  alternative: string;
  winner: 'sony' | 'alternative';
}

export interface SustainableAlternative {
  name: string;
  brand: string;
  image: string;
  price: number;
  savings: number;
  sustainabilityScore: number;
  purchaseScore: number;
  carbonSaved: string;
  features: string[];
  tradeoffs: string[];
  comparisonTable: ComparisonRow[];
}

export interface Longevity {
  score: number;
  predictedLifespan: string;
  commonFailurePoints: string[];
  repairDifficulty: string;
  spartsAvailability: string;
}

/* ── Top-level result ────────────────────────────────────────────── */

/** Full analysis returned by analyzeProduct() and stored in AnalysisContext. */
export interface AnalysisResult {
  product: Product;
  smartPurchaseScore: SmartPurchaseScore;
  priceFairness: PriceFairness;
  reviewIntelligence: ReviewIntelligence;
  darkPatterns: DarkPatterns;
  sustainability: Sustainability;
  sustainableAlternative: SustainableAlternative;
  longevity: Longevity;
}

/* ── Service error types ─────────────────────────────────────────── */

export type GeminiErrorCode =
  | 'MISSING_API_KEY'
  | 'EMPTY_INPUT'
  | 'NETWORK_ERROR'
  | 'API_ERROR'
  | 'PARSE_ERROR';

export interface GeminiError {
  code: GeminiErrorCode;
  message: string;
}
