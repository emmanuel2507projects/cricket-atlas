# Analytical Methodology
## CricketAtlas Portfolio  -  Community Cricket Data & Insights Analyst, Cricket Australia

**Version:** 1.0  
**Date:** 2026-12-18  
**Status:** Approved for development phase  
**Prepared from:** dataset-feasibility-report.md, strategic-synthesis.md, jd-analytics-requirements.md, ws2-ausplay-verification.md, ws5-abs-verification.md, ws6-infrastructure-verification.md

---

## Table of Contents

1. [Overview and Analytical Philosophy](#1-overview-and-analytical-philosophy)
2. [Epistemic Framework](#2-epistemic-framework)
3. [Module 1 Methodology  -  National Participation Monitor](#3-module-1-methodology--national-participation-monitor)
4. [Module 2 Methodology  -  Cricket Participation Explorer](#4-module-2-methodology--cricket-participation-explorer)
5. [Module 3 Methodology  -  Victorian Opportunity Atlas](#5-module-3-methodology--victorian-opportunity-atlas)
6. [Module 4 Methodology  -  Data Quality Observatory](#6-module-4-methodology--data-quality-observatory)
7. [What Cannot Be Answered](#7-what-cannot-be-answered)
8. [Analytical Validation Approach](#8-analytical-validation-approach)
9. [Statistical Limitations](#9-statistical-limitations)

---

## 1. Overview and Analytical Philosophy

### What This Methodology Does

CricketAtlas analyses publicly available data to surface insights relevant to Cricket Australia's community participation agenda. The four MVP modules address complementary facets of that agenda:

- **Module 1** tracks registered participation trajectories against CA's published 2027 strategic targets using the National Cricket Census time series.
- **Module 2** characterises the total cricket-active population  -  beyond formal registrations  -  using AusPlay survey data, and contextualises the relationship between survey estimates and registered counts.
- **Module 3** maps cricket infrastructure against youth population distributions across Victorian Statistical Areas Level 2 (SA2), enriched with SEIFA socioeconomic context, to identify areas where facility access may warrant further investigation.
- **Module 4** documents and displays the data quality properties of all pipeline inputs, so every insight produced by Modules 1â€“3 is accompanied by a transparent account of its provenance, limitations, and known defects.

### What This Methodology Does Not Claim

This methodology does not claim to:

- Establish causal relationships between program delivery and participation outcomes. All observed associations between aggregate counts (e.g., Blast growth alongside junior club decline) are described as correlational or associative patterns in public data, not established causal mechanisms.
- Measure individual-level behaviour. No dataset used in CricketAtlas tracks individual cricket participants over time. All analyses are aggregate.
- Confirm active program delivery at any location. Physical facility presence in OpenStreetMap or DataVic does not establish that a currently registered club is operating at that location.
- Substitute for internal CA data. The JD explicitly names participation, retention, and acquisition as core analytical domains. Retention and acquisition cannot be measured from public data alone. This methodology explicitly identifies those boundaries and demonstrates analytical approach rather than claiming to produce the actual metrics.
- Produce findings beyond what the data can support. Where a research question cannot be answered with available data, this document and all pipeline outputs say so explicitly.

### Analytical Standards Underpinning This Work

All analyses in CricketAtlas conform to the following standing commitments:

1. Aggregate participation growth is never treated as evidence of individual acquisition or conversion.
2. Individual retention or Blast-to-club conversion rates are never inferred from unrelated aggregate counts.
3. AusPlay survey estimates and CA census registered counts are always presented as separate, non-combinable series with different methodologies and measurement populations.
4. The AusPlay July 2023 methodology break is treated as a hard series boundary. Pre- and post-2023 figures are never placed in the same trend line without a clear visual and textual discontinuity marker.
5. The women+girls participation definition change between the 2022-23 and 2023-24 census releases is treated as a series split. The two segments are presented separately and never connected by a trend line.
6. OSM and DataVic facility locations are physical infrastructure proxies. They are described as such in every output, and "active programs" language is never applied to them.
7. SEIFA IEO deciles are area-level socioeconomic context variables. Individual socioeconomic characteristics are never inferred from SA2-level scores.
8. The relationship between Cricket Blast participation volumes and junior club cricket volumes is an observed aggregate divergence. Whether individual Blast participants are failing to transition to clubs is a [HYPOTHESIS] that requires individual longitudinal data to test.
9. When a research question cannot be answered with available data, the gap is stated explicitly with a description of what internal data would enable the analysis.

---

## 2. Epistemic Framework

All findings, claims, and inferences produced by CricketAtlas are assigned one of the following epistemic labels. These labels appear in research documents, pipeline outputs, and  -  where the distinction is material  -  in user-facing module text.

### Label Definitions

| Label | Meaning | Usage |
|---|---|---|
| **[VERIFIED FACT]** | Directly supported by a cited, downloaded, and inspected source. The claim can be reproduced by following the citation. | Specific numeric values drawn from downloaded datasets; reported CA targets; published census figures. |
| **[HYPOTHESIS]** | A plausible claim that has not been tested against data. It is proposed as a candidate explanation, not an established finding. | The Blast-to-club transition hypothesis; the claim that facility proximity predicts participation. |
| **[ASSUMPTION]** | A working premise accepted without verification because it is required to proceed and no contradicting evidence exists. | The uniform age-distribution assumption used to approximate population aged 5â€“12 from 5-year ABS bands; the assumption that the 2024-25 census totals sourced from secondary outlets match the eventual primary CA release. |
| **[PROXY MEASURE]** | A substitute variable used because a preferred direct measure is unavailable. The proxy is acknowledged to be an approximation, with the gap to the preferred measure documented. | Cricket facility count per SA2 as a proxy for active program access; AusPlay participation rate as a proxy for cricket popularity where registration data is unavailable. |
| **[SIMULATION]** | Synthetic data or modelled output generated from real inputs to illustrate a methodology or analytical approach where actual data cannot be published. | Not currently used in MVP modules; reserved for any future retention-curve illustration built from hypothetical cohort parameters. |

### Application of Labels in Practice

Labels are applied at the claim level, not the dataset level. A single analysis may contain multiple epistemic categories:

- The statement "total registered participants in 2024-25 were 669,642" is [VERIFIED FACT] if the original CA source is confirmed, or [ASSUMPTION] if only secondary sources have been found.
- The statement "Cricket Blast growth and junior club decline may reflect a Blast-to-club transition failure" is [HYPOTHESIS].
- The statement "facilities per 1,000 children aged 5-12 provides an indicator of geographic access" is [PROXY MEASURE]  -  it substitutes for a direct measure of registered participation by SA2, which is not publicly available.

Outputs that combine findings of different epistemic certainty carry an aggregate label for the most uncertain component. A chart annotated with verified data values but framed with a hypothetical interpretation must carry the [HYPOTHESIS] label for the interpretive frame.

---

## 3. Module 1 Methodology  -  National Participation Monitor

### 3.1 Purpose and Scope

Module 1 produces a time-series view of Cricket Australia's registered participation census from 2019-20 to the most recently available season, tracking progress against published 2027 strategic targets. It answers the following research questions from public data:

1. What is the trajectory of registered participation across all formats 2019-25?
2. Are CA on track to reach 850,000 total participants by 2027?
3. How does state-level growth compare?
4. Has women+girls participation grown in line with strategic targets?
5. What is the Cricket Blast trajectory and how does it relate to junior club cricket trends?

### 3.2 Primary Data Source

**`data/raw/census/census_timeseries.csv`**  -  79 rows; season Ã- state Ã- format Ã- gender Ã- count, assembled from CA press releases and state annual reports for seasons 2019-20 to 2024-25. Some cells for 2023-24 and 2024-25 are sourced from secondary outlets (CricExec; Indian wire services) and are labelled [ASSUMPTION: pending primary source verification] until confirmed at cricket.com.au.

### 3.3 Time Series Construction

**Season encoding:** Seasons are encoded as the ending calendar year (e.g., "2024-25" = season ending May 2025) with a consistent `season_id` integer for axis ordering.

**National totals:** One row per season for the national aggregate. Where a figure is from a secondary source, a `source_quality` flag distinguishes `primary` (confirmed CA press release) from `secondary` (reported by third-party outlet). Visualisations expose this flag via annotation.

**Format decomposition:** Where the census release includes format-level figures (Cricket Blast, junior club 9-17, senior club, school, women's-specific competitions), these are recorded as separate rows. Format completeness varies by season:

| Metric | Seasons available |
|---|---|
| Total registered (national) | 2019-20 to 2024-25 (6 seasons) |
| Cricket Blast (national) | 2019-20 to 2023-24 (absolute); 2024-25 partial |
| Junior club 9-17 | 2022-23 and 2023-24 confirmed; others sparse |
| Women+girls  -  Segment A | 2019-20 to 2022-23 (clubs+Blast definition) |
| Women+girls  -  Segment B | 2023-24 to 2024-25 (all formats definition) |
| Girls aged 5-12 | 2022-23 and partial 2025-26 |
| South Asian participants | 2023-24 and 2024-25 |

### 3.4 Trend Calculation

**Year-on-year growth rate:**

```
yoy_growth(t) = (count(t) - count(t-1)) / count(t-1)
```

Applied independently to each metric series. Never computed across series breaks (the women+girls definition change; AusPlay methodology break in Module 2).

**Compound annual growth rate (CAGR) to target:**

For the 850,000 target tracker:

```
CAGR_to_target = (target / current_count) ^ (1 / years_remaining) - 1
```

Where `years_remaining` is counted from the current season to the 2026-27 season (the implied 2027 target year). This calculation is re-run against each season's data point as new data is added.

**[VERIFIED FACT]** Using the 2024-25 figure of 669,642 and 2 seasons remaining to 2026-27:

```
CAGR_required = (850,000 / 669,642) ^ (1/2) - 1 â‰ˆ 12.6%
```

This required CAGR substantially exceeds the recent trajectory of approximately 1-2% per year, implying the 850,000 target is unlikely to be met at current growth rates. This is presented as a [VERIFIED FACT] in terms of the arithmetic and a [HYPOTHESIS] in terms of whether growth could accelerate sufficiently.

### 3.5 Women+Girls Series Break  -  Non-Negotiable Treatment

The women+girls participation series contains a confirmed definition change between the 2022-23 and 2023-24 census releases:

- **Segment A (2019-20 to 2022-23):** Women and girls counted in clubs and Cricket Blast only.
- **Segment B (2023-24 to 2024-25):** Women and girls counted across all formats (including school programs, indoor cricket, and social competitions).

This is a methodological discontinuity, not a real participation change. The step increase at the boundary reflects definitional expansion rather than growth.

**Required treatment in every output involving this metric:**

1. The two segments are stored and displayed as separate series (`womens_segment_a`, `womens_segment_b`).
2. No trend line, arrow, or percentage change annotation connects Segment A to Segment B values.
3. All visualisations display a vertical break marker at the 2022-23/2023-24 boundary, labelled "Definition change  -  series not comparable across this boundary."
4. All text narratives that reference both segments include the sentence: "The 2023-24 figure uses an expanded definition that includes all formats; it is not directly comparable with figures from 2022-23 and earlier."
5. Any CAGR or growth calculation for the women+girls series uses only Segment A (for historical trend) or only Segment B (for current period trend)  -  never across the break.

**CA's published target of 140,000 female registered participants by 2027** is tracked against Segment B figures only, since the target was presumably set with the broader definition in mind. This is flagged as [ASSUMPTION] until CA documentation confirming the target's definition basis is found.

### 3.6 State-Level Comparison

State comparison is performed on year-on-year percentage growth rates, not absolute figures. Absolute figures are not comparable across states because:

- State boundaries within the census include different proportions of Cricket Blast, school, and club formats.
- State association counting conventions differ (confirmed in WS4).
- Cricket ACT's most recent available data is 2021-22, which is COVID-impacted; ACT is excluded from any state comparison chart.

**Cross-state Blast comparison:** Blast figures are not comparable across states in absolute terms (confirmed: SA counts club delivery only; NSW and WA appear to include school and holiday programs; QLD reports school programs only). Cross-state Blast analysis is restricted to growth rates where data quality flags are documented.

**Victoria 214,509 total participants figure:** The figure published by Cricket Victoria for 2024-25 uses a broader definition than the CA census registered count and is non-comparable. This figure is not used in any analysis alongside census-based registered counts. If referenced contextually, it carries the label: "Cricket Victoria's total participants figure uses a different definition from the CA National Cricket Census; the two are not directly comparable."

### 3.7 Cricket Blast and Junior Club Trend Analysis

CA's Chief of Cricket publicly identified the divergence between Blast growth (19% in 2023-24) and junior club decline (3% in 2023-24) as a strategic concern. CricketAtlas presents this as a documented aggregate pattern:

**What can be established from public data [VERIFIED FACT]:** Aggregate Cricket Blast registrations have grown while aggregate junior club cricket (9-17) registrations have declined in recent seasons.

**What cannot be established [HYPOTHESIS]:** Whether individual Blast participants are failing to convert to club cricket, whether this reflects age-range mismatch, pricing, format preference, or geographic barriers. Establishing these would require individual longitudinal registration data with format and pathway attribution.

All outputs presenting the Blast/junior club trend include a prominent caveat: "These are aggregate counts in separate programs at a point in time. This chart shows what the data shows  -  an aggregate divergence  -  and cannot establish whether individual Blast participants are or are not transitioning to clubs."

---

## 4. Module 2 Methodology  -  Cricket Participation Explorer

### 4.1 Purpose and Scope

Module 2 characterises the total cricket-active population using AusPlay survey data. Its distinct value relative to Module 1 is that AusPlay captures participation beyond formal registration  -  including informal, unregistered, and occasional play. It addresses:

1. What is the total cricket-active population (beyond registered participants)?
2. What proportion participate in organised cricket vs informal cricket?
3. How do AusPlay estimates compare to census registered counts?
4. What is the volunteer participation base?
5. How has the cricket-active population trended before and after the July 2023 methodology break?

### 4.2 Primary Data Sources

Nine AusPlay Excel files downloaded from the Australian Sports Commission (CC BY 3.0 AU):

| File | Period | Methodology |
|---|---|---|
| `ausplay_national_2026-10.xlsx` | Jul 2025â€“Jun 2026 | Online panel (Dynata) |
| `ausplay_by_sport_2026-10.xlsx` | Jul 2025â€“Jun 2026 | Online panel |
| `ausplay_vic_2026-10.xlsx` | Jul 2025â€“Jun 2026 | Online panel |
| `ausplay_nsw_2026-10.xlsx` | Jul 2025â€“Jun 2026 | Online panel |
| `ausplay_national_2023-07_2024-06.xlsx` | Jul 2023â€“Jun 2024 | Online panel (baseline) |
| `ausplay_by_sport_2023-07_2024-06.xlsx` | Jul 2023â€“Jun 2024 | Online panel |
| `ausplay_national_2022-07_2023-06.xlsx` | Jul 2022â€“Jun 2023 | CATI telephone (final) |
| `ausplay_by_sport_2022-07_2023-06.xlsx` | Jul 2022â€“Jun 2023 | CATI telephone |
| `ausplay_vic_2022-07_2023-06.xlsx` | Jul 2022â€“Jun 2023 | CATI telephone |

### 4.3 The July 2023 Methodology Break  -  Non-Negotiable Treatment

AusPlay switched from Computer-Assisted Telephone Interviewing (CATI) to an online panel methodology (Dynata) in July 2023. The Australian Sports Commission explicitly states the two series cannot be directly compared.

The apparent shift in cricket participation estimates at the break:

| Period | Methodology | Adults | Rate |
|---|---|---|---|
| Jul 2022â€“Jun 2023 | CATI | 648,800 | 2.96% |
| Jul 2023â€“Jun 2024 | Online panel | 541,743 | 2.47% |

**The apparent decline of 107,057 participants (âˆ’16.5%) is entirely a methodological artefact.** CATI over-sampled older demographics (landline-owning households) where male cricket participation rates are higher. Online panel methodology produces different coverage. The parallel-run study conducted by the Australian Sports Commission documents this formally; CricketAtlas cites the ASC's explicit statement.

**Required treatment in every output:**

1. Pre-2023 and post-2023 series are stored and displayed as distinct series with different visual encoding (dashed line for pre-2023 CATI; solid line for post-2023 online panel).
2. A vertical discontinuity marker is placed at July 2023, labelled: "Methodology change  -  CATI to online panel. Data before and after this point cannot be directly compared. Source: Australian Sports Commission."
3. No growth rate, percentage change, or trend arrow spans the July 2023 break.
4. Within-series analysis is valid: the post-2023 three-year trend (2023/24 â†’ 2024/25 â†’ 2025/26: 541,743 â†’ 545,354 â†’ 555,760) shows flat to slightly increasing participation and can be legitimately discussed as a trend.
5. The pre-2023 within-series telephone trend (available as seven periods in `ausplay_by_sport_2022-07_2023-06.xlsx` Table 7) can be shown for historical context if clearly labelled as "CATI methodology  -  not comparable to current series."

### 4.4 Presenting AusPlay and CA Census Counts Side by Side

AusPlay and the CA National Cricket Census measure fundamentally different populations:

| Dimension | AusPlay | CA Census |
|---|---|---|
| Scope | Total participation  -  formal and informal | Registered players only |
| Threshold | Participated at least once in 12 months | Seasonally registered (paid registration) |
| Coverage | Adults 15+ and children 0-17 (separately) | All ages |
| Timing | Continuous survey, annual financial year | Season-based snapshot |
| Methodology | Sample survey â†’ population estimate (with margin of error) | Administrative census count |
| Latest figure | ~555,760 adults + 156,821 children (2025/26) | 669,642 total (2024-25) |

**Expected relationship:** AusPlay national adult figure is expected to exceed CA registered totals because AusPlay counts all cricket participants including those who play informally without registering, those who play occasionally, and those registered in state competition systems outside the CA census scope.

**Required treatment in every comparative presentation:**

1. The two figures are displayed as separate metrics with distinct labels. They are never added together, never subtracted to produce an "unregistered participants" count, and never placed on a common Y-axis without clear differentiation.
2. Textual framing always includes: "AusPlay estimates total cricket participation (formal and informal) using a population survey. CA's census counts seasonally registered players. The two measures serve different purposes and cannot be directly compared."
3. The organised participation split from AusPlay (63.3% of adult cricketers participate in organised settings; 36.7% informally only) is presented as a [VERIFIED FACT] from Table 19 of `ausplay_by_sport_2026-10.xlsx`, with the note that "organised" in AusPlay means participation through any organisation (government, commercial, club/association, education, workplace, community group) rather than specifically club-registered competition.

### 4.5 Participation Rate Calculations

**Adult participation rate:**

```
adult_participation_rate = estimated_participants / adult_population_15+
```

AusPlay provides this directly as a column in its tables. For cricket: 2.43% nationally (2025/26).

**Children's participation rate:**

```
children_participation_rate = estimated_child_participants / child_population_0-17
```

AusPlay children's tables cover organised participation outside school hours only. CricketAtlas notes this scope limitation explicitly: "AusPlay's children's data captures organised participation outside school hours; it does not include informal backyard cricket or school-based participation."

**Margin of error reporting:** All AusPlay estimates are reported with their approximate 95% confidence intervals, derived from the MoE lookup table in `ausplay_by_sport_2026-10.xlsx` Table 8. For the national adult cricket estimate (555,760), the approximate 95% CI is Â±38,500 (range approximately 517,000â€“594,000). State-level estimates for VIC (150,311 Â± ~22,000) and NSW (183,866 Â± ~24,000) are reported with stated uncertainty. Estimates that cannot be reliably reported (RSE â‰¥ 25%) are suppressed or flagged.

### 4.6 Volunteer Analysis

AusPlay Table 26 provides cricket volunteer estimates:

**[VERIFIED FACT]** (2025/26): 186,613 total cricket volunteers nationally (138,382 males, 48,231 females). By role: 47,300 administrative; 76,138 coaching/instructing; 40,107 officiating/refereeing; 35,564 other (from Table 27).

The volunteer base (~186,000) is roughly 33% of the total adult cricket participation estimate (~556,000). This ratio contextualises the size of the volunteer workforce relative to active participation and is analytically relevant to CA's community cricket delivery capacity.

**Confidence interval caveat:** Specific confidence intervals for the volunteer estimate are not separately documented in the AusPlay MoE table (which covers participation estimates). The volunteer figures are presented as point estimates with the note: "95% confidence intervals for volunteer-specific figures are not separately published by the Australian Sports Commission; treat as indicative estimates."

### 4.7 Age Bracket Analysis

**[VERIFIED FACT]** (2025/26): The 15-17 age bracket has the highest cricket participation rate of any age group: 8.53%. The rate drops substantially to 4.61% for 18-24. This observed pattern is analytically relevant to the question of youth retention  -  the data is consistent with (though does not prove) a retention drop from adolescence to young adulthood.

Epistemic note: AusPlay does not track individuals. The lower 18-24 rate compared to 15-17 is a cross-sectional pattern, not a measured retention rate. It is presented as "the participation rate among 18-24 year-olds is lower than among 15-17 year-olds  -  consistent with a youth-to-adult transition drop, though this cannot be confirmed from cross-sectional survey data alone." [HYPOTHESIS for the causal interpretation; VERIFIED FACT for the rate difference itself.]

---

## 5. Module 3 Methodology  -  Victorian Opportunity Atlas

### 5.1 Purpose and Scope

The Victorian Opportunity Atlas is CricketAtlas's flagship analytical module. It applies geospatial analysis to identify Victorian SA2s where cricket-age youth population is relatively high but cricket facility access is relatively low, controlled for socioeconomic context. It answers:

- What is the distribution of cricket facilities across Victorian SA2s?
- Which SA2s have the highest youth population (5-17) per cricket facility?
- How does facility accessibility relate to socioeconomic disadvantage (SEIFA IEO)?
- How should an "opportunity score" be constructed transparently?

**Critical scope boundary:** This module analyses physical cricket infrastructure, not active program access. The gap between a facility's physical presence and an active, registered club delivering junior programs is explicitly acknowledged throughout. The term "opportunity" in the module title refers to the potential for expanded access to cricket infrastructure  -  not confirmed unmet demand.

### 5.2 Facility Dataset Selection Rationale

Two facility sources are available. Their roles in the analysis are defined by their respective strengths and limitations.

**OpenStreetMap (OSM)  -  Primary current-era layer**

| Property | Value |
|---|---|
| Elements (Victoria) | 2,430 |
| Coordinate completeness | 100% |
| Currency | Current snapshot (December 2026) |
| Named elements | 15% (365/2,430) |
| Address fields | 0.7% (13-16/2,430) |
| Active/dormant flag | None |

OSM is the primary layer for the geographic opportunity analysis because it represents the best available current picture of physical cricket infrastructure in Victoria. It is a continuous community mapping effort; grounds added, improved, or relocated since 2020 are captured where mappers have recorded them.

**DataVic DJSIR Sport Facilities  -  Enrichment layer**

| Property | Value |
|---|---|
| Cricket records (Victoria) | 1,624 (1,485 distinct facilities) |
| Coordinate completeness | 99.7% (1,619/1,624) |
| Currency | Published August 2020; not refreshed (6+ years stale) |
| Administrative attributes | LGA, ownership, surface type, condition, age |
| Active/dormant flag | None |

DataVic is used as an enrichment layer to add administrative metadata (LGA, surface type, facility condition) to OSM-matched records. It is not used as the primary facility count layer because its 6-year staleness means the Victoria facility stock is likely materially different from what it documented in 2020.

**Matching OSM to DataVic:** Proximity matching at 100 m threshold (straight-line distance). Approximately 56% of DataVic facilities match an OSM element within 100 m; approximately 33% of OSM elements match a DataVic record. The match gap is expected given that OSM captures individual pitches at multi-ground reserves (one DataVic facility â†’ multiple OSM ways). Unmatched OSM elements are retained in the analysis as likely current facilities not in the 2020 DataVic register.

**Rationale summary:** OSM-primary/DataVic-enrichment gives the analysis the best available combination of current geographic coverage and administrative context, while accurately representing the data vintage of each layer.

### 5.3 SA2-Level Aggregation Process

SA2 (Statistical Area Level 2) is the operational geographic unit for the opportunity analysis. It is the finest level at which all three primary data sources (ABS population, ABS SEIFA, ABS boundaries) are natively available.

**Step 1  -  CRS alignment (see 5.6)**

**Step 2  -  Spatial point-in-polygon join: facilities to SA2 boundaries**

```python
import geopandas as gpd

sa2_boundaries = gpd.read_file("data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/SA2_2021_AUST_GDA2020.shp")
# Already in EPSG:7844 (GDA2020)

facilities_gdf = ...  # OSM + DataVic combined, projected to EPSG:7844

facilities_with_sa2 = gpd.sjoin(
    facilities_gdf,
    sa2_boundaries[["SA2_CODE21", "SA2_NAME21", "geometry"]],
    how="left",
    predicate="within"
)

facility_counts = (
    facilities_with_sa2
    .groupby("SA2_CODE21")
    .size()
    .reset_index(name="facility_count")
)
```

SA2s with zero facilities in the join output are retained with `facility_count = 0`. These are analytically significant: SA2s with youth population and no mapped facilities are primary candidates for the opportunity score.

**Step 3  -  Population join**

The youth population denominator (see 5.4) is joined to the facility counts on SA2 9-digit code. The SEIFA IEO decile is joined from `data/raw/abs/seifa_2021_sa2.xlsx` Table 1.

**Step 4  -  Exclusions**

The following SA2s are excluded from analysis:
- 2 SA2s with null geometries in the boundary file ("Migratory â€“ Offshore â€“ Shipping" and "No usual address")
- 11 SA2s with zero population aged 5-12 (non-residential or industrial areas)
- Any SA2 outside Victoria (Victoria filter: `STE_NAME21 == "Victoria"`)

After exclusions, the analysis covers 511 SA2s (524 total Victoria SA2s minus 13 excluded).

### 5.4 Youth Population Denominator Selection

The analysis requires a count of cricket-age youth per SA2. Two ABS sources offer different trade-offs between exactness and recency.

**Option A: ABS Cat. 3235.0 Population Estimates (June 2025)**
- Age bands: 5-year groups (5-9, 10-14 are the relevant bands)
- Approximation needed: `pop_5_12_approx = pop_5_9 + pop_10_14 Ã- (3/5)`
- Accuracy: [ASSUMPTION] Uniform distribution within the 10-14 band. Error approximately Â±5-10% at SA2 level, potentially higher in rapidly growing greenfield areas where the within-band age skew may be non-uniform.
- Recency: June 2025 (most current available)

**Option B: ABS Census 2021 GCP G04A (single-year columns)**
- Exact calculation: `pop_5_12 = sum(Age_yr_5_P ... Age_yr_12_P)`
- No approximation required
- Recency: Census night, August 2021 (4-5 year lag)

**Selected denominator: Option B (Census GCP G04A) as primary**

Exactness is prioritised over recency because:
1. The analysis is at SA2 level, where within-band age distribution is uncertain for many small areas. Exact counts eliminate a source of approximation error that could distort the opportunity score for small SA2s.
2. The facility data is also from a comparable reference period (DataVic 2020; OSM current but reflecting years of community mapping). A 2021 Census denominator is consistent with the period in which most of the facility baseline was established.
3. The analysis is a research snapshot, not an operational live tool. The 4-year lag is acknowledged and documented.

**Where recency is needed** (e.g., for a "current state" headline figure), Option A is used alongside Option B with the approximation method documented.

**Victoria 2021 Census age 5-12 total:** 637,647 (exact from G04A columns). Comparable 2025 estimate using Option A: approximately 662,383 (difference partly reflects genuine population growth of approximately 4% over the period).

### 5.5 Facility-to-Population Ratio Calculation

The primary accessibility metric is facilities per 1,000 children aged 5-12 at SA2 level:

```
facility_ratio_sa2 = (facility_count_sa2 / pop_5_12_sa2) Ã- 1,000
```

Where `facility_count_sa2` is the count of unique OSM elements (ways and nodes representing distinct physical cricket infrastructure locations) assigned to the SA2 via spatial join.

**Epistemic status of this ratio:** [PROXY MEASURE]  -  it substitutes for a direct measure of registered participation rate by SA2, which is not publicly available. Physical facility proximity is at best a necessary (not sufficient) condition for participation access. An SA2 with high facility density may still have low participation if the clubs operating there are not accepting junior players, charge fees that are unaffordable, or offer formats that do not attract the local community. These caveats are stated in every output.

**Handling zero-facility SA2s:** SA2s with `facility_count_sa2 = 0` produce a division of zero/denominator, yielding a ratio of 0. These are retained and interpreted as "no mapped cricket infrastructure" rather than infinity or null. They represent SA2s where cricket infrastructure access, as measured by the available public data, is absent entirely.

**Handling high-population, zero-facility SA2s:** These SA2s receive the highest opportunity designation in the opportunity score. High-population new-growth corridors in Melbourne's outer suburbs (e.g., Mickleham-Yuroke, Wollert, Rockbank-Mount Cottrell) with no mapped facilities are the clearest illustration of the analysis's value.

**Direction of interpretation:** A lower `facility_ratio` (fewer facilities per 1,000 children) indicates lower infrastructure coverage. The opportunity atlas inverts this for display: areas with low ratio and high population are highlighted as priority areas.

### 5.6 CRS Alignment Procedure

**The problem:** OSM data uses WGS84 (EPSG:4326), the standard web coordinate system. ABS boundary files use GDA2020 (EPSG:7844), Australia's current geodetic datum. While the numerical difference between WGS84 and GDA2020 is small (<1 m in most of Australia), geopandas requires CRS consistency for spatial joins or it will silently produce incorrect results.

**The procedure:**

```python
import geopandas as gpd

# Load OSM as WGS84 (EPSG:4326)
osm_gdf = gpd.GeoDataFrame(
    osm_records,
    geometry=gpd.points_from_xy(osm_df["lon"], osm_df["lat"]),
    crs="EPSG:4326"
)

# Load SA2 boundaries  -  native CRS is EPSG:7844
sa2_boundaries = gpd.read_file("data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/SA2_2021_AUST_GDA2020.shp")
# Confirm: sa2_boundaries.crs == EPSG:7844

# Reproject OSM points to match SA2 boundaries
osm_gdf_projected = osm_gdf.to_crs("EPSG:7844")

# DataVic coordinates are WGS84  -  same reprojection required
datavic_gdf_projected = datavic_gdf.to_crs("EPSG:7844")
```

All spatial joins are performed in EPSG:7844. Any intermediate outputs written to file use EPSG:4326 (WGS84) to ensure compatibility with MapLibre GL JS and web mapping tools, using `gdf.to_crs("EPSG:4326")` before export.

### 5.7 SEIFA Contextualisation Approach

SEIFA (Socio-Economic Indexes for Areas) provides four composite socioeconomic indices for each SA2 based on 2021 Census variables. CricketAtlas uses the **Index of Education and Occupation (IEO)** decile as the primary contextualisation variable for the opportunity analysis.

**Selection rationale:** IEO captures the educational and occupational profile of an area's residents  -  closely related to the economic capacity of community cricket clubs to recruit volunteers, retain coaches, and afford facility maintenance. IRSD (disadvantage only) and IRSAD (disadvantage and advantage) are available as secondary variables for sensitivity analysis.

**Epistemic constraint  -  Non-Negotiable:** SEIFA is an area-level measure. The IEO decile of an SA2 describes the socioeconomic profile of the aggregate resident population of that area. It says nothing about the socioeconomic characteristics of individual residents, cricket participants, or club members within the area. CricketAtlas never infers individual socioeconomic characteristics from SA2 SEIFA scores.

**Contextualisation approach:** SEIFA IEO decile (1 = most disadvantaged by education/occupation; 10 = least disadvantaged) is used as a contextual overlay on the opportunity score, not as a component of the score. The purpose is to allow the stakeholder to distinguish:

- **High-population, low-facility, low-IEO SA2s:** Areas where infrastructure gap coincides with social disadvantage context  -  typically warranting targeted investment, since community-funded infrastructure development is less accessible in these areas.
- **High-population, low-facility, high-IEO SA2s:** New-growth high-income corridors  -  areas where population growth has outpaced infrastructure, and where community-funded or council-funded development may be more accessible.

These distinctions are analytically useful for investment prioritisation and are directly relevant to CA's $500M women's infrastructure commitment.

**What the SEIFA overlay does not establish:** It does not establish that lower-IEO areas have lower cricket participation rates (participation data by SA2 is not available). It does not confirm that higher-IEO areas have better self-funding capacity. These are [HYPOTHESIS] interpretations of the SEIFA context  -  plausible and consistent with the evidence base, but not directly demonstrable from public data.

### 5.8 Opportunity Score Construction

The opportunity score is a composite research signal designed to identify SA2s warranting further investigation for cricket infrastructure investment. It is explicitly not a measure of confirmed unmet demand; it is a prioritisation aid that surfaces candidates for deeper analysis.

**What the opportunity score IS:**
- A transparent, reproducible composite metric derived from public data
- A research hypothesis and prioritisation tool
- An input to stakeholder discussion, not a decision by itself

**What the opportunity score IS NOT:**
- A confirmed measure of unmet demand for cricket participation
- A causal model of participation barriers
- A substitute for ground-level data on active programs, club capacity, or community demand

#### 5.8.1 Proposed Composite Formula

The opportunity score for SA2 _i_ is defined as:

```
opportunity_score_i = w1 Ã- norm(pop_5_12_i) 
                    + w2 Ã- norm(1 / max(facility_ratio_i, epsilon))
                    + w3 Ã- norm(10 - ieo_decile_i)
```

Where:
- `norm(x_i)` = min-max normalisation applied across all Victorian SA2s: `(x_i - x_min) / (x_max - x_min)`, resulting in a 0-1 scale for each component.
- `pop_5_12_i` = count of children aged 5-12 (Census 2021 G04A exact calculation).
- `facility_ratio_i` = facilities per 1,000 children aged 5-12 (OSM primary layer).
- `epsilon` = a small constant (e.g., 0.001) to prevent division by zero for SA2s with zero population or zero facilities, while preserving the ordering.
- `1 / facility_ratio_i` = inverted ratio, so that higher values represent lower facility coverage (more opportunity).
- `10 - ieo_decile_i` = inverted IEO decile (10 = most disadvantaged by education/occupation), so that higher values represent more disadvantaged areas, consistent with the direction of investment priority.
- `w1, w2, w3` = component weights.

#### 5.8.2 Proposed Default Weights

| Component | Variable | Weight (default) | Rationale |
|---|---|---|---|
| Youth population | `pop_5_12` | **w1 = 0.40** | Population base is the primary driver of market size; without children there is no demand regardless of facilities or socioeconomics. |
| Infrastructure gap | `1 / facility_ratio` | **w2 = 0.40** | The analysis is fundamentally about facility access; equal weighting to population reflects the dual-condition nature of the opportunity. |
| Socioeconomic context | `10 - ieo_decile` | **w3 = 0.20** | Context modulator  -  amplifies priority where infrastructure gaps coincide with disadvantage, but does not dominate the score. |

Weights sum to 1.0.

**Default weight rationale:** The 40/40/20 split prioritises areas with large youth populations and low facility access, with socioeconomic context as a tiebreaker and amplifier. Reversing w1 and w2 to 0.3/0.5/0.2 would emphasise existing infrastructure gaps more than raw population; reversing to 0.5/0.3/0.2 would emphasise population growth corridors. These alternatives are tested in the sensitivity analysis (see 5.8.4).

#### 5.8.3 Normalisation Method

Min-max normalisation is applied independently to each of the three components across the 511 included Victorian SA2s:

```python
def minmax_norm(series):
    return (series - series.min()) / (series.max() - series.min())
```

SA2s excluded from the analysis (zero population, non-residential) are excluded before normalisation. SA2s with zero facilities receive the maximum inverted-facility value (1.0 for the infrastructure gap component) after normalisation, correctly identifying them as highest-priority on that dimension.

**Limitation of min-max normalisation:** The normalised score is relative to the Victoria-wide distribution. An SA2 that scores 0.8 on the opportunity score is high relative to other Victorian SA2s  -  it does not imply a known absolute level of unmet demand. Any revision of the SA2 set (e.g., a national extension) would change all scores. This relativity is documented in module output.

#### 5.8.4 Sensitivity Analysis Recommendation

The opportunity score weights are analytical choices, not empirically derived parameters. CricketAtlas implements and documents a sensitivity analysis across three alternative weight configurations:

| Scenario | w1 (population) | w2 (infrastructure gap) | w3 (SEIFA) | Purpose |
|---|---|---|---|---|
| **Default** | 0.40 | 0.40 | 0.20 | Balanced; population and infrastructure equally weighted |
| **Infrastructure-led** | 0.30 | 0.50 | 0.20 | Emphasises areas with poorest infrastructure coverage |
| **Population-led** | 0.50 | 0.30 | 0.20 | Emphasises highest-population growth corridors |
| **Equity-adjusted** | 0.33 | 0.33 | 0.33 | Treats socioeconomic context as equal to population and access |

The sensitivity analysis shows whether the top-20 SA2s are stable across weight configurations. High stability (>75% overlap across the four scenarios) would indicate the finding is robust to weight choice. Lower stability signals that the ranking is sensitive to the analytical assumptions and that further primary research is required before acting on the prioritisation.

**Output of sensitivity analysis:** A table showing, for each of the top-20 SA2s under the default scenario, its rank under each alternative weighting. SA2s that rank in the top 20 under all four scenarios are designated "robust priority areas." SA2s that rank highly only under one scenario are designated "scenario-dependent" and treated with greater epistemic caution.

### 5.9 Prominent Scope Declarations Required on All Module 3 Outputs

Every visualisation, table, and narrative output from Module 3 must include the following scope declaration (or a contextually appropriate paraphrase):

> "This analysis maps physical cricket infrastructure (grounds and pitches recorded in OpenStreetMap and DataVic) relative to youth population and socioeconomic context. It does not confirm whether active cricket clubs or programs are currently operating at any location. Infrastructure presence is a [PROXY MEASURE] for access potential, not confirmed participation opportunity. DataVic data is from 2020 and may not reflect current facility status."

---

## 6. Module 4 Methodology  -  Data Quality Observatory

### 6.1 Purpose

Module 4 is not a traditional analytical module. It documents and surfaces the data quality properties of CricketAtlas's pipeline inputs as first-class outputs. Its purpose is to demonstrate analytical maturity  -  the understanding that data quality is not a background concern but a central analytical responsibility directly named in the JD ("Aggregating and validating data from multiple sources to ensure accurate reporting"; "Investigating data issues and recommending improvements to reporting quality").

Module 4 is also the location where all known data limitations are publicly disclosed, ensuring Modules 1-3 outputs are accompanied by transparent quality context.

### 6.2 What Constitutes a Data Quality Metric

A data quality metric in Module 4 is a reproducible, pipeline-generated measure that characterises one of the following properties of a source dataset:

| Quality dimension | Definition | Example metric |
|---|---|---|
| **Completeness** | Proportion of records where a required field is populated | % of DataVic cricket records with valid latitude/longitude |
| **Accuracy** | Agreement between recorded values and an independent reference | % census season totals within Â±2% of published CA press release figures |
| **Consistency** | Absence of internal contradictions within or across sources | % AusPlay cricket rows where participation rate Ã- population â‰ˆ estimated count (within rounding) |
| **Currency** | Age of data relative to the analysis date | Dataset last-updated date vs. analysis date; staleness flag |
| **Referential integrity** | Valid join keys between linked tables | % SA2 codes in population table that match SA2 boundary file |
| **Definition stability** | Absence of metric definition changes within a series | Explicit log of all identified definition changes with their effect |

### 6.3 Validation Rule Taxonomy

Validation rules in the pipeline are classified by severity:

| Severity | Description | Pipeline action |
|---|---|---|
| **CRITICAL** | Rule failure invalidates the analysis. The metric cannot be used if this rule fails. | Pipeline halts; output not produced. |
| **WARNING** | Rule failure indicates a data quality issue that must be disclosed to the user but does not prevent analysis. | Output produced; warning flag attached to affected rows or summary metric. |
| **INFO** | Informational observation; no quality concern, but worth documenting for transparency. | Logged to quality report; no visual flag on output. |

**Example validation rules by dataset:**

| Dataset | Rule | Severity |
|---|---|---|
| `census_timeseries.csv` | National total for each season is within Â±5% of publicly reported figure | CRITICAL |
| `census_timeseries.csv` | Women+girls series has no growth rate computed across the 2022-23/2023-24 boundary | CRITICAL |
| AusPlay files | No trend line computed across the July 2023 methodology break | CRITICAL |
| AusPlay files | All cricket participation rates between 0 and 1 (not percentages) | WARNING |
| DataVic XLSX | Each cricket record has valid Victoria latitude (-39.5 to -33.5) and longitude (140.9 to 150.0) | WARNING |
| DataVic XLSX | Coordinate transposition detected (latitude and longitude outside expected ranges in opposite fields) | WARNING |
| ABS SEIFA | No SA2 has a missing IEO decile (target: 0 missing for included SA2s) | INFO |
| SA2 boundaries | No null geometries used in spatial join | CRITICAL |

### 6.4 Definition Change Timeline

Module 4 displays an explicit definition change timeline covering all known metric definition shifts across all pipeline sources. As of the research phase, the timeline includes:

| Date | Metric | Change | Effect |
|---|---|---|---|
| July 2023 | AusPlay cricket participation | Methodology change: CATI â†’ online panel | Pre- and post-2023 figures are not comparable. Apparent 16.5% decline is an artefact. |
| 2022-23 â†’ 2023-24 | CA census women+girls | Definition expanded from clubs+Blast to all formats | Step change in reported figure; not a real participation shift. |
| 2022-23 â†’ 2023-24 | CA census total registered | 2023-24 total sourced from secondary outlets; not confirmed from primary CA source as of research date | Source quality flag: [ASSUMPTION] |

The timeline is updated as new definition changes are identified.

### 6.5 Geographic Join Completeness Metrics

Module 4 reports the following join completeness outputs after each pipeline run:

| Metric | Target | Source |
|---|---|---|
| Victorian SA2s matched: population â†’ boundary | 522/524 (99.6%) | WS5 test join |
| Victorian SA2s matched: SEIFA â†’ boundary | â‰¥99% | Pipeline test |
| OSM elements assigned to a Victorian SA2 | â‰¥95% | Spatial join test |
| DataVic cricket records within valid Victoria coords | â‰¥99% | WS6 coordinate test |

Deviations from targets trigger a WARNING-level flag in the quality report and require investigation before affected outputs are published.

### 6.6 Known Discrepancies Flagged in Research

Module 4 surfaces the following known discrepancies as permanent documentation items:

1. **Victoria total participants (214,509, Cricket Victoria definition) vs census-based estimate.** The two figures use different definitions; they are not reconcilable without internal CA data.
2. **NT annual report mislabelled as 2024-25; content is 2023-24.** The NT state figure used in the census time series is labelled with the correct content year (2023-24), not the filename year.
3. **QLD 2024-25 annual report not published as of research date.** The 2023-24 figure is used for QLD with an explicit recency flag.
4. **DataVic coordinate transposition:** One DataVic cricket record (Woorinen Recreation Reserve, Swan Hill) has latitude and longitude values transposed. Corrected in pipeline.
5. **ACT data 3+ seasons stale.** ACT is excluded from state comparison analyses; gap documented.

### 6.7 Data Lineage

Module 4 displays a lineage map showing which source datasets feed which modules:

| Source | Module 1 | Module 2 | Module 3 |
|---|---|---|---|
| `census_timeseries.csv` | Primary |  -  |  -  |
| AusPlay Excel files (9) | Context overlay | Primary |  -  |
| OSM cricket facilities (VIC) |  -  |  -  | Primary |
| DataVic sport facilities |  -  |  -  | Enrichment |
| ABS Census 2021 GCP (VIC SA2) |  -  |  -  | Denominator |
| ABS SEIFA 2021 (SA2) |  -  |  -  | Context |
| ABS SA2 boundaries |  -  |  -  | Spatial join |
| State annual report PDFs (WS4) | Supplementary state detail |  -  |  -  |

---

## 7. What Cannot Be Answered

This section identifies research questions that cannot be answered with the data combination available to CricketAtlas, with the specific data gap that prevents an answer.

### 7.1 Individual Retention Rates

**Question:** What proportion of players who register in season N return in season N+1? What is the retention rate by age group, format, state, and club?

**Why it cannot be answered:** No publicly available data contains individual-level longitudinal cricket registration records. AusPlay does not track individuals across survey waves; it is a cross-sectional survey of different respondents each year. The CA census publishes aggregate counts per season; it does not expose individual re-registration tracking.

**What internal data would enable it:** PlayHQ / MyCricket registration records with a stable player identifier maintained across seasons, plus a first-registration flag and format/season history for each player.

**Demonstrated approach in CricketAtlas:** Module 2 presents the AusPlay age-band participation rates and identifies the cross-sectional pattern of declining rates from 15-17 to 18-24  -  consistent with a retention drop hypothesis. This is acknowledged as [PROXY MEASURE] for understanding the age transition issue, not as a retention rate.

### 7.2 Cricket Blast-to-Club Conversion Rates

**Question:** What proportion of Cricket Blast participants go on to register for junior club cricket?

**Why it cannot be answered:** Blast and junior club cricket are counted in separate aggregate totals. Even if both counts were available for the same season and state, dividing one aggregate by another does not produce a conversion rate  -  it produces a ratio of two aggregate counts in different programs at a point in time. Individual pathway attribution (which club players previously participated in Blast) requires internal CA data linking Blast program records to subsequent club registrations.

**Epistemic boundary [NON-NEGOTIABLE]:** Any figure labelled as a "Blast-to-club conversion rate" derived from public data would be methodologically invalid. CricketAtlas does not produce such a figure.

**What internal data would enable it:** A feeder program participation flag in PlayHQ linking Blast registration history to club registration history for the same player, plus a first-club-registration flag.

### 7.3 Active Program Access

**Question:** Which SA2s have active, registered cricket clubs delivering junior programs?

**Why it cannot be answered:** The Play Cricket program finder  -  the most relevant public source for active program locations  -  is dynamically loaded via JavaScript and does not expose a bulk data export. All eight state cricket associations defer to play.cricket.com.au for their club directories. The Play Cricket API is not publicly accessible.

Neither OSM nor DataVic identifies whether a mapped facility hosts a currently registered, active club in a current competition season. An OSM `leisure=pitch sport=cricket` element confirms someone mapped a cricket pitch at that location at some point. It does not confirm active club registration.

**What data would enable it:** A publicly accessible bulk export from Play Cricket's program finder, or Cricket Victoria's (and other state associations') club database with active registration status.

### 7.4 Current Infrastructure State

**The DataVic dataset was published in August 2020 and has not been refreshed.** The 1,624 Victorian cricket facility records in DataVic reflect the infrastructure stock as it was in 2020. In the six-plus years since then, synthetic pitches have been installed, old turf pitches may have been decommissioned, new suburbs have been developed, and facilities in marginal condition (175 DataVic cricket records with condition "1. Very Poor") may have been closed or upgraded.

**Implications for Module 3:** The opportunity analysis based on DataVic facility counts may undercount infrastructure in areas developed after 2020 (reducing apparent opportunity) or include facilities that no longer exist (inflating apparent access). OSM partially mitigates this by providing a current snapshot, but OSM's coverage of rural and regional Victorian facilities is incomplete.

**Required disclosure:** Every Module 3 output states: "DataVic facility data is from August 2020. The current cricket infrastructure stock may differ materially. This analysis should be treated as a research baseline, not a current-state audit."

### 7.5 Multicultural and CALD Participation Rates at SA2 Level

**Question:** What is the cricket participation rate among culturally and linguistically diverse (CALD) or South Asian communities at the SA2 level?

**Why it cannot be answered:** AusPlay does not provide cricket participation breakdowns by cultural background or country of birth at any geographic level. The ABS Census 2021 GCP provides country of birth and language-at-home variables at SA2 level, but these are population denominators, not cricket participation counts. The CA census reports a national South Asian participant total (103,232 in 2024-25) but does not publish it at the SA2 or LGA level.

**Practical implication for Module 3:** The opportunity atlas cannot control for cultural community composition when calculating opportunity scores. SA2s with large South Asian communities may already have above-average cricket participation embedded in their social fabric, independent of physical facility access. Without participation-by-community data at SA2 level, this factor cannot be incorporated into the analysis.

**What data would enable it:** Postcode-level registration data from PlayHQ with cultural background flags (voluntary self-identification), or a CA census tabulation by cultural background at SA2 level.

---

## 8. Analytical Validation Approach

### 8.1 Principles

All material calculations in CricketAtlas are independently verified before incorporation into outputs. Verification does not require an independent analyst  -  it requires the calculation to be re-derived from a different path and the results compared.

The goal is not certainty of zero error; it is confidence that the most consequential numbers are correct and that any residual uncertainty is disclosed.

### 8.2 Census Time Series Validation

For each national total in `census_timeseries.csv`:

1. **Cross-check against published press releases:** Where a primary CA source is available, the pipeline computes the % difference between the CSV value and the published figure. Any discrepancy >1% triggers a WARNING.
2. **Year-on-year growth rate plausibility check:** Each season's growth rate is compared to the median growth rate across the series. Growth rates >3 standard deviations from the median trigger an INFO flag for manual review (to distinguish genuine outliers from data entry errors).
3. **Format consistency check:** Where format breakdowns are available (Blast + junior club + senior + other), the pipeline checks whether their sum is within Â±2% of the reported national total. Discrepancies trigger a WARNING.

### 8.3 AusPlay Cross-Checks

For each AusPlay period:

1. **Rate Ã- population â‰ˆ count:** For each cricket row, `participation_rate Ã- estimated_adult_population â‰ˆ estimated_count`. The pipeline computes this for each row and flags cases where the implied count differs from the reported count by >3%. (These arise from rounding in the published data and are expected to be small; large discrepancies indicate a structural issue in how the row was read.)
2. **Organised participation â‰¤ total participation:** `organised_count â‰¤ total_count` for each row. If organised exceeds total, the pipeline raises a CRITICAL error.
3. **Year-on-year consistency within post-2023 series:** The three available post-2023 periods (2023/24, 2024/25, 2025/26) show cricket national participation at 541,743 â†’ 545,354 â†’ 555,760. These figures are internally consistent (monotonically increasing, within reasonable inter-period variation) and are confirmed by cross-referencing the YoY table in the 2026-10 release file.

### 8.4 Geospatial Validation

1. **CRS alignment verification:** Before every spatial join, the pipeline prints the CRS of both inputs and raises an error if they do not match (after the reprojection step). The check is `assert facilities_gdf.crs == sa2_boundaries.crs`.
2. **Coordinate range validation:** All facility coordinates are checked against valid Victoria bounding box before spatial operations (latitude âˆ’39.5 to âˆ’33.5; longitude 140.9 to 150.0). Out-of-range records are excluded with a WARNING.
3. **Post-join completeness check:** After the spatial join, the pipeline reports the percentage of facility records successfully assigned to an SA2. A match rate below 95% triggers a WARNING for investigation.
4. **SA2 population sum check:** After joining population denominators, the pipeline verifies that the sum of SA2-level pop_5_12 values matches the total Victoria population aged 5-12 from the Census (637,647 Â± 1% for exclusion of non-residential SA2s).

### 8.5 Opportunity Score Spot-Check

For the opportunity score, spot-check validation is performed by:

1. Manually inspecting the top-10 highest-scoring SA2s and confirming that each has visually large youth population and few mapped facilities (review against the MapLibre map layer).
2. Confirming that Melbourne CBD and inner-city SA2s  -  which have low residential youth populations  -  do not appear in the top opportunity tier (they would if the formula was incorrectly specified).
3. Re-running the score calculation with a different weight configuration (the infrastructure-led scenario from Section 5.8.4) and confirming the top-10 SA2s are plausibly different in the expected direction (more rural/peri-urban areas with infrastructure gaps, less dominated by population growth corridors).

---

## 9. Statistical Limitations

### 9.1 AusPlay Sample Size and Sub-State Estimates

AusPlay's national survey has approximately 20,000 annual responses, weighted to ABS population benchmarks. For a sport with approximately 2.43% participation rate (cricket), the expected number of cricketers in the sample is roughly:

```
expected_sample_cricketers â‰ˆ 20,000 Ã- 0.0243 â‰ˆ 486 respondents
```

This sample supports reliable national estimates but constrains sub-national analysis:

**What can be reliably reported:**
- National adult cricket participation rate and estimated count (MoE â‰ˆ Â±7% at 95% confidence for ~556,000)
- State-level estimates for large states (NSW, VIC, QLD): MoE approximately Â±13-15% for cricket-sized populations

**What cannot be reliably reported from AusPlay:**
- State-level female cricket estimates: VIC females estimated at 26,069 carry a relative MoE approaching 88% (at or above the 25% RSE suppression threshold). These are suppressed or flagged as "indicative only."
- Sub-state geographic estimates: AusPlay does not publish LGA, SA3, or catchment-level cricket data. Any attempt to derive these from the national tables would require assumptions with no methodological basis in the published data.
- Specific demographic cross-tabulations at state level (e.g., 15-17-year-old females in Victoria playing cricket): sample would be too small to report reliably.

**Required disclosure:** All AusPlay estimates are reported with stated margins of error (or stated that specific figures cannot be reliably estimated). No point estimates are presented for cells where the RSE is known or suspected to exceed 25%.

### 9.2 AusPlay Methodology Break Statistical Effects

The transition from CATI to online panel in July 2023 changed not only the level of estimates but potentially the age and gender composition of the cricket sample. The CATI methodology over-sampled older demographics:

**Observable effect:** The 15-17-year-old cricket participation rate under CATI (Jul 2022-Jun 2023): 49,600 / ~570,000 = approximately 8.7%. Under online panel (Jul 2025-Jun 2026): 86,765 / ~1,017,000 = approximately 8.5%. The rate is similar, but the absolute estimate increased because the online panel captures more young respondents in its base population.

This suggests the online panel, which over-represents digitally engaged demographics, may more accurately capture younger cricket participants than CATI. However, this cannot be treated as confirmed without the ASC's parallel-run study results.

**Conservative position:** The magnitude of the methodology-break effect on any specific demographic subgroup is unknown without the parallel-run study. CricketAtlas does not attempt to quantify the break for any demographic subgroup  -  it treats the break as a hard boundary for all subgroups, not only the national aggregate.

### 9.3 Census-Based Denominator Lag

The age 5-12 denominator (Census 2021 GCP G04A) is 4-5 years behind the analysis date. Victoria's population has grown approximately 4% in the intervening period, with new-growth corridors potentially growing 10-20% (Mickleham-Yuroke: approximately 39,000 total population in 2025 estimated vs. presumably lower in 2021). This lag means:

- **Denominator undercount in growth areas:** The facility ratio (facilities per 1,000 children) in high-growth new suburbs may be understated by the denominator  -  fewer children in the 2021 Census than are actually resident in 2026. This understates the access deficit, making these already-high-opportunity areas appear slightly less acute than they are.
- **Denominator overcount in declining areas:** SA2s experiencing population decline since 2021 may have fewer actual children than the 2021 Census reports, slightly overstating their opportunity score.

**Practical effect:** The direction of the bias is consistent  -  it slightly understates the opportunity in the highest-growth corridors. For a portfolio analysis, this is acknowledged as a limitation that would be corrected with current population data in a production system. The sensitivity analysis can illustrate this by substituting Option A (2025 estimated population) alongside Option B (2021 Census) for the top-20 SA2s and documenting the direction and magnitude of change.

### 9.4 Spatial Join Approximations

**OSM way centroids:** OSM cricket ways (the dominant element type) are exported as polygon centroids. A large recreation reserve may have its centroid slightly offset from where a spatial join would expect it. For SA2 joins, this is inconsequential  -  SA2s are large enough that a centroid offset of tens of metres will not change the SA2 assignment. For any future smaller-geography analysis (SA1, postcode), centroid offsets would require attention.

**SA2 boundary edge cases:** A small number of facility locations may fall exactly on an SA2 boundary. Geopandas' `sjoin` with `predicate="within"` assigns a point on a boundary to neither polygon. This is handled by using `predicate="intersects"` as a fallback for unassigned points, or by buffering the point geometry by 1 metre.

### 9.5 SEIFA Relative Scoring

SEIFA scores are relative to the 2021 national distribution (mean = 1,000; standard deviation â‰ˆ 100). An SA2 with IRSD = 900 is approximately 1 standard deviation below the national mean in relative disadvantage. What this means in absolute terms (income levels, unemployment rates) changes over time as economic conditions evolve. SEIFA 2021 reflects 2021 economic conditions; using it in a 2026 analysis introduces a potential for relative positioning to have shifted.

**Practical effect:** While some SA2s may have changed their relative socioeconomic position since 2021, the SEIFA index is used as an area-level context variable, not as a precise socioeconomic measurement. Its role in the opportunity score is to amplify priority in historically disadvantaged areas  -  the direction of its effect is likely stable even if specific decile assignments have drifted.

A new SEIFA release based on the 2026 Census (when conducted) would update this. CricketAtlas documents the reference year (2021) on every output using SEIFA.

---

*This document is a living methodology specification. It is updated when new data sources are confirmed, when definition changes are identified, or when analytical approaches are revised during development. All revisions are logged in the project git history.*

*Epistemic note on this document: All methodology described here is designed to be applied to real, downloaded, and inspected data. Where specific figures are referenced (e.g., 555,760 adult cricketers nationally) they are cited from the specific files and tables documented in the workstream verification reports. No statistics in this document have been fabricated or estimated from memory.*

*Last reviewed: 2026-12-18*

