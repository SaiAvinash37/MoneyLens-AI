// MoneyLens AI - Realistic Demo Data
// All data is static placeholder data for frontend prototype
// Phase 6: Added financialImpact, purchaseTiming, sustainability (AI schema), and confidence.

export const analysisData = {
  product: {
    name: "Sony WH-1000XM5 Wireless Headphones",
    brand: "Sony",
    category: "Electronics / Audio",
    url: "https://amazon.com/sony-wh1000xm5",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80",
    price: {
      current: 279.99,
      original: 399.99,
      currency: "USD",
      discount: 30,
    },
    rating: 4.6,
    reviewCount: 47823,
    asin: "B09XS7JWHH",
  },

  smartPurchaseScore: {
    total: 82,
    status: "Worth Buying",
    statusColor: "green",
    breakdown: {
      priceFairness: 74,
      reviewQuality: 88,
      darkPatternRisk: 62,
      sustainability: 71,
      longevity: 85,
    },
    verdict:
      "This product offers excellent value with strong review authenticity. Minor concern with artificial urgency tactics on the listing page.",
  },

  priceFairness: {
    score: 74,
    verdict: "Slightly overpriced vs market",
    currentPrice: 279.99,
    averageMarketPrice: 261.5,
    lowestFound: 239.0,
    lowestFoundAt: "B&H Photo",
    priceHistory: [
      { month: "Jan", price: 399 },
      { month: "Feb", price: 379 },
      { month: "Mar", price: 349 },
      { month: "Apr", price: 319 },
      { month: "May", price: 299 },
      { month: "Jun", price: 279 },
      { month: "Jul", price: 279 },
    ],
    insights: [
      "Price dropped 30% over last 6 months",
      "Likely to drop further during sale events",
      "Market average is $261 across 14 retailers",
    ],
  },

  reviewIntelligence: {
    score: 88,
    totalReviews: 47823,
    authenticReviews: 42801,
    suspiciousReviews: 5022,
    authenticityRate: 89.5,
    sentimentBreakdown: {
      positive: 72,
      neutral: 18,
      negative: 10,
    },
    pros: [
      "Industry-leading noise cancellation that works in any environment",
      "Best-in-class battery life with 30-hour playback",
      "Premium build quality with soft ear cushions",
      "Multipoint Bluetooth connects to two devices simultaneously",
      "Excellent call quality with AI-enhanced microphones",
    ],
    cons: [
      "On the pricier side compared to budget alternatives",
      "Touch controls have a learning curve",
      "No IP rating – not water resistant",
      "Carrying case feels a bit flimsy for the price",
    ],
    reviewSentimentData: [
      { category: "Sound Quality", score: 92 },
      { category: "Comfort", score: 85 },
      { category: "ANC", score: 96 },
      { category: "Battery", score: 91 },
      { category: "Value", score: 74 },
      { category: "Build", score: 88 },
    ],
  },

  darkPatterns: {
    riskScore: 62,
    riskLevel: "Medium",
    detected: [
      {
        type: "Fake Urgency",
        severity: "high",
        description: "Only 3 left in stock! (resets every 24 hours)",
        evidence: "Stock counter refreshes daily without real inventory change",
      },
      {
        type: "Fake Discount",
        severity: "medium",
        description: '"Was $399.99" but this was the price for only 2 days',
        evidence: "Original price was $399 for just 48 hours before launch pricing",
      },
      {
        type: "Countdown Timer",
        severity: "low",
        description: '"Deal ends in 04:23:11" – timer resets on page reload',
        evidence: "Timer is JavaScript-based and resets on page refresh",
      },
    ],
    safeElements: [
      "No pre-ticked hidden subscriptions",
      "Clear return policy displayed",
      "No misleading bundling detected",
    ],
  },

  sustainability: {
    score: 71,
    carbonFootprint: "12.4 kg CO₂",
    recyclability: "Partial – 62% recyclable materials",
    repairability: 6.5,
    expectedLifespan: "4-6 years",
    certifications: ["RoHS Compliant", "Energy Star"],
    insights: [
      "Sony has committed to carbon neutrality by 2040",
      "Product uses recycled plastic in ear cup housing",
      "Battery replacement requires professional service",
    ],
  },

  sustainableAlternative: {
    name: "Anker Soundcore Life Q45",
    brand: "Anker",
    image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&q=80",
    price: 79.99,
    savings: 200.0,
    sustainabilityScore: 85,
    purchaseScore: 79,
    carbonSaved: "8.2 kg CO₂",
    features: [
      "50-hour battery (vs 30hr Sony)",
      "Hi-Res Audio certified",
      "Physical buttons (more reliable)",
      "IP55 water resistant",
    ],
    tradeoffs: ["Slightly less premium ANC", "Lesser brand prestige"],
    comparisonTable: [
      { feature: "Price", sony: "$279.99", alternative: "$79.99", winner: "alternative" },
      { feature: "Battery Life", sony: "30 hrs", alternative: "50 hrs", winner: "alternative" },
      { feature: "ANC Quality", sony: "Class-leading", alternative: "Very Good", winner: "sony" },
      { feature: "Water Resistance", sony: "None", alternative: "IP55", winner: "alternative" },
      { feature: "Sustainability", sony: "71/100", alternative: "85/100", winner: "alternative" },
      { feature: "Warranty", sony: "1 year", alternative: "2 years", winner: "alternative" },
    ],
  },

  longevity: {
    score: 85,
    predictedLifespan: "5.2 years",
    commonFailurePoints: ["Ear pad wear after 2-3 years", "Hinge stress cracks"],
    repairDifficulty: "Moderate",
    spartsAvailability: "Good – Sony authorized service centers",
  },

  // ── Phase 6: Financial Intelligence fields (mirrors Gemini response schema) ──
  financialImpact: {
    affordabilityScore: 68,
    valueForMoney: 74,
    impulseRisk: 'Medium',
    monthlyBudgetImpact: 'Moderate — roughly 2–3% of average monthly income',
    savingsImpact: 'Equivalent to ~5 days of savings at average savings rate',
  },

  purchaseTiming: {
    recommendation: 'Wait',
    reason: 'Price has been declining steadily and major sale events (Prime Day, Black Friday) are approaching. Waiting 4–6 weeks may yield an additional 10–15% discount.',
    estimatedPriceMovement: 'Likely to drop 10–15% within 60 days based on historical pricing patterns',
  },

  // Phase 6 sustainability — AI-schema shape (different from the demo sustainability above)
  aiSustainability: {
    score: 71,
    refurbishedAlternative: 'Sony WH-1000XM4 Certified Refurbished (available on Sony Store)',
    environmentalBenefit: 'Choosing refurbished saves approximately 8 kg CO₂ and reduces e-waste by reusing existing components',
  },

  confidence: {
    score: 85,
    reason: 'High confidence — extensive public data available including price history, 47k+ reviews, and manufacturer specifications',
  },
};

export const subscriptionData = {
  summary: {
    totalMonthlySpend: 187.43,
    totalAnnualSavingsPotential: 1019.64,
    activeSubscriptionCount: 12,
    optimizationScore: 68,
  },
  subscriptions: [
    {
      id: "sub_1",
      name: "Netflix",
      category: "Entertainment",
      monthlyCost: 22.99,
      status: "active",
      lastUsed: "2023-10-25",
      usageFrequency: "high",
    },
    {
      id: "sub_2",
      name: "Spotify Premium",
      category: "Music",
      monthlyCost: 11.99,
      status: "active",
      lastUsed: "2023-10-27",
      usageFrequency: "high",
    },
    {
      id: "sub_3",
      name: "Adobe Creative Cloud",
      category: "Software",
      monthlyCost: 54.99,
      status: "unused",
      lastUsed: "2023-09-10",
      usageFrequency: "low",
    }
  ],
  insights: [
    { type: "duplicate", message: "Dropbox and iCloud provide overlapping storage." },
    { type: "unused", message: "Adobe Creative Cloud has not been used in over 30 days." }
  ]
};

// NOTE: subscriptionData above was corrupted by an edit tool.
// The SubscriptionPage now directly builds demo analysis from the
// demoSubscriptionAnalysis export below, which has the correct schema.
export const demoSubscriptionAnalysis = {
  subscriptions: [
    { id: '1', name: 'Netflix',               category: 'Streaming',    icon: '🎬', color: '#EF4444', monthlyPrice: 15.49, billingFrequency: 'Monthly', annualCost: 185.88, status: 'active',             lastSeen: '25 Oct 2024', transactions: [] },
    { id: '2', name: 'Spotify',               category: 'Music',        icon: '🎵', color: '#22C55E', monthlyPrice: 9.99,  billingFrequency: 'Monthly', annualCost: 119.88, status: 'active',             lastSeen: '27 Oct 2024', transactions: [] },
    { id: '3', name: 'Adobe Creative Cloud',  category: 'Software',     icon: '🎨', color: '#EF4444', monthlyPrice: 54.99, billingFrequency: 'Monthly', annualCost: 659.88, status: 'active',             lastSeen: '10 Sep 2024', transactions: [] },
    { id: '4', name: 'ChatGPT Plus',          category: 'AI Tools',     icon: '🤖', color: '#4F8EF7', monthlyPrice: 20.00, billingFrequency: 'Monthly', annualCost: 240.00, status: 'active',             lastSeen: '20 Oct 2024', transactions: [] },
    { id: '5', name: 'Notion',                category: 'Productivity', icon: '📝', color: '#94a3b8', monthlyPrice: 8.00,  billingFrequency: 'Monthly', annualCost: 96.00,  status: 'active',             lastSeen: '01 Jul 2024', transactions: [] },
    { id: '6', name: 'LinkedIn Premium',      category: 'Professional', icon: '💼', color: '#4F8EF7', monthlyPrice: 39.99, billingFrequency: 'Monthly', annualCost: 479.88, status: 'active',             lastSeen: '06 Oct 2024', transactions: [] },
    { id: '7', name: 'Disney+',               category: 'Streaming',    icon: '⭐', color: '#4F8EF7', monthlyPrice: 9.99,  billingFrequency: 'Monthly', annualCost: 119.88, status: 'possible-duplicate', lastSeen: '15 Aug 2024', transactions: [] },
    { id: '8', name: 'Amazon Prime',          category: 'Shopping',     icon: '📦', color: '#F59E0B', monthlyPrice: 14.99, billingFrequency: 'Monthly', annualCost: 179.88, status: 'active',             lastSeen: '26 Oct 2024', transactions: [] },
    { id: '9', name: 'YouTube Premium',       category: 'Productivity', icon: '▶️', color: '#EF4444', monthlyPrice: 13.99, billingFrequency: 'Monthly', annualCost: 167.88, status: 'active',             lastSeen: '27 Oct 2024', transactions: [] },
    { id: '10', name: 'Apple iCloud+',        category: 'Cloud',        icon: '☁️', color: '#94a3b8', monthlyPrice: 2.99,  billingFrequency: 'Monthly', annualCost: 35.88,  status: 'active',             lastSeen: '27 Oct 2024', transactions: [] },
    { id: '11', name: 'Dropbox',              category: 'Cloud',        icon: '📁', color: '#4F8EF7', monthlyPrice: 11.99, billingFrequency: 'Monthly', annualCost: 143.88, status: 'possible-duplicate', lastSeen: '01 May 2024', transactions: [] },
    { id: '12', name: 'Hulu',                 category: 'Streaming',    icon: '📺', color: '#22C55E', monthlyPrice: 7.99,  billingFrequency: 'Monthly', annualCost: 95.88,  status: 'possible-duplicate', lastSeen: '01 Aug 2024', transactions: [] },
  ],
  summary: {
    totalMonthly:     210.40,
    totalAnnual:      2524.80,
    activeCount:      9,
    duplicateCount:   3,
    potentialSavings: 359.64,
  },
  categoryBreakdown: [
    { name: 'Software',     value: 54.99, color: '#F59E0B' },
    { name: 'Professional', value: 39.99, color: '#4F8EF7' },
    { name: 'AI Tools',     value: 20.00, color: '#22C55E' },
    { name: 'Streaming',    value: 33.47, color: '#EF4444' },
    { name: 'Productivity', value: 21.99, color: '#4F8EF7' },
    { name: 'Shopping',     value: 14.99, color: '#F59E0B' },
    { name: 'Cloud',        value: 14.98, color: '#94a3b8' },
    { name: 'Music',        value: 9.99,  color: '#22C55E' },
  ],
  monthlyTrend: [
    { month: 'Jan', spent: 185 },
    { month: 'Feb', spent: 192 },
    { month: 'Mar', spent: 198 },
    { month: 'Apr', spent: 201 },
    { month: 'May', spent: 207 },
    { month: 'Jun', spent: 210 },
  ],
};

// Demo AI suggestions for the AI Savings card
export const demoAISuggestions = {
  suggestions: [
    {
      name: 'Adobe Creative Cloud',
      reason: 'At $54.99/month this is your biggest spend. Consider whether you use all CC apps or just a few.',
      alternative: 'Canva Pro ($12.99/mo) or Affinity Suite (one-time $169)',
      monthlySaving: 42.00,
    },
    {
      name: 'LinkedIn Premium',
      reason: '$39.99/month is steep. Premium is most valuable during active job searches.',
      alternative: 'Pause and reactivate only when job hunting',
      monthlySaving: 39.99,
    },
    {
      name: 'Dropbox',
      reason: 'You already have Apple iCloud+ — two cloud storage tiers overlap significantly.',
      alternative: 'Cancel Dropbox and use iCloud+ exclusively',
      monthlySaving: 11.99,
    },
  ],
  topThreeToReview: ['Adobe Creative Cloud', 'LinkedIn Premium', 'Dropbox'],
  estimatedYearlySavings: 1127.76,
  savingsSummary: 'Cancelling or replacing 3 subscriptions could save you over $1,100 per year.',
};
