/**
 * src/utils/financeCalculator.js
 * ─────────────────────────────────────────────────────────────────
 * Pure financial calculation utilities for the Personal Finance Advisor.
 * Zero React dependencies — fully testable in isolation.
 *
 * Exported API:
 *   calculateDisposableIncome(income, expenses)
 *   calculateSavingsRate(income, savings)
 *   calculateEmergencyFundHealth(savings, monthlyExpenses)
 *   calculateMonthsToSave(price, disposableIncome)
 *   calculateSafePurchaseScore(inputs)
 *   calculateBudgetHealth(income, expenses, savings)
 *   buildSavingsProjection(currentSavings, monthlySavings, months, goal)
 *   buildBudgetBreakdown(income, expenses, savings)
 *
 * @module financeCalculator
 */

/* ═══════════════════════════════════════════════════════════════
   CORE CALCULATIONS
═══════════════════════════════════════════════════════════════ */

/**
 * Calculates monthly disposable income after expenses.
 *
 * @param {number} income   - Gross monthly income
 * @param {number} expenses - Total monthly expenses
 * @returns {number} Disposable income (can be negative)
 */
export function calculateDisposableIncome(income, expenses) {
  return parseFloat((income - expenses).toFixed(2));
}

/**
 * Calculates the savings rate as a percentage of income.
 *
 * @param {number} income  - Gross monthly income
 * @param {number} savings - Monthly savings amount
 * @returns {number} Savings rate 0–100 (clamped)
 */
export function calculateSavingsRate(income, savings) {
  if (!income || income <= 0) return 0;
  return Math.max(0, Math.min(100, parseFloat(((savings / income) * 100).toFixed(1))));
}

/**
 * Evaluates emergency fund health.
 * Financial best practice: 3–6 months of expenses in reserve.
 *
 * @param {number} currentSavings   - Total current savings / emergency fund
 * @param {number} monthlyExpenses  - Monthly expenses
 * @returns {{ months: number, label: string, score: number, color: string }}
 */
export function calculateEmergencyFundHealth(currentSavings, monthlyExpenses) {
  if (!monthlyExpenses || monthlyExpenses <= 0) {
    return { months: 0, label: 'Unknown', score: 0, color: '#94a3b8' };
  }

  const months = parseFloat((currentSavings / monthlyExpenses).toFixed(1));

  if (months >= 6) return { months, label: 'Excellent', score: 100, color: '#22C55E' };
  if (months >= 3) return { months, label: 'Good',      score: 70,  color: '#4F8EF7' };
  if (months >= 1) return { months, label: 'Low',       score: 35,  color: '#F59E0B' };
  return             { months, label: 'Critical',   score: 10,  color: '#EF4444' };
}

/**
 * Calculates how many months until a user can afford a purchase
 * based on their disposable income (after expenses + savings).
 *
 * @param {number} price             - Product price
 * @param {number} disposableIncome  - Monthly disposable income
 * @returns {number} Months to save (Infinity if disposable <= 0)
 */
export function calculateMonthsToSave(price, disposableIncome) {
  if (!price || price <= 0) return 0;
  if (!disposableIncome || disposableIncome <= 0) return Infinity;
  return Math.ceil(price / disposableIncome);
}

/**
 * Computes a 0–100 Safe Purchase Score — how safe it is to buy right now.
 *
 * Factors:
 *   - Savings rate (higher = safer)
 *   - Emergency fund health
 *   - Months needed vs available disposable income
 *   - Price relative to monthly income
 *
 * @param {{
 *   income: number,
 *   expenses: number,
 *   currentSavings: number,
 *   monthlySavings: number,
 *   productPrice: number,
 * }} inputs
 * @returns {{ score: number, label: string, color: string }}
 */
export function calculateSafePurchaseScore({ income, expenses, currentSavings, monthlySavings, productPrice }) {
  if (!income || income <= 0) return { score: 0, label: 'Unknown', color: '#94a3b8' };

  let score = 50; // baseline

  // Factor 1: savings rate (up to +25 pts)
  const savingsRate = calculateSavingsRate(income, monthlySavings);
  if (savingsRate >= 20)      score += 25;
  else if (savingsRate >= 10) score += 15;
  else if (savingsRate >= 5)  score += 5;
  else                        score -= 10;

  // Factor 2: emergency fund (up to +20 pts)
  const efHealth = calculateEmergencyFundHealth(currentSavings, expenses);
  score += Math.round(efHealth.score * 0.20);

  // Factor 3: price vs monthly income (up to ±20 pts)
  const priceRatio = productPrice / income;
  if (priceRatio < 0.1)      score += 20;
  else if (priceRatio < 0.25) score += 10;
  else if (priceRatio < 0.5)  score -= 5;
  else if (priceRatio < 1.0)  score -= 15;
  else                        score -= 25;

  // Factor 4: months to save (up to ±15 pts)
  const disposable = calculateDisposableIncome(income, expenses);
  const monthsNeeded = calculateMonthsToSave(productPrice, Math.max(0, disposable));
  if (monthsNeeded === 0)      score += 15;
  else if (monthsNeeded <= 1)  score += 10;
  else if (monthsNeeded <= 3)  score += 0;
  else if (monthsNeeded <= 6)  score -= 10;
  else                         score -= 20;

  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  if (clamped >= 80) return { score: clamped, label: 'Safe to Buy',    color: '#22C55E' };
  if (clamped >= 60) return { score: clamped, label: 'Proceed Carefully', color: '#4F8EF7' };
  if (clamped >= 40) return { score: clamped, label: 'Think Twice',    color: '#F59E0B' };
  return                    { score: clamped, label: 'Not Advisable',  color: '#EF4444' };
}

/**
 * Evaluates overall budget health — a holistic view of income vs spending.
 *
 * @param {number} income   - Gross monthly income
 * @param {number} expenses - Monthly expenses
 * @param {number} savings  - Monthly savings
 * @returns {{ score: number, label: string, color: string, expenseRatio: number }}
 */
export function calculateBudgetHealth(income, expenses, savings) {
  if (!income || income <= 0) return { score: 0, label: 'Unknown', color: '#94a3b8', expenseRatio: 0 };

  const expenseRatio = parseFloat(((expenses / income) * 100).toFixed(1));
  const savingsRate  = calculateSavingsRate(income, savings);

  // Score based on expense ratio and savings rate
  let score = 100 - expenseRatio + savingsRate * 0.5;
  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  let label, color;
  if (clamped >= 75) { label = 'Excellent'; color = '#22C55E'; }
  else if (clamped >= 55) { label = 'Good';      color = '#4F8EF7'; }
  else if (clamped >= 35) { label = 'Fair';      color = '#F59E0B'; }
  else                    { label = 'Needs Work'; color = '#EF4444'; }

  return { score: clamped, label, color, expenseRatio };
}

/* ═══════════════════════════════════════════════════════════════
   CHART DATA BUILDERS
═══════════════════════════════════════════════════════════════ */

/**
 * Builds savings projection data for an AreaChart.
 * Projects savings over 12 months with and without the product purchase.
 *
 * @param {number} currentSavings  - Current total savings
 * @param {number} monthlySavings  - Monthly savings amount
 * @param {number} productPrice    - One-time product purchase price
 * @param {number|null} goal       - Optional savings goal
 * @returns {{ month: string, withPurchase: number, withoutPurchase: number, goal?: number }[]}
 */
export function buildSavingsProjection(currentSavings, monthlySavings, productPrice, goal = null) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const data = [];

  for (let i = 0; i < 12; i++) {
    const idx = (now.getMonth() + i) % 12;
    const withoutPurchase = parseFloat((currentSavings + monthlySavings * (i + 1)).toFixed(2));
    const withPurchase    = parseFloat(Math.max(0, withoutPurchase - productPrice).toFixed(2));

    const entry = {
      month: months[idx],
      withPurchase,
      withoutPurchase,
    };
    if (goal) entry.goal = goal;
    data.push(entry);
  }

  return data;
}

/**
 * Builds budget breakdown data for a PieChart.
 *
 * @param {number} income   - Gross monthly income
 * @param {number} expenses - Monthly expenses
 * @param {number} savings  - Monthly savings
 * @returns {{ name: string, value: number, color: string }[]}
 */
export function buildBudgetBreakdown(income, expenses, savings) {
  const disposable = Math.max(0, income - expenses - savings);

  return [
    { name: 'Expenses',    value: parseFloat(expenses.toFixed(2)),   color: '#EF4444' },
    { name: 'Savings',     value: parseFloat(savings.toFixed(2)),    color: '#22C55E' },
    { name: 'Disposable',  value: parseFloat(disposable.toFixed(2)), color: '#4F8EF7' },
  ].filter((s) => s.value > 0);
}
