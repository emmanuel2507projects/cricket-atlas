import type { SA2Record, WeightConfig, ComputedScore, SEIFAChoice } from '../types'

/**
 * Recalculate opportunity scores in the browser from pre-computed normalised indicators.
 *
 * Formula: raw = w_youth * youth_share_norm + w_facility * inv_facility_norm + w_seifa * inv_seifa_norm
 * Then rescale the raw scores to 0–100 within the filtered SA2 set.
 *
 * IMPORTANT: This recalculation applies user-adjusted weights to the pre-computed
 * normalised indicators. It is NOT the same as re-running the full Python analysis.
 * The normalised indicators are computed once against the full 516-SA2 eligible set.
 * Ranking stability figures (high_priority_count) are from the 8 predefined Python
 * configurations and are NOT updated when the user adjusts weights here.
 */
export function recalculateScores(
  sa2s: SA2Record[],
  weights: WeightConfig,
  seifaChoice: SEIFAChoice = 'irsd'
): ComputedScore[] {
  const { youth, facility, seifa } = weights
  const eligible = sa2s.filter(
    s => s.is_eligible &&
    s.youth_share_norm != null &&
    s.inv_facility_norm != null
  )

  const seifaNorm = (s: SA2Record) =>
    seifaChoice === 'irsd' ? s.inv_irsd_norm : s.inv_ieo_norm

  // Compute raw scores
  const raws = eligible.map(s => {
    const sn = seifaNorm(s)
    return {
      sa2_code: s.sa2_code,
      raw: youth * (s.youth_share_norm ?? 0) +
           facility * (s.inv_facility_norm ?? 0) +
           seifa * (sn ?? 0),
    }
  })

  if (raws.length === 0) return []

  // Rescale to 0–100
  const rawValues = raws.map(r => r.raw)
  const minRaw = Math.min(...rawValues)
  const maxRaw = Math.max(...rawValues)
  const range = maxRaw - minRaw

  const scores: ComputedScore[] = raws.map(r => ({
    sa2_code: r.sa2_code,
    score: range === 0 ? 50 : Math.round(((r.raw - minRaw) / range) * 100 * 100) / 100,
    rank: 0,
  }))

  // Sort descending and assign ranks
  scores.sort((a, b) => b.score - a.score)
  scores.forEach((s, i) => { s.rank = i + 1 })

  return scores
}

/**
 * Build a score lookup map from recalculated scores.
 */
export function buildScoreMap(scores: ComputedScore[]): Map<string, ComputedScore> {
  return new Map(scores.map(s => [s.sa2_code, s]))
}

/**
 * Validate that browser-computed baseline (40/40/20) scores match Python baseline within tolerance.
 * Tolerance: max absolute difference of 1.0 score point.
 *
 * Uses IEO (not IRSD) because score_baseline in the JSON export was computed by
 * opportunity_index_validation.py using the baseline_40_40_20 config, which uses IEO.
 * The interactive Atlas workspace defaults to IRSD (a different indicator — intentional).
 */
export function validateBaselineScores(
  sa2s: SA2Record[],
  tolerance = 1.0
): { valid: boolean; maxDiff: number; failures: number } {
  const baselineWeights: WeightConfig = { youth: 0.4, facility: 0.4, seifa: 0.2 }
  const computed = recalculateScores(sa2s, baselineWeights, 'ieo')
  const computedMap = buildScoreMap(computed)

  let maxDiff = 0
  let failures = 0

  for (const sa2 of sa2s) {
    if (sa2.score_baseline == null) continue
    const c = computedMap.get(sa2.sa2_code)
    if (!c) continue
    const diff = Math.abs(c.score - sa2.score_baseline)
    if (diff > tolerance) failures++
    if (diff > maxDiff) maxDiff = diff
  }

  return { valid: failures === 0, maxDiff, failures }
}
