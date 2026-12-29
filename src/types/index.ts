// ── SA2 / Atlas Types ───────────────────────────────────────────

export interface SA2Record {
  sa2_code: string
  sa2_name: string
  centroid_lat: number | null
  centroid_lon: number | null
  pop_5_17_approx: number | null
  total_persons: number | null
  facility_count_canonical: number | null
  nearest_facility_km: number | null
  ieo_score: number | null
  ieo_decile: number | null
  irsd_score: number | null
  irsd_decile: number | null
  youth_share: number | null
  // Normalised indicators (0–1) for browser-side weight recalculation
  youth_share_norm: number | null
  inv_facility_norm: number | null
  inv_ieo_norm: number | null
  inv_irsd_norm: number | null
  // Pre-computed baseline score
  score_baseline: number | null
  opportunity_decile: number | null
  // Stability metrics
  high_priority_count: number | null  // out of 8 predefined configs
  multi_indicator_priority: boolean
  is_eligible: boolean
  provisional: boolean
}

export interface FacilityRecord {
  facility_id: string
  source: 'datavic' | 'osm' | string
  name: string
  latitude: number
  longitude: number
  sa2_code: string | null
  lga_name: string | null
}

export interface WeightConfig {
  youth: number    // 0–1 fraction
  facility: number
  seifa: number
  // Must sum to 1.0
}

export type SEIFAChoice = 'ieo' | 'irsd'

export interface ComputedScore {
  sa2_code: string
  score: number       // 0–100 rescaled
  rank: number        // 1-indexed
}

// ── Participation Types ──────────────────────────────────────────

export type SourceQuality = 'primary' | 'secondary' | 'annual_report' | 'derived'

export interface ParticipationRecord {
  season: string
  season_start_year: number
  value: number
  source_quality: SourceQuality
  source_type: string
  discrepancy_flag: boolean
  is_covid_affected: boolean
  season_context: string
  definition_note: string
}

export interface WomenGirlsRecord {
  season: string
  metric: string
  value: number
  women_girls_definition_era: 'broad' | 'narrow' | string
  source_quality: SourceQuality
  definition_note: string
  cross_definition_comparison_suppressed: boolean
}

export interface ProgrammeRecord {
  season: string
  metric: string
  value: number
  source_quality: SourceQuality
  definition_note: string
}

// ── AusPlay Types ────────────────────────────────────────────────

export type MethodologyEra = 'pre_2023_cati' | 'post_2023_online'

export interface AusPlayRecord {
  source_file: string
  period_label: string
  period_start: string
  period_end: string
  methodology_era: MethodologyEra
  file_type: string
  geography: string
  sheet_name: string
  table_description: string
  base_population: string
  metric_type: string
  demographic_label: string
  value: number | null
  raw_value: number | null
  units_in_source: string
  comparable_cross_era: boolean
}

// ── Data Quality Types ───────────────────────────────────────────

export interface DataQualityReport {
  _meta: { description: string; generated_at: string }
  census_quality: Record<string, unknown>
  sa2_coverage: Record<string, unknown>
  ausplay_coverage: Record<string, unknown>
  facility_quality: Record<string, unknown>
  ausplay_methodology_break: Record<string, unknown>
}

// ── Atlas State ──────────────────────────────────────────────────

export type AtlasMetric = 'score' | 'youth_share' | 'facility_count' | 'nearest_distance' | 'irsd'

export interface AtlasState {
  metric: AtlasMetric
  weights: WeightConfig
  seifaChoice: SEIFAChoice
  selectedSA2Code: string | null
  compareCode: string | null
  searchQuery: string
  filterMetro: 'all' | 'metro' | 'regional'
  minYouthPop: number
}
