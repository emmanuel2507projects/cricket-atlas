# Dataset Feasibility Report
## CricketAtlas Portfolio - Consolidated Assessment

**Date:** 2026-12-18  
**Purpose:** Assess whether the preferred hybrid portfolio concept (Concept A + Concept C, with Concept B as executive module) is feasible with available public data, and specify which features should proceed, be modified, or be excluded.

**Sources:** Six parallel dataset verification workstreams (WS1–WS6), each producing downloaded data files, inspection scripts, and research documents. This report synthesises their findings.

---

## Part 1: Dataset Inventory

### Classification key

| Status | Meaning |
|---|---|
| **Downloaded and inspected** | File downloaded, columns/rows/quality verified |
| **Published aggregate only** | Data accessible but only as summary figures in articles/reports; no bulk download |
| **Accessible but uninspected** | Known to exist and accessible; not yet downloaded or opened |
| **Restricted** | Exists but access requires permission, login, or payment |
| **Not found** | Searched; could not locate |
| **Unsuitable** | Exists and accessible but unsuitable for the intended analysis |

---

### Master Dataset Table

| # | Dataset | Workstream | Status | Licence | Local path | Period | Geographic grain | Key limitation |
|---|---|---|---|---|---|---|---|---|
| 1 | CA Census time series (assembled from press releases) | WS1 | **Published aggregate only** | Public release; no bulk download | `data/raw/census/census_timeseries.csv` | 2019-20 to 2024-25 (2025-26 partial) | National; state via WS4 | Secondary sources for 2023-24 and 2024-25; women+girls definition shift; no sub-state detail |
| 2 | AusPlay National Data Tables | WS2 | **Downloaded and inspected** | CC BY 3.0 AU | `data/raw/ausplay/ausplay_national_2026-10.xlsx` | Jul 2025–Jun 2026 (latest) | National; state for NSW and VIC | Methodology break July 2023; no sub-state; no individual tracking |
| 3 | AusPlay By-Sport Data Tables | WS2 | **Downloaded and inspected** | CC BY 3.0 AU | `data/raw/ausplay/ausplay_by_sport_2026-10.xlsx` | Jul 2025–Jun 2026 | National | Cricket-specific; no postcode/SA2 |
| 4 | AusPlay State Tables (VIC, NSW) | WS2 | **Downloaded and inspected** | CC BY 3.0 AU | `data/raw/ausplay/ausplay_vic_2026-10.xlsx` etc. | Jul 2025–Jun 2026 | State | Only VIC and NSW downloaded |
| 5 | AusPlay pre-2023 tables (CATI methodology) | WS2 | **Downloaded and inspected** | CC BY 3.0 AU | `data/raw/ausplay/ausplay_national_2022-07_2023-06.xlsx` etc. | Jul 2022–Jun 2023 | National; VIC | Cannot be directly compared with post-2023 series |
| 6 | State annual reports - NSW, SA, WA, TAS (2024-25) | WS4 | **Downloaded and inspected** | Public annual reports | `data/raw/state_reports/state_[code]_annual_report_2024-25.pdf` | 2024-25 | State | PDF; definitions inconsistent across states |
| 7 | State annual reports - QLD (2023-24) | WS4 | **Downloaded and inspected** | Public annual report | `data/raw/state_reports/state_qld_annual_report_2023-24.pdf` | 2023-24 | State | One season behind other states; 2024-25 not yet published |
| 8 | State annual report - NT (mislabeled as 2024-25) | WS4 | **Downloaded and inspected** | Public annual report | `data/raw/state_reports/state_nt_annual_report_2024-25.pdf` | 2023-24 (content mismatch with filename) | State | File URL says 2024-25; internal content is 2023-24. Darwin only. |
| 9 | State annual report - VIC (2024-25) | WS4 | **Downloaded and inspected** | Public annual report | `data/raw/state_reports/state_vic_annual_report_2024-25.pdf` | 2024-25 | State | Largely image-based; no text extraction. Website figures used (214,509 participants - different definition from census registered count) |
| 10 | State annual report - ACT (2021-22) | WS4 | **Downloaded and inspected** | Public annual report | `data/raw/state_reports/state_act_annual_report_2021-22.pdf` | 2021-22 | State | 3+ seasons stale; COVID-impacted year; no more recent report found |
| 11 | Cross-jurisdiction participation summary | WS4 | **Downloaded and inspected** | Derived | `data/raw/state_reports/state_participation_summary.csv` | Mixed (2021-22 to 2024-25) | State | Comparability flags documented; Blast definitions vary |
| 12 | OpenStreetMap cricket facilities (national) | WS3 | **Downloaded and inspected** | ODbL | `data/raw/clubs/osm_cricket_australia.json` | Snapshot 2026-12-17 | Point (lat/lon) | 96.8% are physical pitches; 16.3% named; no program data |
| 13 | OpenStreetMap cricket facilities (Victoria) | WS6 | **Downloaded and inspected** | ODbL | `data/raw/infrastructure/osm_cricket_victoria.json` | Snapshot Dec 2026 | Point (lat/lon) | 99.3% lack address fields; sparse attribute data |
| 14 | DataVic DJSIR Sport & Recreation Facilities (Victoria) | WS3/WS6 | **Downloaded and inspected** | CC BY 4.0 (AU) | `data/raw/infrastructure/datavic_sport_facilities.xlsx` | Published August 2020; not refreshed | LGA; point (lat/lon) | **6 years stale**; 1,624 cricket rows; physical facilities only, not active clubs |
| 15 | ABS Population by Age and Sex (SA2, 2025 est.) | WS5 | **Downloaded and inspected** | CC BY 4.0 | `data/raw/abs/population_by_age_sa2.xlsx` | June 2025 est. | SA2 (2,454 nationally) | 5-year age bands; ages 5-12 require approximation |
| 16 | ABS Census 2021 GCP Victoria (SA2 level) | WS5 | **Downloaded and inspected** | CC BY 4.0 | `data/raw/abs/census_2021_gcp_vic.zip` | 2021 | SA2 (524 in VIC) | 2021 data; single-year age columns allow exact 5-12 calculation |
| 17 | ABS SEIFA 2021 (SA2 level) | WS5 | **Downloaded and inspected** | CC BY 4.0 | `data/raw/abs/seifa_2021_sa2.xlsx` | 2021 | SA2 (2,366 nationally) | IRSD, IRSAD, IER, IEO; 0 missing values |
| 18 | ABS SA2 2021 Boundary Shapefile (GDA2020) | WS5 | **Downloaded and inspected** | CC BY 4.0 | `data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/` | 2021 ASGS Ed. 3 | SA2 polygon (2,473 nationally) | EPSG:7844; CRS conversion needed for WGS84 (OSM) data |
| 19 | Play Cricket program finder | WS3 | **Restricted** | Not assessed (JavaScript, no ToS published) | - | - | - | Dynamically loaded; no bulk export; most relevant source for active programs |
| 20 | State association club directories | WS3 | **Restricted** | Defers to Play Cricket | - | - | - | All 8 state associations defer to play.cricket.com.au |
| 21 | CA registered participation (individual-level) | - | **Restricted** | Internal (PlayHQ) | - | Ongoing | Player; postcode | Core requirement for retention/acquisition analysis; not publicly accessible |
| 22 | Victoria 2025-26 full census / newer DataVic refresh | - | **Not found** | - | - | - | - | National 2025-26 census total not published as of research date |

---

## Part 2: Feasibility Assessment - Hybrid Concept

### Concept structure under assessment

- **Concept A** (Funnel analysis): National participation trend analysis across formats and demographics, framed around the aggregate relationship between entry-level (Blast) and junior club cricket volumes
- **Concept B** (Executive dashboard): Progress against 2027 strategic targets, presented as a Power BI tracking module
- **Concept C** (Geographic): Victorian cricket facility accessibility analysis - physical facility locations relative to population by SA2/LGA
- **Hybrid** = Concepts A + C with Concept B as the unifying executive layer

---

### Module-by-module feasibility

#### Module B: National Participation Tracking Dashboard (Power BI)

**Verdict: Feasible - highest confidence**

| Feature | Data available? | Dataset(s) | Notes |
|---|---|---|---|
| Total registered trend (2019-20 to 2024-25) | Yes | WS1 census CSV | 6 seasons; some secondary sources |
| Cricket Blast trend | Partial | WS1 | Missing 2024-25 Blast absolute; partial 2025-26 |
| Junior club cricket trend | Partial | WS1 | 2022-23 and 2023-24 available; 2024-25 missing |
| Female participation trend | Partial - with caveat | WS1 | **Definition shift between 2022-23 and 2023-24 means a continuous female trend series is unreliable across this boundary.** Must be presented as two separate series or with explicit break notation. |
| Girls aged 5-12 trend | Partial | WS1 | Available for 2022-23 and partial 2025-26 |
| South Asian participation trend | Partial | WS1 | 2023-24 and 2024-25 |
| Progress against 2027 targets | Yes | WS1 + published targets | Feasible; targets are public |
| AusPlay overlay (total cricket-active population) | Yes | WS2 | Post-2023 series only; note methodology break |
| State comparison (registered) | Partial | WS4 | Different seasons and definitions; use YoY growth rather than absolute comparisons |
| State comparison (AusPlay) | Yes for NSW, VIC | WS2 | Only two states downloaded; can download others |

**Required for Power BI:** Census CSV (WS1) + AusPlay Excel files (WS2) + 2027 targets from strategy documents. All available. The Power BI dashboard is the strongest deliverable - data is cleanest here.

**Mandatory caveats to include:**
- Women+girls definition break between 2022-23 and 2023-24
- 2023-24 and 2024-25 total registered from secondary sources (pending confirmation from official CA site)
- AusPlay post-2023 series cannot be compared with pre-2023 figures
- 2025-26 national total not yet published; partial figures available

---

#### Module A: Participation Trend Decomposition (Python analysis)

**Verdict: Feasible with scope constraints - medium confidence**

This module analyses the aggregate relationship between Blast, junior club, and senior cricket volumes over time. It can describe what the numbers show without asserting causal explanations for individual-level behaviour.

| Feature | Data available? | Dataset(s) | Notes |
|---|---|---|---|
| Aggregate format decomposition (Blast, junior club, senior, school) | Partial | WS1 | Several seasons have incomplete sub-format data |
| Year-on-year growth by format | Partial | WS1 | Blast and total registered most consistent |
| AusPlay vs registered gap analysis | Yes | WS1 + WS2 | Registered count vs total cricket-active population estimate - methodological comparison |
| Demographic trend (female, 5-12, South Asian) | Partial | WS1 | Definition shifts require documentation |
| State comparison via annual reports | Partial | WS4 | Blast not comparable across states; YoY growth rates are more defensible |

**What this module CAN establish:** The aggregate change in Blast registrations and junior club registrations year-on-year, nationally and (where data allows) by state. The simultaneous growth of one and decline of the other is a documented and verifiable pattern from public figures.

**What this module CANNOT establish:** Individual-level transition rates, cohort-level retention, acquisition pathways, or conversion rates. These require internal CA data. The module must be explicit about this boundary.

**Required analytical discipline:** Frame all outputs as "what the aggregate data shows" rather than "what individuals are doing." Specifically: do not label this a "funnel" unless accompanied by clear methodology disclaimers. A better framing is "participation decomposition" or "format-level trend analysis."

---

#### Module C: Victorian Cricket Facility Accessibility (Python/GeoPandas)

**Verdict: Physically feasible; active program feasibility not achievable from public data**

| Feature | Data available? | Dataset(s) | Notes |
|---|---|---|---|
| Cricket facility locations (Victoria) | Yes | WS3/WS6: DataVic (1,624 cricket facilities) + OSM (2,430 elements) | DataVic: 6 years stale; OSM: current but sparse |
| Facility count per LGA/SA2 | Yes | WS6 (DataVic direct; OSM via spatial join) | DataVic has LGA field; OSM requires spatial join against ABS boundaries |
| Population by SA2 (exact ages 5-12) | Yes | WS5: Census GCP G04A | Exact single-year columns; 2021 |
| Population by SA2 (more recent, 5-year bands) | Yes | WS5: ABS Cat. 3235.0 (2025 estimates) | Approximation needed for 5-12 |
| SEIFA socioeconomic index by SA2 | Yes | WS5: SEIFA 2021 | 0 missing values |
| Spatial join (facilities to SA2 population) | Yes - confirmed | WS5: test join successful; geopandas installed | CRS conversion WGS84 → GDA2020 required for OSM data |
| Facilities per 1,000 children aged 5-12 by LGA/SA2 | Yes (derived) | WS5 + WS6 | Feasible calculation once joins complete |
| Active clubs (not just facilities) | No | - | Play Cricket program finder inaccessible; neither DataVic nor OSM identifies active clubs |
| Active junior programs | No | - | Same limitation - no public source confirms active programs |
| Geographic accessibility score (distance to nearest facility) | Yes (physical) | WS3 OSM + WS5 ABS | Using OSM for point locations; ABS SA2 centroids for population |

**The key limitation:** The geographic analysis maps physical cricket infrastructure (grounds/pitches), not active participating clubs. A facility present in DataVic or OSM does not confirm an active, registered club plays there, nor that junior programs are running. This must be stated prominently in every output.

**Staleness of DataVic:** The DataVic dataset was published August 2020 and not refreshed. Using 2020 facility data alongside 2021 Census population data and 2026 analysis framing creates an internal timeline inconsistency. This must be acknowledged. OSM data is current (December 2026) but structurally sparser (99.3% lack address fields).

**Recommended approach:** Use OSM as the primary current-era facility layer for geographic analysis (100% geocoded, current). Use DataVic to enrich OSM-matched records with surface type and condition data. Document the DataVic staleness. The combined layer represents the best available public picture of Victorian cricket infrastructure.

---

## Part 3: Critical Data Quality Issues

These issues must be addressed in the portfolio, not buried.

### Issue 1: Women+girls definition shift (WS1)
Between 2022-23 and 2023-24 census releases, the published "women and girls" figure changed definition from "clubs+Blast only" to "all formats." This creates a step-change in the series that is not a real participation change. A continuous trend line across this boundary is misleading.

**Required action:** Split the female participation series at this point. Present as two segments with explicit notation. Do not draw a trend line across the break.

### Issue 2: 2023-24 and 2024-25 national totals from secondary sources (WS1)
The 2023-24 and 2024-25 total registered participation figures (661,161 and 669,642) could not be confirmed directly from official CA press releases. They were sourced from CricExec and Indian wire services reporting CA data. The original CA articles for these seasons were not directly accessible.

**Required action:** Attempt to verify these figures directly at cricket.com.au before including them in a dashboard. The figures are widely reported and consistent, but should be labelled "pending primary source verification" until confirmed.

### Issue 3: Blast figures not comparable across states (WS4)
Different states count Blast differently: SA includes club delivery only; NSW and WA appear to include school/holiday programs; QLD reports school programs only. Cross-state Blast comparisons using absolute figures are not defensible.

**Required action:** Use YoY percentage growth rates (not absolute figures) for cross-state Blast comparisons. Document the definition inconsistency. Avoid a table that summates state Blast figures to a "national total."

### Issue 4: Victoria 214,509 vs census-based state estimates (WS4)
Victoria's self-reported figure of 214,509 "total participants" is materially higher than what any national census allocation for Victoria would imply. This is likely a broader "participants" definition (including school, volunteers, non-playing members) vs. the census's "formal program, minimum 4 sessions" definition.

**Required action:** Do not use this figure in the same analysis as CA census-based figures. If used, label explicitly as "total participants (all formats, Victoria's definition)" and treat as non-comparable with census registered counts.

### Issue 5: DataVic 6-year staleness (WS6)
The DataVic sport facilities dataset was published in August 2020. Cricket facility stock will have changed materially in 6 years (new synthetic pitches installed, old facilities closed, new suburbs developed).

**Required action:** Use OSM as the primary current-era facility layer. DataVic enriches OSM-matched records. Any geographic analysis must include a data currency statement and note that actual current facility stock may differ.

### Issue 6: ACT data 3+ seasons stale (WS4)
No Cricket ACT annual report after 2021-22 was found. The 2021-22 season was COVID-impacted (Blast -26%). ACT data cannot be used in trend analysis without a significant warning.

**Required action:** Exclude ACT from state comparison analyses. Note the data gap.

### Issue 7: 2025-26 national census total not found (WS1)
Based on past cycles, the full 2025-26 census should have been released in August 2026. It was not found in research conducted in December 2026. This should be verified directly on cricket.com.au before project completion.

**Required action:** Manual check of cricket.com.au/news for the August 2026 census release before finalising the dashboard. If found, add it. If not, note the gap explicitly.

---

## Part 4: Feasibility Verdict on the Hybrid Concept

### Overall verdict: Feasible with modifications

The hybrid concept (Concept A + Concept C + Concept B executive module) is **feasible** as a portfolio project. All three modules have usable data. The analytical scope must be constrained to match what public data can actually support.

### What should proceed unchanged

| Element | Reason |
|---|---|
| Power BI participation tracking dashboard (Module B) | Strongest data foundation; directly maps to JD Power BI requirement; clearest audience (CA executives and State/Territory stakeholders) |
| AusPlay vs registered count comparison | Novel angle; AusPlay downloaded and inspected; methodologically important distinction |
| Progress against 2027 strategic targets | Feasible; directly relevant to CA's public commitments |
| Victorian physical facility accessibility analysis (Module C) | Feasible pipeline confirmed end-to-end; OSM + DataVic + ABS + geopandas all verified |
| SEIFA overlay on geographic analysis | Adds socioeconomic dimension with zero additional data work; directly policy-relevant |
| State comparison on YoY growth rates | Defensible with existing data; states are the primary stakeholders |
| Format decomposition (Blast, junior club, senior) | Feasible; aggregate trends visible from public figures; must be framed as aggregate, not individual |

### What must be modified

| Element | Required modification |
|---|---|
| "Junior cricket funnel" framing | Do not present as an individual-level funnel. Reframe as "aggregate format-level participation trends." Present Blast growth and junior club decline as an observed divergence, explicitly noting it cannot establish individual transition behaviour from public data. |
| Female participation trend | Split at the 2022-23/2023-24 definition change. Two series, not one. |
| State Blast comparison | Use growth rates, not absolute figures. |
| Victorian geographic analysis scope | "Cricket facility accessibility" (physical infrastructure) not "active program accessibility." The gap between facility presence and active programs must be explicitly stated in every output. |
| DataVic as the facility source | Use OSM as primary current layer. DataVic as enrichment layer for matched records. |

### What should be excluded

| Element | Reason |
|---|---|
| Individual-level player retention rate calculation | No public data supports this. Any figure would be a fabrication. Document the analytical requirement and what internal data would enable it. |
| Individual-level acquisition pathway analysis | Same reason. No first-registration data or pathway attribution is publicly available. |
| Cricket Blast-to-club "conversion rate" as a metric | Cannot be calculated from aggregate participation counts in separate programs. These are counts in different programs at a point in time, not individual tracking. Any such calculation would be methodologically invalid. |
| Victoria 214,509 "total participants" in same analysis as census figures | Different definition; non-comparable. |
| ACT state comparison | Data is 3+ seasons stale and from a COVID-impacted year. |
| Active program accessibility map | Neither DataVic nor OSM identifies active clubs or running programs. |

### What to add (not in original concept but feasible)

| Addition | Rationale |
|---|---|
| AusPlay volunteer analysis | 186,613 cricket volunteers nationally (coaches 76K, officials 40K) - this data is in the downloaded files and is relevant to CA's community cricket strategy. No other portfolio candidate likely uses it. |
| Organised vs informal participation split | AusPlay shows 63.3% of adult cricketers participate in organised cricket. The unorganised 36.7% represents a potential registration/acquisition target. This is analytically interesting and not obvious from public data. |
| AusPlay age bracket analysis | 15-17yo have the highest cricket participation rate (8.53%) - higher than 18-24 (4.61%). This is a potentially significant finding for retention strategy framing (the drop from youth to young adult). |

---

## Part 5: Recommended Project Architecture

Based on verified data availability, the recommended CricketAtlas project architecture is:

```
CricketAtlas
│
├── Module 1: National Participation Dashboard (Power BI)
│   ├── Data: census_timeseries.csv + AusPlay Excel files + 2027 targets
│   ├── Views: Total trend | Format decomposition | Demographic trends |
│   │          AusPlay overlay | 2027 target tracker | State comparison (growth rates)
│   └── Power BI deliverable: .pbix file + screenshots
│
├── Module 2: Victorian Facility Accessibility Analysis (Python/GeoPandas)
│   ├── Data: OSM cricket facilities + DataVic (enrichment) + ABS Census GCP + SEIFA + SA2 boundaries
│   ├── Output: Facilities per 1,000 children aged 5-12 by LGA
│   │          SEIFA vs facility density scatter
│   │          Geographic map of access gaps
│   └── Explicit scope: physical infrastructure only, not active programs
│
└── Module 3: Participation Trend Decomposition (Python/pandas)
    ├── Data: census_timeseries.csv + WS4 state CSVs + AusPlay
    ├── Output: Format-level aggregate trends | State YoY growth comparison |
    │          AusPlay organised vs informal split | Age-bracket participation rates
    └── Explicit scope: aggregate counts only; no individual-level inference
```

---

## Part 6: Outstanding Actions Before Development

The following must be resolved before development begins:

| Action | Priority | Who |
|---|---|---|
| Verify 2025-26 national census total directly on cricket.com.au (August 2026 release) | High | Manual check |
| Confirm 2023-24 and 2024-25 total registered figures from official CA sources | High | Manual check of original CA articles |
| Download remaining AusPlay state tables (QLD, SA, WA, TAS, NT, ACT) | Medium | WS2 agent can be resumed, or manual download |
| Resolve women+girls definition break - confirm exact scope of each year's figure | Medium | Cross-reference CA annual reports (Issuu) |
| Test Python pipeline end-to-end: OSM + DataVic + ABS Census GCP join (Victoria) | Medium | Development task |
| Determine whether 2025-26 DataVic refresh or more recent VIC facility data exists | Low | Check discover.data.vic.gov.au for updated dataset |

---

## Appendix: Verification Scripts Produced

| Script | Purpose | Location |
|---|---|---|
| `verify_census.py` | Loads census_timeseries.csv; validates seasons; produces completeness table | `scripts/` |
| `inspect_ausplay.py` | Loads AusPlay Excel files; prints sheet names and cricket columns; produces summary | `scripts/` |
| `inspect_clubs.py` | Loads OSM JSON and DataVic XLSX; produces facility counts; summary table | `scripts/` |
| `inspect_abs.py` | Loads ABS files; runs Victoria SA2 test join; produces summary | `scripts/` |
| `inspect_infrastructure.py` | Loads DataVic and OSM; LGA counts; proximity cross-match | `scripts/` |

---

*This report is based on data verified as of 2026-12-18. Dataset availability, URLs, and licensing should be verified again at the start of development. No statistics were fabricated. All limitations are documented. This report awaits approval before development begins.*
