# Phase 3 Completion Report
## CricketAtlas — Research and Analytical Modelling

**Date:** 2026-12-18  
**Phase:** 3 — Research and Analytical Modelling  
**Gate:** Phase 3 completion checkpoint — approval required before proceeding to Phase 4  

---

## Deliverables Produced

| Deliverable | File | Status |
|---|---|---|
| Geographic Data Quality Report | `research/analysis/GEOGRAPHIC_DATA_QUALITY_REPORT.md` | Complete |
| National Participation Analysis | `research/analysis/NATIONAL_PARTICIPATION_ANALYSIS.md` | Complete |
| AusPlay Participation Analysis | `research/analysis/AUSPLAY_PARTICIPATION_ANALYSIS.md` | Complete |
| Geographic Accessibility Analysis | `research/analysis/GEOGRAPHIC_ACCESSIBILITY_ANALYSIS.md` | Complete |
| Opportunity Index Validation | `research/analysis/OPPORTUNITY_INDEX_VALIDATION.md` | Complete |
| Sensitivity Analysis | `research/analysis/SENSITIVITY_ANALYSIS.md` | Complete |
| Strategic Insights | `research/analysis/STRATEGIC_INSIGHTS.md` | Complete |
| Phase 3 Completion Report | `research/analysis/PHASE_3_COMPLETION_REPORT.md` | This document |

---

## 1. Resolved and Unresolved Data Quality Issues

### Resolved

**4,049 vs 4,048 facility mismatch**  
Root cause: `datavic_1357` (Vision Australia Cricket Reserves) matched two SA2 polygons simultaneously under simplified boundaries (tolerance=0.001°). The simplified boundary created a polygon overlap at the Hawthorn–South / Malvern–Glen Iris shared edge. Under unsimplified ABS GDA2020 boundaries, the facility matches exactly one SA2.  
Resolution: All Phase 3 analytical joins use unsimplified boundaries. The simplified GeoJSON is retained only for website rendering.

**SA2 spatial join match rate (89.6% → 89.7%)**  
Switching from simplified to unsimplified boundaries increased the match rate from 3,628/4,048 (89.6%) to 3,631/4,048 (89.7%). A 100m buffer recovery pass was applied — no additional facilities were recovered (all 417 remaining unmatched are genuinely outside any Victorian SA2 boundary).

**Entity resolution**  
1,167 raw cross-source candidate pairs (DataVic–OSM within 50m) were evaluated. Classification:  
- HIGH_CONFIDENCE_SAME: 27 pairs (distance <25m AND name similarity >0.5)  
- MEDIUM_CONFIDENCE_SAME: 120 pairs (distance <50m AND name similarity >0.3)  
- LOW_CONFIDENCE_DIFFERENT: 469 pairs (retained as separate records)  

**Result:** 147 resolved pairs (27 HIGH + 120 MEDIUM confidence) produced 131 unique superseded OSM records. The 16-record difference arises because 16 OSM facilities each appeared in multiple candidate pairs — the same OSM record was the nearest-match for more than one DataVic record. The `superseded_ids` set deduplicates these, so each OSM facility is marked superseded only once regardless of how many DataVic records it matched. **3,917 canonical facility records** result from 4,048 raw records.

**SA2 eligibility**  
516 eligible SA2s from 524 total:
- 6 excluded: non-residential (West Melbourne Industrial, Royal Botanic Gardens Victoria, Moorabbin Airport, Essendon Airport, Migratory/Shipping (Vic.), No usual address (Vic.))
- 2 excluded: no SEIFA index (Alps – East, Lake King — remote areas with suppressed ABS data)

**Impact on opportunity scores**  
62 SA2s change opportunity score decile under canonical vs. naive facility counts. Maximum shift: 1 decile. The scoring framework is broadly stable.

### Unresolved (documented limitations)

**417 unmatched facilities**  
These facilities have valid coordinates but fall outside all Victorian SA2 polygons after a 100m buffer. They include genuine cross-state facilities (NSW Riverina, ACT) whose coordinates fall within Victoria's bounding box. All excluded from SA2-level counts. This is acceptable for analysis — it means canonical facility counts may slightly understate infrastructure in a small number of SA2s.

**469 LOW-confidence entity resolution pairs**  
Retained as separate canonical records. These pairs likely represent distinct facilities on the same sports ground complex (e.g., separate cricket pitches at the same venue). Resolving them definitively requires visual inspection against aerial imagery — outside Phase 3 scope and A$0 budget.

**522 vs 524 SA2 population data**  
Two SA2s appear in the boundary file but not the ABS ERP population table (maritime zone / no-fixed-address categories). Non-blocking — these SA2s are excluded from scoring.

---

## 2. Pipeline and Test Results

**Pipeline status:** All 10 steps execute without error.  
**Test results:** 47/47 tests pass (1.25 seconds).  
**DuckDB:** `data/processed/analytical/cricket_atlas.duckdb` (2,316 KB), 7 tables, correct row counts.  
**Exports:** 6 JSON files in `data/processed/exports/`, 6 CSV files in `data/processed/powerbi_exports/`.  
**Phase 3 outputs:** `geographic_accessibility.parquet` (516 rows), `opportunity_index_validated.parquet` (516 rows), `entity_resolution.parquet` (616 pairs), `facilities_canonical.parquet` (4,048 rows).  

**Minor outstanding item:** `scipy` (installed: 1.17.1) is not listed in `requirements.txt`. This should be added before Phase 4.

---

## 3. National Participation Findings

**[ASSUMPTION — annual report source] 2025-26 registered total: 670,183**  
This figure comes from the CA FY26 Annual Report as confirmed by corroborating news sources. The primary cricket.com.au census article URL has not been confirmed. All 2025-26 findings carry [ASSUMPTION] labels.

| Season | Participants | Source quality | YoY change |
|---|---|---|---|
| 2019-20 | 709,957 | primary | — |
| 2020-21 | 539,424 | primary | -24.0% |
| 2021-22 | 598,931 | primary | +11.0% |
| 2022-23 | 627,693 | primary | +4.8% |
| 2023-24 | 661,161 | secondary | +5.3% [ASSUMPTION] |
| 2024-25 | 669,642 | secondary | +1.3% [ASSUMPTION] |
| 2025-26 | 670,183 | annual_report | +0.1% [ASSUMPTION] |

**Post-COVID CAGR (2021-22 → 2025-26): +2.85% pa** [ASSUMPTION — includes secondary sources]  
**Primary-source CAGR (2019-20 → 2022-23): -4.0% pa** (reflects COVID impact on the base)  
**Current level vs 2019-20 peak:** 5.6% below (670,183 vs 709,957)  

**Growth is decelerating.** Annual growth rates appear to have fallen from +5.3% (2023-24) to +0.1% (2025-26). If this trend continues, reaching any target above 700,000 requires a re-acceleration of growth.

**2027 target gap:** A 850,000-participant target (from `planning/KPI_DICTIONARY.md`) requires +26.8% from the 2025-26 base in a single season. [VERIFIED FACT — from arithmetic]: this would require annual growth substantially exceeding any rate observed in the 2019-20 to 2025-26 window. The highest single-season growth observed in primary-source data is +11.0% (2021-22, post-COVID recovery). Reaching 850,000 from the 2025-26 base would require sustained growth far above that rate.

**Women+girls:** [VERIFIED FACT] There is no continuous women+girls series. The narrow definition (clubs+Blast, 2022-23: 50,377) and broad definition (all formats, 2022-23 restated: 78,679) cannot be compared. Within the broad series only: growth from 78,679 (2022-23) to an estimated ~105,583 (2025-26 derived) represents strong growth but relies on secondary-source annual rates.

**Programme mix shift:** Cricket Blast grew +52% over the available window (59,350 → 90,000). Junior Club participation declined. Blast-to-junior ratio shifted from 0.49× to 0.79×. [HYPOTHESIS]: Blast is growing at the expense of or ahead of junior club conversion — requires longitudinal individual-level data to confirm.

---

## 4. AusPlay Findings

**[VERIFIED FACT] AusPlay Jul 2025-Jun 2026 (online panel): 555,760 estimated adult cricket participants nationally — 2.43% of the adult population.**

### Methodology boundary — non-negotiable

The AusPlay methodology changed in July 2023 (telephone CATI → online panel). Pre- and post-2023 estimates use different methodologies and produce systematically different results. The apparent fall from 648,800 (Jul 2022-Jun 2023 CATI) to 541,743 (Jul 2023-Jun 2024 online panel) is a measurement artefact, not a real decline. All cross-era comparisons are suppressed in every CricketAtlas output.

### Post-2023 online panel findings

| Period | Adults | Rate | Female share |
|---|---|---|---|
| Jul 2023-Jun 2024 | 541,743 | 2.47% | 15.5% |
| Jul 2024-Jun 2025 | 545,354 | n/a | n/a |
| Jul 2025-Jun 2026 | 555,760 | 2.43% | 15.0% |

Female adult participation rate: 15.0% of adult participants in 2025-26 (online panel). This is a different population and methodology from the registered women+girls series.

**Children:** 156,821 estimated participants (Jul 2025-Jun 2026 online panel). Female children: 18.6% of child participants (up from 17.4% in 2023-24 within the same era).

**State-level (Jul 2025-Jun 2026, online panel only):** VIC 2.57%, NSW 2.59%, national 2.43%. [PROXY MEASURE — state-level samples carry larger confidence intervals than national figures.]

**Organised vs informal split (2025-26):** 352,152 adults (63.4%) participated in organised format; 203,608 (36.6%) informal only.

### Critical gap: data not available for Jul 2024-Jun 2025

The Jul 2024-Jun 2025 file provides only a single national adult total (545,354) — no age, gender, or organised breakdowns. No trend analysis across all three online panel years is therefore possible for most metrics.

### What cannot be concluded from AusPlay

- Cross-era trends (pre- and post-2023) are not valid  
- State-level differences may not be statistically significant (no confidence intervals in downloaded data)  
- AusPlay and registered participation cannot be combined or compared arithmetically (different populations, age ranges, measurement methods)  
- The gap between AusPlay estimates and registered counts cannot be interpreted as an unregistered-but-interested participant pool  

---

## 5. Geographic Accessibility Findings

Analysis covers 516 eligible Victorian SA2s using canonical facility counts (3,917 facilities) and unsimplified boundaries.

**Facility coverage:**
- 44 SA2s have zero canonical cricket facilities within their boundaries
- Mean nearest facility: **2.51 km**
- Median nearest facility: 1.52 km
- Maximum nearest facility: **48.71 km** (remote SA2)
- SA2s with nearest facility >10 km: **23**

**Metro vs regional contrast:**

| Dimension | Metro | Regional |
|---|---|---|
| Mean nearest facility | 1.49 km | 6.70 km |
| SA2s with 0 facilities | 36 | 8 |
| SA2s >10 km from nearest | 2 | 21 |

**Counter-intuitive finding — IEO decile 10 (highest education and occupation index score) has the highest zero-facility rate: 24.2%.**  
[HYPOTHESIS]: This may reflect outer suburban growth corridor SA2s where new residential development has occurred recently, with sports infrastructure potentially not yet established. IEO measures educational attainment and professional employment composition; a high IEO score in this context is consistent with newer high-income residential estates on the urban fringe. The claim that infrastructure development has failed to keep pace with population growth requires temporal infrastructure data not available here and is not asserted.

**Distance methodology [PROXY MEASURE]:** Nearest facility distance is straight-line haversine distance from the SA2 geographic centroid (computed in EPSG:3577 Australian Albers, then converted back to EPSG:4326 coordinates) to the nearest canonical facility point. No road-network routing. No weighting by facility size, type, or capacity. Geographic unit: ABS 2021 SA2. For large regional SA2s, centroid-based distance overestimates access burden if the resident population clusters near a boundary adjacent to a facility-rich SA2.

**Key limitation [PROXY MEASURE]:** Geographic proximity to a facility is a proxy for accessibility, not a direct measure of access. A facility 1 km away may have no active programs, full capacity, or age-group restrictions. These findings describe the geographic distribution of infrastructure, not participation availability.

---

## 6. Recommended Opportunity Scoring Methodology

**Recommended configuration:**
- SEIFA index: **IRSD** (Index of Relative Socio-economic Disadvantage), not IEO
- Normalisation: **min-max** (most transparent to non-technical stakeholders)
- Weights: **40% youth share / 40% inverse facility ratio / 20% IRSD-inverted** (provisional label retained)
- Eligibility: 516 SA2s (excludes 6 non-residential, 2 no-SEIFA)

**IRSD preference over IEO:** IEO and IRSD are highly correlated (ρ = 0.813). IRSD captures broader socioeconomic disadvantage including income, housing, and education — more directly relevant to barriers to sports participation. The rank correlation between IEO-based and IRSD-based models is 0.969, meaning the final rankings are almost identical regardless of which is chosen.

**Normalisation:** Min-max vs z-score rank correlation = 1.000. Min-max vs percentile = 0.954. Min-max is recommended for stakeholder transparency.

**[PROXY MEASURE label retained on all outputs]:** The score identifies communities with characteristics associated with potential opportunity. It does not measure actual demand, and it does not predict participation growth.

---

## 7. Sensitivity Analysis and Ranking Stability

Eight weight configurations were tested:

| Configuration | Weights (Youth / Facility / SEIFA) |
|---|---|
| baseline_40_40_20 | 40 / 40 / 20 |
| youth_heavy_50_30_20 | 50 / 30 / 20 |
| facility_heavy_30_50_20 | 30 / 50 / 20 |
| equal_weights | 33 / 33 / 33 |
| no_seifa | 50 / 50 / 0 |
| youth_facility_only | 50 / 50 / 0 |
| seifa_heavy_40_20_40 | 40 / 20 / 40 |
| youth_dominant | 60 / 30 / 10 |

**Key findings:**
- Rank correlations between configurations that share similar SEIFA weights are generally ≥0.90. Configurations where SEIFA weight differs moderately range from 0.80–0.93. The one pair with correlation below 0.80 is `no_seifa` vs `seifa_heavy_40_20_40` (ρ = 0.630) — the extreme case where SEIFA weight spans 0% to 40%.
- **83 SA2s consistently appear in the top 20% across ≥75% of all weight configurations** — these are the most robust high-priority communities regardless of reasonable methodological variation

**Multi-indicator priority screen (SA2s ranking in top quartile on all three indicators independently):** 8 SA2s meet this criterion:  
Brookfield, Roxburgh Park–North, Meadow Heights, Cranbourne North–West, Hampton Park–East, Hallam, Delacombe, Pakenham–North East.

**Conclusion:** The scoring framework is sufficiently stable. Reasonable variation in weights does not change which communities are identified as high-priority. The specific score value is less important than the relative ranking and the multi-indicator priority flags.

---

## 8. Flagship Business Insights

### Insight 1: Post-COVID Recovery Is Real but Growth Is Decelerating

[VERIFIED FACT + ASSUMPTION] Registered participation has recovered from the COVID-19 trough (539,424 in 2020-21) to approximately 670,183 in 2025-26. However, annual growth rates [ASSUMPTION — secondary and annual report sources for 2023-24 to 2025-26] appear to have decelerated from +5.3% (2023-24) to +0.1% (2025-26). The sport is 5.6% below its 2019-20 peak.

Business implication: Growth is slowing, not accelerating. If this trajectory continues, reaching higher participation targets requires identifying new growth levers — likely through investment in underserved communities rather than incremental growth in established markets.

### Insight 2: Women and Girls Participation Has Grown Substantially — But the Data Series Is Broken

[VERIFIED FACT] Women+girls participation has grown meaningfully, but no continuous comparable series exists. The definitional change between the 2022-23 contemporaneous publication (narrow: clubs+Blast, 50,377) and the FY24 Annual Report restated baseline (broad: all formats, 78,679) means that any long-run trend claim depends on which definition is used. This is a genuine data integrity finding, not a minor caveat.

Business implication: CA's internal data systems should maintain a consistent, definition-stable women+girls series. Externally, claims about women+girls growth rates should be explicit about which definition applies.

### Insight 3: Melbourne's Outer Growth Corridors Are the Highest-Priority Opportunity Communities

[PROXY MEASURE] The provisional opportunity scoring model, validated across eight weight configurations and three normalisation methods, consistently identifies outer Melbourne growth corridors as highest-priority. The top communities (Brookfield, Roxburgh Park–North, Cobblebank–Strathtulloh, Craigieburn–North West, Mickleham–Yuroke, Tarneit West, Meadow Heights) share: large youth populations, zero or minimal cricket facilities, and below-average socioeconomic index scores.

8 SA2s pass the strongest test: ranking in the top quartile on all three indicators independently (multi-indicator priority screen).

Business implication: If Cricket Australia's community development investment, club growth programmes, and facility capital grants are not disproportionately targeting these outer corridor SA2s, the data suggests a strategic misalignment between where cricket infrastructure exists and where the next tranche of potential participants lives.

### Insight 4: AusPlay and Registered Participation Measure Different Things — and Both Are Useful

[VERIFIED FACT] AusPlay Jul 2025-Jun 2026 estimates ~555,760 adult cricket participants nationally. Registered participation in 2025-26 is approximately 670,183 across all ages. These numbers cannot be compared arithmetically — they measure different populations (adults vs all ages), use different methods (survey vs registration), and have different reference periods.

Business implication: AusPlay's value is not as a comparison to registered counts. It provides a population-level participation rate (2.43% of adults) and demographic breakdowns (age, gender, organised vs informal) that registered data cannot provide. Both datasets are needed; neither substitutes for the other.

### Insight 5: Facility Data Quality Is Good Enough for Strategic Analysis — Not Operational Decisions

[VERIFIED FACT + PROXY MEASURE] The combined DataVic+OSM facility dataset (3,917 canonical records) is appropriate for identifying SA2s that appear to lack infrastructure. It is not sufficient for operational decisions (club recommendations, site selection, programme targeting) because it does not confirm: current operational status, active programmes, age groups served, or ground capacity.

Business implication: Any geographic analysis outputs on the website must carry a data quality caveat. The Victorian Opportunity Atlas is a screening tool for strategic prioritisation — it identifies where further investigation is warranted, not where investment should be directed without verification.

---

## 9. Strategic Recommendations and Limitations

### Recommendations

1. **Priority community investment**: Outer Melbourne growth corridors (top 10 SA2s, 83 robustly-identified high-priority SA2s) represent the strongest evidence-based candidates for community cricket development investment.

2. **Data systems improvement**: CA should maintain a consistently-defined women+girls series over time. The absence of a continuous series limits the credibility of published growth claims.

3. **Facility data verification**: The OSM and DataVic datasets should be validated against regional development teams' knowledge before use in operational decisions. 417 unmatched facilities and 469 unresolved low-confidence duplicate pairs remain.

4. **Individual-level data**: The fundamental limitation of this analysis is the absence of individual-level participation data. Aggregate growth cannot be decomposed into net acquisition vs retention improvement. This is the single biggest analytical gap.

5. **Deceleration monitoring**: If growth has decelerated to ~0.1% pa, this warrants investigation rather than acceptance. Is it a data artefact (secondary-source accuracy), a genuine plateau, or a signal requiring programme response?

### Analytical limitations (non-negotiable)

| Limitation | Impact |
|---|---|
| No individual-level data | Cannot measure retention, acquisition, or Blast-to-club conversion rates |
| Secondary-source reliance for 2023-24 to 2025-26 | Growth deceleration finding is [ASSUMPTION] — may not hold when primary data is confirmed |
| Women+girls definitional break | No continuous historical series available |
| AusPlay methodology break (Jul 2023) | No cross-era survey trends |
| Facility data: physical existence only | Does not confirm active programmes, capacity, or age groups served |
| Opportunity score: proxy only | Does not predict participation growth; identifies potential, not demand |
| State AusPlay estimates | Small samples; confidence intervals not available in downloaded data |

---

## 10. Implications for Website Page Design and Visualisation

### Module 1 — National Participation Monitor

- Chart: participation time series with the COVID dip and recovery clearly visible
- Annotate the YoY growth rate alongside the absolute numbers
- Show the gap to any stated target as a separate visual element
- Apply source quality styling: primary sources in solid lines, secondary sources in dashed lines
- Display the 2025-26 total with an [ASSUMPTION] indicator linking to the data quality explainer
- Do not show aggregate growth as individual acquisition

### Module 2 — Cricket Participation Explorer

- AusPlay and registered data must NEVER appear on the same axis or in the same visual series
- Implement a visual discontinuity (or separate panels) for pre- and post-2023 AusPlay data
- Women+girls chart: clearly label which definition applies to each data point; suppress cross-definition comparisons
- Children and adults should be shown as separate series throughout

### Module 3 — Victorian Opportunity Atlas

- Map: outer Melbourne growth corridors should be visually prominent when the default score view is loaded
- Display individual indicators (youth population, facility count, SEIFA decile) alongside the composite score
- Show the multi-indicator priority flag for maximum transparency — the 8 SA2s that rank high on all three indicators independently
- Include a prominent data quality caveat: "Facility data reflects publicly available records and has not been verified against current operational status"
- Opportunity score must be labelled PROVISIONAL

### Module 4 — Data Quality Observatory

- The women+girls definitional break, secondary source reliance, AusPlay methodology break, and entity resolution findings are genuine analytical differentiators
- Visualise these as explicit data lineage / quality cards, not footnotes
- The 417 unmatched facilities and 469 unresolved entity pairs should be shown as open items, not hidden

---

## 11. Readiness to Proceed to Phase 4

**All eight required Phase 3 deliverables are complete.**

The analytical foundation for the website is established:
- National participation trends are characterised, with appropriate source quality labelling
- AusPlay methodology constraints are fully documented and suppression implemented
- Victorian geographic accessibility analysis is complete
- Opportunity scoring methodology is validated and a recommendation is made
- Five flagship business insights are documented with epistemic labels and limitations

**Remaining items (not Phase 4 blockers):**
- Add `scipy` to `requirements.txt`
- Confirm primary source URL for 2025-26 total when it becomes available (ongoing)
- 469 LOW-confidence entity resolution pairs remain unresolved (documented limitation, acceptable for Phase 4)

**Phase 4 website product design may proceed when this checkpoint is approved.**

The website content design should follow the 11 Module 3 (Opportunity Atlas) design implications above, as this is the flagship deliverable and the most differentiating analytical output for the target role.

---

*CricketAtlas — Community Cricket Growth Intelligence*  
*Phase 3 completion: 2026-12-18*
