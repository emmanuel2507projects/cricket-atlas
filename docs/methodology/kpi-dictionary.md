# KPI Dictionary
## CricketAtlas  -  Community Cricket Growth Intelligence

**Document version:** 1.0  
**Date:** 2026-12-18  
**Phase:** 1  -  Product Specification and Architecture  
**Status:** Draft  -  awaiting Phase 1 approval  

This dictionary defines every metric produced by or displayed in CricketAtlas. Each entry includes a precise definition, formula, data source, available dimensions, known limitations, and an epistemic label. No metric may appear in any module without a corresponding entry here.

**Epistemic labels used throughout:**  
`[VERIFIED FACT]`  -  directly supported by cited source  
`[HYPOTHESIS]`  -  plausible claim not yet tested  
`[PROXY MEASURE]`  -  substitute variable used in place of an unavailable direct measure  
`[DERIVED]`  -  computed from verified source data via documented formula  

---

## Table of Contents

1. [Module 1  -  National Participation Monitor KPIs](#module-1--national-participation-monitor-kpis)
2. [Module 2  -  Cricket Participation Explorer KPIs](#module-2--cricket-participation-explorer-kpis)
3. [Module 3  -  Victorian Opportunity Atlas KPIs](#module-3--victorian-opportunity-atlas-kpis)
4. [Module 4  -  Data Quality Observatory KPIs](#module-4--data-quality-observatory-kpis)
5. [Cross-module KPIs](#cross-module-kpis)
6. [Explicitly excluded metrics](#explicitly-excluded-metrics)

---

## Module 1  -  National Participation Monitor KPIs

### KPI-001: Total Registered Participants

| Field | Value |
|---|---|
| **Name** | Total Registered Participants |
| **Definition** | Count of individuals registered in a CA-administered or affiliated cricket format in a given season, as reported in the National Cricket Census |
| **Formula** | `SUM(census_participation.count) WHERE season = [season] AND state = 'ALL' AND format = 'ALL' AND gender = 'ALL'` |
| **Source** | National Cricket Census (CA press releases, assembled in census_timeseries.csv) |
| **Denominator** | None (absolute count) |
| **Dimensions available** | Season, State, Format, Gender |
| **Time granularity** | Annual (cricket season, e.g. 2024-25) |
| **Geographic granularity** | National, State |
| **Known limitations** | National totals for 2023-24 and 2024-25 are from secondary sources (CricExec, ANI wire copy)  -  primary CA press release verification outstanding; definitions of "registered" may vary slightly across states and seasons |
| **Epistemic label** | `[VERIFIED FACT]` for 2019-20 through 2022-23; `[HYPOTHESIS  -  requires primary source verification]` for 2023-24 and 2024-25 |

---

### KPI-002: Year-on-Year Participation Growth Rate

| Field | Value |
|---|---|
| **Name** | YoY Participation Growth Rate |
| **Definition** | Percentage change in total registered participants from one season to the previous season |
| **Formula** | `(registered_participants[season_N] - registered_participants[season_N-1]) / registered_participants[season_N-1] * 100` |
| **Source** | Derived from KPI-001 |
| **Denominator** | Prior season registered participants |
| **Dimensions available** | Season, State, Format, Gender |
| **Time granularity** | Season-on-season |
| **Geographic granularity** | National, State |
| **Known limitations** | A single season's growth rate is volatile and can be distorted by pandemic-related anomalies (2019-20, 2020-21) or census methodology changes |
| **Epistemic label** | `[DERIVED]` |

---

### KPI-003: 3-Year Compound Annual Growth Rate (CAGR)

| Field | Value |
|---|---|
| **Name** | 3-Year CAGR |
| **Definition** | Annualised geometric growth rate over a 3-season window |
| **Formula** | `(registered_participants[season_N] / registered_participants[season_N-3])^(1/3) - 1` |
| **Source** | Derived from KPI-001 |
| **Denominator** | Registered participants 3 seasons prior |
| **Dimensions available** | Season (rolling 3-year), State |
| **Time granularity** | 3-season rolling |
| **Geographic granularity** | National, State |
| **Known limitations** | Vulnerable to outlier base years; pandemic seasons (2019-20 through 2021-22) distort CAGR if included as base or end year |
| **Epistemic label** | `[DERIVED]` |

---

### KPI-004: Progress Toward 2027 Target

| Field | Value |
|---|---|
| **Name** | Progress Toward 2027 Target (%) |
| **Definition** | Current registered participants as a percentage of the CA published 2027 strategic target of 850,000 total participants |
| **Formula** | `registered_participants[current_season] / 850000 * 100` |
| **Source** | Numerator: KPI-001; Denominator: CA "Where the Game Grows" strategy (published target) |
| **Denominator** | 850,000 (CA published 2027 target) |
| **Dimensions available** | Season |
| **Time granularity** | Annual |
| **Geographic granularity** | National only |
| **Known limitations** | The 850,000 target's precise definition (whether it includes all formats or only certain formats) is not fully confirmed in public sources; 2027 means the 2026-27 season |
| **Epistemic label** | `[DERIVED]` from `[VERIFIED FACT]` target |

---

### KPI-005: Required CAGR to Reach 2027 Target

| Field | Value |
|---|---|
| **Name** | Required CAGR to 2027 Target |
| **Definition** | The annualised growth rate needed from the current season to reach 850,000 registered participants by season 2026-27 |
| **Formula** | `(850000 / registered_participants[current_season])^(1/remaining_seasons) - 1` where remaining_seasons = seasons from current to 2026-27 |
| **Source** | Derived from KPI-001 and published 2027 target |
| **Denominator** | Current registered participants |
| **Dimensions available** | Season (updates each year) |
| **Time granularity** | Annual recalculation |
| **Geographic granularity** | National only |
| **Known limitations** | Assumes linear compound growth; actual trajectory may be non-linear; definition of "2027" assumed to mean 2026-27 season |
| **Epistemic label** | `[DERIVED]` |

**Reference calculation as of 2024-25 season:** `(850,000 / 669,642)^(1/2) - 1 â‰ˆ 12.7%` per year for 2 remaining seasons. If the 2024-25 figure is higher than 669,642, the required CAGR decreases accordingly.

---

### KPI-006: Women and Girls Registered Participants

| Field | Value |
|---|---|
| **Name** | Women+Girls Registered Participants |
| **Definition** | Count of female-identifying participants (all ages) registered in cricket in a given season. **SERIES BREAK:** CA's definition of this cohort changed between 2022-23 and 2023-24. The two sub-series are not directly comparable. |
| **Formula** | `SUM(census_participation.count) WHERE gender = 'women_girls' AND season = [season]` |
| **Source** | National Cricket Census |
| **Denominator** | None (absolute count) |
| **Dimensions available** | Season (pre-break: 2019-20 to 2022-23; post-break: 2023-24 onwards), State |
| **Time granularity** | Annual |
| **Geographic granularity** | National, State |
| **Known limitations** | **CRITICAL: Series break between 2022-23 and 2023-24 due to change in definition of women+girls participation. Pre- and post-break series must be presented as separate sub-series with explicit annotation. Never display as a continuous trend without the break clearly marked.** |
| **Epistemic label** | `[VERIFIED FACT]` per season, `[PROXY MEASURE]` for cross-break trend comparisons |

---

### KPI-007: Cricket Blast Registered Participants

| Field | Value |
|---|---|
| **Name** | Cricket Blast Participants |
| **Definition** | Count of participants registered in the Cricket Blast program (CA's introductory junior cricket format for ages 5â€“8) in a given season |
| **Formula** | `SUM(census_participation.count) WHERE format = 'Cricket Blast' AND season = [season]` |
| **Source** | National Cricket Census |
| **Denominator** | None |
| **Dimensions available** | Season, State, Gender |
| **Time granularity** | Annual |
| **Geographic granularity** | National, State |
| **Known limitations** | Blast program definitions and counting methods may vary across state associations; the relationship between Blast participants and subsequent junior club registration is a [HYPOTHESIS] not a confirmed conversion metric |
| **Epistemic label** | `[VERIFIED FACT]` for participation count; Blast-to-club transition rate is `[HYPOTHESIS]` |

---

### KPI-008: Junior Club Cricket Participants

| Field | Value |
|---|---|
| **Name** | Junior Club Cricket Participants |
| **Definition** | Count of participants registered in junior-format organised club cricket (ages approximately 9â€“17, depending on state definitions) in a given season |
| **Formula** | `SUM(census_participation.count) WHERE format IN ('Junior', 'Junior Club') AND season = [season]` |
| **Source** | National Cricket Census |
| **Denominator** | None |
| **Dimensions available** | Season, State, Gender |
| **Time granularity** | Annual |
| **Geographic granularity** | National, State |
| **Known limitations** | Age bands and format definitions for "junior" vary across states and may change across seasons; Blast is counted separately and is NOT included in this figure |
| **Epistemic label** | `[VERIFIED FACT]` for count; cross-state format comparison requires caution |

---

### KPI-009: State Market Share

| Field | Value |
|---|---|
| **Name** | State Market Share (% of National Total) |
| **Definition** | A state's registered participants as a percentage of the national total in a given season |
| **Formula** | `registered_participants[state, season] / registered_participants[national, season] * 100` |
| **Source** | Derived from KPI-001 |
| **Denominator** | National total registered participants |
| **Dimensions available** | Season, State |
| **Time granularity** | Annual |
| **Geographic granularity** | State |
| **Known limitations** | Reflects relative size, not growth performance; states with larger populations naturally have higher shares |
| **Epistemic label** | `[DERIVED]` |

---

## Module 2  -  Cricket Participation Explorer KPIs

### KPI-010: AusPlay Total Cricket Participation Estimate

| Field | Value |
|---|---|
| **Name** | AusPlay Total Cricket Participation (12-month rolling estimate) |
| **Definition** | ASC survey-based estimate of Australians who participated in cricket in the previous 12 months, regardless of registration status |
| **Formula** | Directly sourced from AusPlay table (pre-computed by ASC). **Not recomputed.** |
| **Source** | AusPlay Excel tables (ausplay_national_2026-10.xlsx), published by the Australian Sports Commission |
| **Denominator** | Australian resident population 15+ (or full population for children's series) |
| **Dimensions available** | Survey wave (quarterly rolling), State (national and selected states) |
| **Time granularity** | Quarterly (rolling 12-month) |
| **Geographic granularity** | National; State (NSW and VIC available, others have small-sample limitations) |
| **Known limitations** | **CRITICAL  -  METHODOLOGY BREAK:** AusPlay methodology changed in July 2023. Pre-2023 and post-2023 series are NOT directly comparable. Each era is a separate time series. Sample sizes for sub-national estimates are small  -  treat state-level estimates with caution. This is a survey estimate, NOT a count. Must never be combined with or presented alongside census registered counts as equivalent measures. |
| **Epistemic label** | `[VERIFIED FACT]` from AusPlay source; treatment of cross-era trends is `[PROXY MEASURE]` |

---

### KPI-011: AusPlay Cricket Participation Rate

| Field | Value |
|---|---|
| **Name** | AusPlay Cricket Participation Rate (%) |
| **Definition** | Percentage of Australians in the survey population who participated in cricket in the previous 12 months |
| **Formula** | Directly sourced from AusPlay table |
| **Source** | AusPlay Excel tables |
| **Denominator** | Survey-defined population (adults 15+ or all ages, depending on table) |
| **Dimensions available** | Survey wave, State |
| **Time granularity** | Quarterly (rolling 12-month) |
| **Geographic granularity** | National; State (with caveats) |
| **Known limitations** | Same as KPI-010: methodology break July 2023; survey error margins apply |
| **Epistemic label** | `[VERIFIED FACT]` from AusPlay source |

---

### KPI-012: AusPlay Organised Cricket Participation Rate

| Field | Value |
|---|---|
| **Name** | AusPlay Organised Cricket Participation Rate (%) |
| **Definition** | Percentage of cricket participants who participate in an organised (club/competition) rather than informal setting, as measured by AusPlay survey |
| **Formula** | Directly sourced from AusPlay table (organised participation column) |
| **Source** | AusPlay Excel tables |
| **Denominator** | AusPlay total cricket participants |
| **Dimensions available** | Survey wave, National |
| **Time granularity** | Quarterly (rolling 12-month) |
| **Geographic granularity** | National only (state-level organised split is not reliably available) |
| **Known limitations** | Methodology break applies; "organised" definition may vary between survey eras; this is an estimate from a voluntary survey |
| **Epistemic label** | `[VERIFIED FACT]` from AusPlay source |

---

### KPI-013: AusPlay Children 5â€“17 Cricket Participation

| Field | Value |
|---|---|
| **Name** | AusPlay Children 5â€“17 Cricket Participation (estimate) |
| **Definition** | ASC survey-based estimate of children aged 5â€“17 who participated in cricket in the previous 12 months |
| **Formula** | Directly sourced from AusPlay children's participation table |
| **Source** | AusPlay Excel tables (children's series) |
| **Denominator** | Australian resident population aged 5â€“17 |
| **Dimensions available** | Survey wave |
| **Time granularity** | Quarterly (rolling 12-month) |
| **Geographic granularity** | National |
| **Known limitations** | Methodology break applies; children's series may have different sampling approach to adult series |
| **Epistemic label** | `[VERIFIED FACT]` from AusPlay source |

---

### KPI-014: AusPlay Volunteer Participation in Cricket

| Field | Value |
|---|---|
| **Name** | AusPlay Volunteer Participation in Cricket (estimate) |
| **Definition** | ASC survey-based estimate of Australians who volunteered in cricket (coaching, administration, officiating, ground maintenance, etc.) in the previous 12 months |
| **Formula** | Directly sourced from AusPlay volunteer table |
| **Source** | AusPlay Excel tables |
| **Denominator** | Australian resident population |
| **Dimensions available** | Survey wave |
| **Time granularity** | Quarterly (rolling 12-month) |
| **Geographic granularity** | National |
| **Known limitations** | Methodology break applies; "volunteer" definition may include informal support |
| **Epistemic label** | `[VERIFIED FACT]` from AusPlay source |

---

### KPI-015: AusPlay vs Census Comparison (Contextual)

| Field | Value |
|---|---|
| **Name** | Registered Participants as Share of AusPlay Cricket-Active Population |
| **Definition** | Registered census participants as a percentage of AusPlay total cricket participation estimate, presented as a contextual comparison  -  NOT as a conversion rate or as equivalent measures |
| **Formula** | `census_registered[season] / ausplay_total_cricket[corresponding_period] * 100` |
| **Source** | KPI-001 (census), KPI-010 (AusPlay) |
| **Denominator** | AusPlay total cricket participation estimate |
| **Dimensions available** | Season/period (requires matching census season to AusPlay period) |
| **Time granularity** | Annual |
| **Geographic granularity** | National |
| **Known limitations** | **CRITICAL: These two measures use different methodologies, different populations, different definitions of "participation", and different collection approaches. This comparison must NEVER be presented as a conversion rate. It is a contextual scale comparison only. Must be labelled explicitly as such in every visualisation.** |
| **Epistemic label** | `[PROXY MEASURE]`  -  contextual comparison only |

---

## Module 3  -  Victorian Opportunity Atlas KPIs

All Module 3 KPIs are geographic in nature and computed at SA2 level. All are **proxy measures** for physical cricket accessibility  -  not for active program supply, actual participation, or unmet demand.

### KPI-016: Cricket Facility Count per SA2

| Field | Value |
|---|---|
| **Name** | Cricket Facilities per SA2 |
| **Definition** | Count of distinct cricket ground/facility locations within or assigned to an SA2, based on OSM data (primary) with DataVic enrichment |
| **Formula** | `COUNT(facility_location.facility_id) WHERE SA2_code = [sa2]` |
| **Source** | OpenStreetMap (ODbL; primary  -  current), DataVic Sport Facilities (CC BY 4.0; enrichment  -  August 2020, 6 years stale) |
| **Denominator** | None (absolute count) |
| **Dimensions available** | SA2 |
| **Time granularity** | Point-in-time (OSM current; DataVic August 2020) |
| **Geographic granularity** | SA2 |
| **Known limitations** | OSM data quality varies by region; rural areas may be under-mapped. DataVic is 6 years stale and is used for attribute enrichment only, not as a facility count source. Count reflects physical locations, not active programs. Some facilities may no longer be operational. |
| **Epistemic label** | `[PROXY MEASURE]`  -  physical location count, not active program count |

---

### KPI-017: Youth Population 5â€“17 per SA2

| Field | Value |
|---|---|
| **Name** | Youth Population 5â€“17 per SA2 |
| **Definition** | Estimated resident population aged 5â€“17 years in an SA2 |
| **Formula** | `SUM(sa2_population.estimated_population) WHERE SA2_code = [sa2] AND age_group BETWEEN 5 AND 17` |
| **Source** | ABS Estimated Resident Population by SA2 and Single-Year Age (CC BY 4.0) |
| **Denominator** | None |
| **Dimensions available** | SA2 |
| **Time granularity** | 2024 estimate (latest available from ABS) |
| **Geographic granularity** | SA2 |
| **Known limitations** | SA2 populations are estimates updated annually; small SA2s have higher relative uncertainty; the 5â€“17 age range is used as a cricket-age proxy  -  actual cricket-eligible ages vary by format |
| **Epistemic label** | `[VERIFIED FACT]` from ABS; age range selection is `[PROXY MEASURE]` |

---

### KPI-018: Facilities per 1,000 Youth Population

| Field | Value |
|---|---|
| **Name** | Facilities per 1,000 Youth (5â€“17) |
| **Definition** | Number of cricket facility locations per 1,000 youth aged 5â€“17 in an SA2 |
| **Formula** | `facility_count[sa2] / (youth_pop_5_17[sa2] / 1000)` |
| **Source** | Derived from KPI-016 and KPI-017 |
| **Denominator** | Youth population 5â€“17 per 1,000 |
| **Dimensions available** | SA2 |
| **Time granularity** | Point-in-time |
| **Geographic granularity** | SA2 |
| **Known limitations** | Zero-division risk for SA2s with zero youth population (handled: return NULL); extreme values (very rural SA2s with 1 facility and 50 youth) produce high ratios that do not indicate good access; must be contextualised with population size |
| **Epistemic label** | `[DERIVED]` from two `[PROXY MEASURE]` inputs |

---

### KPI-019: Youth Population Density per SA2

| Field | Value |
|---|---|
| **Name** | Youth Population Density (5â€“17 per kmÂ²) |
| **Definition** | Youth population aged 5â€“17 per square kilometre of SA2 area |
| **Formula** | `youth_pop_5_17[sa2] / sa2_area_km2[sa2]` |
| **Source** | ABS ERP (KPI-017); SA2 area from ABS boundary shapefile |
| **Denominator** | SA2 area in kmÂ² |
| **Dimensions available** | SA2 |
| **Time granularity** | 2024 estimate |
| **Geographic granularity** | SA2 |
| **Known limitations** | Low density SA2s are very large geographically  -  a facility in one part of a large rural SA2 may not be accessible to residents at the other end |
| **Epistemic label** | `[DERIVED]` |

---

### KPI-020: SEIFA IEO Decile (Area-Level Context)

| Field | Value |
|---|---|
| **Name** | SEIFA Index of Education and Occupation (IEO) Decile |
| **Definition** | ABS-derived decile (1 = most disadvantaged, 10 = least disadvantaged) for the SA2 based on the Index of Education and Occupation. Used as area-level socioeconomic context for opportunity scoring. |
| **Formula** | Directly sourced from ABS SEIFA 2021 |
| **Source** | ABS SEIFA 2021 (CC BY 4.0) |
| **Denominator** | Decile rank (1â€“10) |
| **Dimensions available** | SA2 |
| **Time granularity** | 2021 Census-based (updated every 5 years) |
| **Geographic granularity** | SA2 |
| **Known limitations** | **CRITICAL: SEIFA is an AREA-LEVEL index  -  it measures the socioeconomic characteristics of the SA2 population in aggregate. It MUST NOT be used to infer the socioeconomic characteristics of any individual or sub-group within the SA2. It is used here solely as contextual information for geographic prioritisation.** SEIFA 2021 is based on the 2021 Census and may not reflect current conditions (5 years between updates). |
| **Epistemic label** | `[VERIFIED FACT]` from ABS; use as individual-level measure is `[PROHIBITED]` |

---

### KPI-021: Composite Opportunity Score

| Field | Value |
|---|---|
| **Name** | Opportunity Score |
| **Definition** | A composite index ranging 0â€“100 indicating the relative priority of an SA2 for cricket infrastructure or program investment, based on: (1) youth population density, (2) facility access ratio (inverse of KPI-018), and (3) socioeconomic context (IEO decile). Higher scores indicate higher relative opportunity. |
| **Formula** | `opportunity_score = w1 Ã- normalised_youth_density + w2 Ã- normalised_inverse_facility_ratio + w3 Ã- normalised_ieo_disadvantage_component` where: w1 = 0.4, w2 = 0.4, w3 = 0.2; all components normalised to [0, 1] using min-max scaling across all Victorian SA2s |
| **Source** | Derived from KPI-017, KPI-018, KPI-020 |
| **Denominator** | Min-max normalised across Victorian SA2 range |
| **Dimensions available** | SA2 |
| **Time granularity** | Point-in-time (recalculated with each pipeline run) |
| **Geographic granularity** | SA2 (Victoria only) |
| **Known limitations** | **CRITICAL: This is a [PROXY MEASURE] and research hypothesis, not a validated measure of unmet demand. The weights (0.4, 0.4, 0.2) are analytically informed but not empirically validated. Component weights should be treated as configurable parameters subject to sensitivity analysis. The score measures relative physical accessibility context  -  it does NOT measure: active program gaps, participant preferences, population interest in cricket, transport accessibility, or facility quality. Must be labelled explicitly as an opportunity proxy in all visualisations.** |
| **Epistemic label** | `[PROXY MEASURE]`  -  composite research construct, explicitly not a confirmed demand metric |

---

## Module 4  -  Data Quality Observatory KPIs

### KPI-022: Validation Pass Rate

| Field | Value |
|---|---|
| **Name** | Validation Pass Rate (%) |
| **Definition** | Percentage of Pandera validation rules that pass for a given dataset in a given pipeline run |
| **Formula** | `passed_rules[dataset, run] / total_rules[dataset] * 100` |
| **Source** | Pipeline validation metadata (generated by scripts/validate_pipeline.py) |
| **Denominator** | Total validation rules defined for dataset |
| **Dimensions available** | Dataset, Pipeline run date |
| **Time granularity** | Per pipeline run |
| **Geographic granularity** | N/A |
| **Known limitations** | A high pass rate does not mean data is correct  -  only that it conforms to defined schema rules |
| **Epistemic label** | `[DERIVED]` from pipeline outputs |

---

### KPI-023: Source Recency (Days Since Publication)

| Field | Value |
|---|---|
| **Name** | Source Data Recency (days since publication) |
| **Definition** | Number of days between a source dataset's publication date and the current pipeline run date |
| **Formula** | `pipeline_run_date - source_publication_date` (in days) |
| **Source** | Dataset metadata (maintained manually in data_sources.csv) |
| **Denominator** | None |
| **Dimensions available** | Dataset |
| **Time granularity** | Per pipeline run |
| **Geographic granularity** | N/A |
| **Known limitations** | Publication date is the date CA/ABS/ASC released the data, not necessarily when the underlying data was collected; recency concern is flagged for DataVic (August 2020, ~6 years) and ACT state reports (2021-22, ~3 years) |
| **Epistemic label** | `[VERIFIED FACT]` for publication dates |

---

### KPI-024: SA2 Geographic Join Coverage

| Field | Value |
|---|---|
| **Name** | SA2 Geographic Join Coverage (%) |
| **Definition** | Percentage of Victorian SA2s that successfully matched between the facility point-in-polygon join and the ABS boundary shapefile |
| **Formula** | `matched_sa2s / total_vic_sa2s * 100` |
| **Source** | Pipeline join metadata |
| **Denominator** | Total Victorian SA2s (496 as of 2021 boundary release) |
| **Dimensions available** | Per pipeline run |
| **Time granularity** | Per pipeline run |
| **Geographic granularity** | N/A (overall Victoria) |
| **Known limitations** | WS5 research test achieved 99.6% match rate  -  expected production rate is similar; unmatched SA2s may be water bodies, industrial areas, or very remote regions |
| **Epistemic label** | `[VERIFIED FACT]` from pipeline |

---

### KPI-025: Data Discrepancy Count

| Field | Value |
|---|---|
| **Name** | Flagged Data Discrepancies |
| **Definition** | Count of data values that fail cross-source reconciliation checks (e.g. a state total in census_timeseries.csv that does not sum to the stated national total; a source-defined discrepancy noted in the verification research) |
| **Formula** | `COUNT(discrepancy_flags)` where discrepancy flags are defined in the validation rules |
| **Source** | Pipeline validation metadata; initial discrepancies documented in ws1-census-verification.md (8 discrepancies) |
| **Denominator** | None |
| **Dimensions available** | Dataset, Season, Discrepancy type |
| **Time granularity** | Per pipeline run |
| **Geographic granularity** | N/A |
| **Known limitations** | Discrepancy count depends on the completeness of the cross-source rules defined  -  an absence of flagged discrepancies does not guarantee data correctness |
| **Epistemic label** | `[DERIVED]` from pipeline |

---

## Cross-Module KPIs

### KPI-026: 2027 Strategic Target Progress by Gender (Women+Girls)

| Field | Value |
|---|---|
| **Name** | Women+Girls Progress Toward 2027 Target |
| **Definition** | Women+girls registered participants as percentage of CA's published 300,000 women+girls 2027 target. **Subject to series break caveat.** |
| **Formula** | `registered_women_girls[season] / 300000 * 100` |
| **Source** | KPI-006 (numerator), CA "Where the Game Grows" strategy (target) |
| **Denominator** | 300,000 (CA published 2027 women+girls target) |
| **Dimensions available** | Season |
| **Time granularity** | Annual |
| **Geographic granularity** | National |
| **Known limitations** | The 2022-23 to 2023-24 series break means this KPI cannot show a continuous trend. Must be presented as two sub-series. The definition change means the same woman may be counted differently across the break. |
| **Epistemic label** | `[DERIVED]` subject to `[PROXY MEASURE]` caveat for cross-break comparisons |

---

## Explicitly Excluded Metrics

The following metrics will NOT be computed by CricketAtlas. They are listed here to prevent scope creep and to document analytical limitations explicitly.

| Excluded Metric | Reason Excluded |
|---|---|
| **Individual player retention rate** | No individual-level longitudinal registration data available publicly. Would require PlayHQ player IDs across seasons. |
| **Blast-to-club conversion rate** | No individual-level pathway data. The aggregate coincidence of Blast growth and junior club decline is a [HYPOTHESIS], not a calculable rate. |
| **Individual acquisition rate** | Cannot be derived from aggregate participation counts. Aggregate growth â‰  individual acquisition. |
| **Active program supply** | Play Cricket program finder is not publicly accessible as a bulk dataset. No confirmed current program list is available. |
| **Cultural/CALD participation rates** | ABS Census does not provide cultural background at SA2 level in a usable public format; AusPlay does not provide CALD-specific estimates publicly. |
| **State-level AusPlay sub-national estimates** | Sample sizes too small for statistical reliability; presented with explicit caveats if shown at all. |
| **Facility quality or condition scores** | Not available in OSM or DataVic data. |
| **Transport accessibility to facilities** | Would require public transport routing data; outside current scope. |
| **Program effectiveness (ROI per program)** | No program spend data publicly available. |

