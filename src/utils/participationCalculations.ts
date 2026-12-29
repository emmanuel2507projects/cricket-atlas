// ── Verified analytical constants ─────────────────────────────────────────────
export const PARTICIPATION_TARGET = 850_000

// Confirmed from the JSON: 850,000 - 669,642 = 180,358
export const GAP_FROM_2024_25 = 180_358

// 2025-26 provisional (CA FY26 Annual Report — primary census article not confirmed)
export const SIM_BASELINE = 670_183

// ── Core calculation functions ────────────────────────────────────────────────

/**
 * Gap to a target.
 * calculateGap(669_642) => 180_358
 */
export function calculateGap(value: number, target = PARTICIPATION_TARGET): number {
  return target - value
}

/**
 * Required annual growth rate (compounded) over `years` intervals.
 * calculateRequiredRate(670_183, 850_000, 1) => ~0.2683 (26.83%)
 * calculateRequiredRate(669_642, 850_000, 2) => ~0.1267 (12.67%)
 */
export function calculateRequiredRate(baseline: number, target: number, years: number): number {
  return Math.pow(target / baseline, 1 / years) - 1
}

/**
 * Project forward `years` annual growth intervals at `annualRate` (decimal).
 * projectGrowth(670_183, 0.02, 1) => 683_587 (rounded)
 * projectGrowth(669_642, 0.02, 2) => 696_724 (rounded)
 */
export function projectGrowth(baseline: number, annualRate: number, years = 1): number {
  return baseline * Math.pow(1 + annualRate, years)
}

/**
 * Year-on-year growth rate (decimal).
 * calculateGrowthRate(76_400, 93_091) => ~0.2184 (21.84%)
 * calculateGrowthRate(78_679, 93_091) => ~0.1831 (18.31%)
 */
export function calculateGrowthRate(from: number, to: number): number {
  return (to - from) / from
}

/**
 * Index a value against a base (base = 100).
 * calculateIndex(90_000, 59_300) => ~151.8
 */
export function calculateIndex(value: number, base: number): number {
  return (value / base) * 100
}

// ── Formatters ────────────────────────────────────────────────────────────────

export function formatParticipation(n: number): string {
  return Math.round(n).toLocaleString('en-AU')
}

export function formatPercent(rate: number, decimals = 1): string {
  const pct = (rate * 100).toFixed(decimals)
  return rate >= 0 ? `+${pct}%` : `${pct}%`
}
