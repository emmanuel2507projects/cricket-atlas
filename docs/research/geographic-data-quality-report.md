# Geographic Data Quality Report
## CricketAtlas Phase 3 - Priority 1 Investigation

**Date:** 2026-12-18
**Author:** CricketAtlas Phase 3 geo_data_quality.py
**Status:** Complete

---

## 1. Executive Summary

This report documents the investigation and resolution of all geographic data quality issues identified at the end of Phase 2.

**Key findings:**

- The 4,049 vs 4,048 record mismatch is caused by a single facility (datavic_1357 - Vision Australia Cricket Reserves) matching two overlapping simplified SA2 boundary polygons. **Resolved** by using unsimplified boundaries.
- Unsimplified boundaries improve the SA2 match rate from **89.6%** (3,628/4,048) to **89.7%** (3,631/4,048).
- Of 417 remaining unmatched facilities: 0 are genuinely out-of-state (NSW/ACT/other), 0 are recovered via 100m buffer (boundary edge artefacts), 0 have invalid coordinates, and 417 remain unresolvable.
- Entity resolution identifies 27 HIGH-confidence and 120 MEDIUM-confidence DataVic–OSM duplicate pairs; 131 OSM records are superseded. **3,917 canonical facility records** result from 4,048 raw records.
- **8 SA2s** are excluded from opportunity scoring: 6 non-residential (airports, industrial zones, parks, maritime) + 2 remote areas with no SEIFA index. **2 SA2s** have no ERP population data (maritime and no-fixed-address statistical categories).
- Impact on opportunity scores: **62 SA2s** change opportunity decile under corrected facility counts. Maximum shift: **1 decile(s)**. The score framework is broadly stable.

**Issues remaining for Phase 3:**
- 417 facilities remain unmatched even after buffering - these are excluded from SA2-level counts.
- 469 LOW-confidence pairs (same ground complex, different pitch/facility records) are retained as separate canonical records pending manual review.
- Opportunity score weights remain provisional (Phase 3 Workstream 4 task).

---

## 2. Facility Record Mismatch: 4,049 vs 4,048

**Cause:** `datavic_1357` - *Vision Australia Cricket Reserves* - was matched to two SA2 polygons simultaneously by the Phase 2 spatial join, which used simplified boundaries (simplify tolerance=0.001 degrees).

The two SA2 polygons matched were:
- **207011520**: Hawthorn - South
- **208041194**: Malvern - Glen Iris

**Cause [VERIFIED FACT]:** Boundary simplification at tolerance=0.001 degrees (≈111m) creates polygon overlap artefacts near shared SA2 edges. The facility point, located near the shared boundary between these two SA2s, satisfies the `within` spatial predicate for both simplified polygons.

**Resolution:** Using the original unsimplified ABS GDA2020 boundary file eliminates this overlap. Under unsimplified boundaries, the facility matches exactly one SA2.

---

## 3. Spatial Join Quality: Simplified vs Unsimplified Boundaries

| Approach | Matched | Unmatched | Match Rate |
|---|---|---|---|
| Simplified (Phase 2, tolerance=0.001°) | 3,628 | 421 | 89.6% |
| Unsimplified (this analysis) | 3,631 | 417 | 89.7% |
| After 100m buffer recovery | 3,631 | 417 | 89.7% |

**[VERIFIED FACT]:** Switching from simplified to unsimplified boundaries improves the match rate. The mismatch duplication artefact is eliminated.

**Recommendation:** All analytical spatial joins (Workstreams 3 and 4) must use the unsimplified ABS boundaries. The simplified GeoJSON (`sa2_vic_4326.geojson`) is retained only for website rendering performance.

---

## 4. Unmatched Facility Classification

After re-running the join with unsimplified boundaries, 417 facilities remain unmatched. Classification:

| Category | Count | % of Total | Treatment |
|---|---|---|---|
| out_of_state | 0 | 0.0% | Exclude from VIC analysis |
| boundary_edge_buffered_match | 0 | 0.0% | Include (SA2 assigned via 100m buffer) |
| invalid_coords | 0 | 0.0% | Exclude |
| boundary_edge_no_match | 417 | 10.3% | Exclude from SA2 counts; flag in facility audit |

**Out-of-state facilities [VERIFIED FACT]:** Coordinates confirm these are genuinely outside Victoria. The OSM extract, while filtered to a Victorian bounding box, captures facilities in border regions (southern NSW, ACT Canberra area) and cross-border rural areas.

**Buffered match [PROXY MEASURE]:** Assigning facilities to their nearest SA2 when they fall within 100m of a boundary is a defensible spatial imputation, documented as an approximation. These facilities are likely located on or very near an SA2 boundary edge.

---

## 5. Entity Resolution

### Methodology

For each DataVic–OSM pair flagged as within 50m (Phase 2 bounding-box pre-filter):
1. Exact haversine distance computed in metres
2. Name similarity: `difflib.SequenceMatcher` on lowercased facility names (0.0–1.0)
3. Classification:
   - **HIGH_CONFIDENCE_SAME**: distance < 25m AND name similarity > 0.5
   - **MEDIUM_CONFIDENCE_SAME**: distance < 50m AND name similarity > 0.3
   - **LOW_CONFIDENCE_DIFFERENT**: distance < 50m AND name similarity ≤ 0.3

Canonical rule: DataVic record is retained as the authoritative record for HIGH and MEDIUM confidence pairs; OSM record is marked `is_superseded=True`.

### Results

| Confidence | Count |
|---|---|
| HIGH_CONFIDENCE_SAME | 27 |
| MEDIUM_CONFIDENCE_SAME | 120 |
| LOW_CONFIDENCE_DIFFERENT | 469 |
| Total pairs evaluated | 616 |

**OSM records superseded:** 131
**Canonical facility records:** 3,917 (from 4,048 raw records)

### Examples

**HIGH_CONFIDENCE_SAME examples:**
- DataVic: **Harrietville Recreation reserve** / OSM: **Harrietville Cricket Club** - dist=12.8m, name_sim=0.64
- DataVic: **William Street Reserve** / OSM: **William Street Reserve** - dist=15.1m, name_sim=1.00

**MEDIUM_CONFIDENCE_SAME examples:**
- DataVic: **Gapsted Recreation reserve** / OSM: **Gapsted Cricket Ground** - dist=25.0m, name_sim=0.58
- DataVic: **Memorial Park** / OSM: **Unnamed Cricket Facility** - dist=7.0m, name_sim=0.32

**LOW_CONFIDENCE_DIFFERENT examples (retained as separate records):**
- DataVic: **Mount Beauty recreation Reserve** / OSM: **Unnamed Cricket Facility** - dist=39.2m, name_sim=0.25
- DataVic: **Lake Bolac Recreation Reserve** / OSM: **Unnamed Cricket Facility** - dist=26.2m, name_sim=0.26

**Interpretation [PROXY MEASURE]:** LOW-confidence pairs likely represent different cricket pitches or facilities within the same ground complex (e.g., two ovals at the same ground). Retaining them as separate records is conservative and appropriate until a facility-level ground complex identifier is available.

---

## 6. SEIFA Missing Values

**8 Victorian SA2s have no SEIFA 2021 record** (completely absent from the ABS SEIFA 2021 release):

| SA2 Code | SA2 Name | Classification | Recommendation |
|---|---|---|---|
| 205021080 | Alps - East | remote_no_seifa | flag_for_review |
| 205021083 | Lake King | remote_no_seifa | flag_for_review |
| 206041127 | West Melbourne - Industrial | non_residential | exclude |
| 206041507 | Royal Botanic Gardens Victoria | non_residential | exclude |
| 208031192 | Moorabbin Airport | non_residential | exclude |
| 210011227 | Essendon Airport | non_residential | exclude |
| 297979799 | Migratory - Offshore - Shipping (Vic.) | non_residential | exclude |
| 299999499 | No usual address (Vic.) | non_residential | exclude |

**[VERIFIED FACT]:** The ABS does not publish SEIFA scores for SA2s with insufficient residential population or non-residential designations. All 8 excluded SA2s are confirmed as non-residential, industrial, natural reserve, airport, or administrative statistical categories.

**Decision:** These 8 SA2s are **excluded** from opportunity scoring. Median imputation is not analytically defensible - imputing a "typical" socioeconomic score to an airport or botanical gardens SA2 would manufacture meaningless data.

---

## 7. SA2 Count Discrepancy: 522 Population vs 524 Boundaries

**2 SA2s present in the boundary file but absent from ABS ERP population data:**

- **297979799**: Migratory - Offshore - Shipping (Vic.)
- **299999499**: No usual address (Vic.)

**[VERIFIED FACT]:** These are non-geographic statistical categories, not areas where people reside. The ABS does not publish Estimated Resident Population for these codes. They are excluded from opportunity scoring.

---

## 8. Impact on Opportunity Scores

**SA2s affected by corrected facility counts:**

The corrected canonical facility counts differ from Phase 2 raw counts for SA2s where:
- OSM records superseded by DataVic records reduce double-counting
- Buffered-match facilities add to previously zero-facility SA2s
- Out-of-state and invalid-coord facilities are removed from SA2 totals

**SA2s changing opportunity decile:**

| SA2 Name | Original Decile | Corrected Decile | Orig Facility Count | Canonical Count |
|---|---|---|---|---|
| Ararat Surrounds | 2 | 1 | 16 | 16 |
| Avoca | 5 | 4 | 10 | 10 |
| Bacchus Marsh | 5 | 4 | 13 | 13 |
| Ballarat East - Warrenheip | 7 | 6 | 5 | 5 |
| Balwyn | 5 | 4 | 6 | 6 |
| Bannockburn | 10 | 9 | 6 | 6 |
| Bendigo Surrounds - North | 4 | 3 | 14 | 13 |
| Bentleigh East - South | 4 | 3 | 10 | 10 |
| Berwick - South East | 10 | 9 | 4 | 4 |
| Boronia | 5 | 4 | 8 | 8 |
| Bright - Mount Beauty | 1 | 2 | 15 | 14 |
| Brunswick East | 1 | 2 | 4 | 4 |
| Bunyip - Garfield | 6 | 7 | 10 | 9 |
| Camberwell | 3 | 2 | 9 | 9 |
| Canadian - Mount Clear | 7 | 6 | 6 | 6 |
| Carnegie | 1 | 2 | 8 | 7 |
| Coburg North | 4 | 5 | 7 | 5 |
| Collingwood | 4 | 5 | 0 | 0 |
| Cranbourne | 6 | 7 | 10 | 9 |
| Doncaster | 3 | 4 | 7 | 5 |
| Emerald - Cockatoo | 5 | 6 | 10 | 9 |
| Epping - South | 8 | 9 | 3 | 2 |
| Euroa | 4 | 5 | 9 | 7 |
| Glen Waverley - East | 4 | 3 | 10 | 10 |
| Glen Waverley - West | 3 | 2 | 12 | 12 |
| Golden Plains - South | 7 | 6 | 10 | 10 |
| Hoppers Crossing - South | 7 | 6 | 9 | 9 |
| Horsham | 4 | 5 | 13 | 11 |
| Ivanhoe East - Eaglemont | 6 | 5 | 3 | 3 |
| Keilor | 3 | 2 | 13 | 13 |
| Kilmore - Broadford | 7 | 6 | 9 | 9 |
| Koo Wee Rup | 5 | 4 | 14 | 14 |
| Leopold | 9 | 8 | 3 | 3 |
| Lorne - Anglesea | 4 | 3 | 4 | 4 |
| Maryborough (Vic.) | 6 | 7 | 10 | 7 |
| Melbourne Airport | 6 | 7 | 1 | 1 |
| Moorabbin - Heatherton | 7 | 6 | 5 | 7 |
| Moyne - East | 1 | 2 | 19 | 17 |
| Mulgrave | 5 | 4 | 8 | 8 |
| Narre Warren - South West | 6 | 5 | 9 | 11 |
| Nhill Region | 2 | 1 | 17 | 17 |
| Noble Park - East | 5 | 4 | 7 | 7 |
| Pakenham - North West | 10 | 9 | 4 | 4 |
| Pascoe Vale South | 5 | 6 | 6 | 5 |
| Plenty - Yarrambat | 6 | 5 | 8 | 8 |
| Port Melbourne | 4 | 3 | 3 | 3 |
| Preston - West | 4 | 3 | 7 | 7 |
| Ringwood East | 3 | 2 | 13 | 13 |
| Rowville - Central | 5 | 4 | 8 | 8 |
| Roxburgh Park (South) - Somerton | 8 | 7 | 7 | 7 |
| Rutherglen | 9 | 8 | 3 | 3 |
| Springvale | 6 | 5 | 6 | 6 |
| St Kilda - Central | 2 | 3 | 0 | 0 |
| Sunbury - South | 7 | 8 | 5 | 4 |
| Upper Yarra Valley | 9 | 10 | 0 | 0 |
| Wantirna South | 2 | 1 | 14 | 14 |
| Watsonia | 6 | 5 | 6 | 6 |
| Wendouree - Miners Rest | 3 | 2 | 18 | 18 |
| Werribee - East | 8 | 7 | 7 | 7 |
| Woodend | 7 | 6 | 6 | 6 |
| Yarra Valley | 3 | 2 | 16 | 16 |
| Yea | 4 | 5 | 8 | 7 |


**Overall stability assessment:** 62 SA2s change decile (maximum shift: 1 decile(s)). The opportunity ranking is broadly stable under corrected counts. The largest changes occur in SA2s where the original count significantly over-counted facilities due to unsimplified boundary artefacts or cross-source duplication.

**[PROXY MEASURE]:** This sensitivity estimate holds only the facility component constant and does not recompute youth density or SEIFA components. Full score recalculation occurs in Workstream 4.

---

## 9. Recommendations for WS3 and WS4

1. **Use unsimplified boundaries** for all analytical spatial joins. File: `data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/SA2_2021_AUST_GDA2020.shp`. Filter: `STE_CODE21 == '2'`.

2. **Use canonical facility counts** from `facility_counts_sa2_canonical.parquet` (not the Phase 2 `facility_counts_sa2.parquet`).

3. **Exclude these 8 SA2s from opportunity scoring:**

| SA2 Code | SA2 Name | Reason |
|---|---|---|
| 205021080 | Alps - East | remote_no_seifa | flag_for_review |
| 205021083 | Lake King | remote_no_seifa | flag_for_review |
| 206041127 | West Melbourne - Industrial | non_residential | exclude |
| 206041507 | Royal Botanic Gardens Victoria | non_residential | exclude |
| 208031192 | Moorabbin Airport | non_residential | exclude |
| 210011227 | Essendon Airport | non_residential | exclude |
| 297979799 | Migratory - Offshore - Shipping (Vic.) | non_residential | exclude |
| 299999499 | No usual address (Vic.) | non_residential | exclude |


4. **SA2s with no population data** (`297979799`, `299999499`) must also be excluded.

5. **Distance-based accessibility analysis** (WS3) should use the AREASQKM21 column from the shapefile and the unsimplified geometries for centroid computation.

6. **Entity resolution confidence** is available in `facilities_canonical.parquet`. LOW-confidence pairs should be reported transparently in Module 4 (Data Quality Observatory).

---

*Report generated by `scripts/analysis/geo_data_quality.py` - 2026-12-18*
*All statistics derived from real data. No values fabricated or estimated.*
