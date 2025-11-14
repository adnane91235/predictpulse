// Multi-outcome LMSR pricing functions

/**
 * Calculate the cost function C(q) = b * ln(Σ exp(q[i]/b))
 */
export function lmsrCost(b: number, q: number[]): number {
  const maxQ = Math.max(...q);
  // Numerical stability: factor out max to avoid overflow
  const shifted = q.map(qi => Math.exp((qi - maxQ) / b));
  const sum = shifted.reduce((a, b) => a + b, 0);
  return b * (maxQ / b + Math.log(sum));
}

/**
 * Calculate prices for all outcomes: p[i] = exp(q[i]/b) / Σ exp(q[j]/b)
 */
export function lmsrPrices(b: number, q: number[]): number[] {
  const maxQ = Math.max(...q);
  const exp = q.map(qi => Math.exp((qi - maxQ) / b));
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map(e => e / sum);
}

/**
 * Quote a BUY of shares for a specific outcome
 */
export function quoteBuy(
  b: number,
  q: number[],
  outcomeIndex: number,
  shares: number
): { cost: number; pricesAfter: number[] } {
  const qNew = [...q];
  qNew[outcomeIndex] += shares;
  
  const costBefore = lmsrCost(b, q);
  const costAfter = lmsrCost(b, qNew);
  const cost = costAfter - costBefore;
  const pricesAfter = lmsrPrices(b, qNew);
  
  return { cost, pricesAfter };
}

/**
 * Quote a SELL of shares for a specific outcome
 */
export function quoteSell(
  b: number,
  q: number[],
  outcomeIndex: number,
  shares: number
): { refund: number; pricesAfter: number[] } {
  const qNew = [...q];
  qNew[outcomeIndex] -= shares;
  
  const costBefore = lmsrCost(b, q);
  const costAfter = lmsrCost(b, qNew);
  const refund = costBefore - costAfter;
  const pricesAfter = lmsrPrices(b, qNew);
  
  return { refund, pricesAfter };
}
