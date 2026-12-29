# Workstream 5 — ABS Demographic and Geography Data Verification

**CricketAtlas Portfolio Project**
**Prepared:** December 2026
**Purpose:** Verify that population denominators and geographic boundary files needed for CricketAtlas geographic analysis are available and usable

---

## Executive Summary

All four target ABS datasets were successfully downloaded and inspected. The pipeline is confirmed usable. Key findings:

**All datasets are available, downloadable, and machine-readable.** No authentication, paywall, or restricted access was encountered. All data is published under Creative Commons Attribution 4.0 International.

**Age 5–12 representation:**
- The ABS Cat. 3235.0 Population Estimates (2025) publish 5-year age bands. Exact age 5–12 counts are not possible from this source; the best approximation is ages 5–9 (complete band) plus 3/5 of the 10–14 band, assuming uniform distribution within that band.
- The 2021 Census GCP DataPack (table G04A) contains **single-year counts** for each age from 0 to 85+. Ages 5–12 can be **exactly computed** by summing `Age_yr_5_P` through `Age_yr_12_P`. This is the preferred source for participation rate denominators at the age 5–12 level.

**Geographic granularity:** SA2 (Statistical Area Level 2) is the finest available granularity for all three demographic datasets. 2,454 SA2s nationally and 522 in Victoria are covered by the population estimates; 2,473 SA2s are present in the boundary file.

**Test join result:** Population estimates (2025) joined to SA2 boundary polygons (2021) for Victoria produced a 99.6% match rate (522 of 524 SA2s). The 2 unmatched areas are non-residential special areas ("Migratory – Offshore – Shipping" and "No usual address") and should be excluded from participation rate analysis.

**Recommended join key:** SA2 9-digit code. This key is consistent across all four datasets and links population denominators, SEIFA socioeconomic scores, and geographic boundaries in a single join.

**Postcode-to-SA2 crosswalk:** No direct ABS correspondence file exists for 2021 Postal Areas (POA) to 2021 SA2. The recommended approach for joining postcode-based club locations to SA2 is a spatial point-in-polygon join using geopandas and the SA2 boundary shapefile.

---

## Dataset Profiles

### Dataset 1 — Population by Age and Sex, SA2 (ABS Cat. 3235.0, 2025 estimates)

| Field | Value |
|---|---|
| **Source** | Australian Bureau of Statistics, Regional Population by Age and Sex |
| **Exact URL** | https://www.abs.gov.au/statistics/people/population/regional-population-age-and-sex/2025/32350DS0001_2025.xlsx |
| **Licence** | Creative Commons Attribution 4.0 International (CC BY 4.0) |
| **Local filename** | `data/raw/abs/population_by_age_sa2.xlsx` |
| **Reference period** | Estimated Resident Population at 30 June 2025 |
| **Geographic granularity** | SA2 (Statistical Area Level 2) |
| **Row count** | 2,454 valid SA2 rows (2,464 total rows including sub-totals) |
| **State coverage** | NSW 642, VIC 522, QLD 546, SA 174, WA 265, TAS 99, NT 68, ACT 134, Other Territories 4 |
| **Verification status** | Downloaded and inspected |

**Actual structure:**

The file contains 4 sheets: Contents, Table 1 (males), Table 2 (females), Table 3 (persons). Each data sheet follows the same layout. Rows 0–5 are header metadata; data begins at row 6.

Columns (29 total):
- Geographic hierarchy: S/T code, S/T name, GCCSA code, GCCSA name, SA4 code, SA4 name, SA3 code, SA3 name, SA2 code (9-digit), SA2 name
- Age groups (5-year bands): 0–4, 5–9, 10–14, 15–19, 20–24, 25–29, 30–34, 35–39, 40–44, 45–49, 50–54, 55–59, 60–64, 65–69, 70–74, 75–79, 80–84, 85 and over
- Total (all ages)

**Age group availability for cricket research:**

Standard ABS age bands of 5-year groups are published. The cricket-relevant range of 5–12 years spans two age bands:
- Ages 5–9: complete band available as a single column
- Ages 10–14: complete band available; ages 10–12 are within this band but 13–14 are not cricket-relevant (junior cricket in some competitions extends to 12; most formats use 5–17)

To approximate population aged 5–12 from this dataset:
```
pop_5_12_approx = pop_5_9 + pop_10_14 * (3/5)
```
This assumes a uniform distribution of persons within the 10–14 band. For Victoria 2025, this yields approximately 662,383.

**Victoria sample statistics (2025):**
- Total SA2s: 522
- Total population (all ages): 7,073,859
- Population aged 5–9: 409,415
- Population aged 10–14: 421,614
- Approximate population aged 5–12: 662,383

**Missingness:** 0 missing values in age group columns.

**Suitable join keys:** SA2 9-digit code (column `sa2_code`, zero-padded to 9 digits)

**Potential analytical applications:**
- Population denominator for participation rate calculations at SA2 or LGA level
- Time-series comparisons using the companion file DS0005 (2001–2025, 29.9 MB)
- Denominator standardisation for comparing cricket participation rates across age-different areas

**Limitations:**
- 5-year age bands prevent exact age 5–12 counts; approximation required (uniform distribution assumption may not hold in areas with unusual age profiles)
- Population estimates are for June 2025; Census-based participation data would be from 2021—a 4-year gap
- SA2 boundaries used in population estimates are the 2021 ASGS edition; care needed if joining to pre-2021 geographic data
- 4 "Other Territories" SA2s are outside mainland state/territory structures and may require special handling

---

### Dataset 2 — 2021 Census Community Profiles (GCP), Victoria, SA2 Level

| Field | Value |
|---|---|
| **Source** | Australian Bureau of Statistics, 2021 Census DataPacks |
| **Exact URL** | https://www.abs.gov.au/census/find-census-data/datapacks/download/2021_GCP_all_for_VIC_short-header.zip |
| **Licence** | Creative Commons Attribution 4.0 International (CC BY 4.0) |
| **Local filename** | `data/raw/abs/census_2021_gcp_vic.zip` |
| **Reference period** | Census night, 10 August 2021 |
| **Geographic granularity** | Multiple (this zip includes SA1, SA2, SA3, SA4, LGA, POA, SAL, GCCSA, STE, RA, SUA, UCL, SOS, CED, SED); SA2 is the focus |
| **File size** | 150,696,713 bytes (~143 MB compressed) |
| **Row count** | 524 SA2s in Victoria; 1,914 total entries in zip; 119 SA2-level CSV files |
| **Verification status** | Downloaded and inspected |

**Actual structure (SA2 level, G04A — Age by Sex):**

The file of primary interest for participation rate analysis is `2021Census_G04A_VIC_SA2.csv` (inside the zip at path `2021 Census GCP All Geographies for VIC/SA2/VIC/`).

Shape: 524 rows × 201 columns

Join key column: `SA2_CODE_2021` (integer, 9-digit)

Age columns available: individual single-year counts for each sex (Male `_M`, Female `_F`, Persons `_P`) from age 0 to 85+. The cricket-relevant columns include:
- `Age_yr_5_P` through `Age_yr_12_P`: individual year counts, persons (8 columns)
- `Age_yr_5_9_P`: 5-year group total, persons
- `Age_yr_10_14_P`: 5-year group total, persons
- Equivalent Male and Female columns for each

**Age 5–12 exact calculation:**
```python
pop_5_12_exact = df[["Age_yr_5_P","Age_yr_6_P","Age_yr_7_P","Age_yr_8_P",
                       "Age_yr_9_P","Age_yr_10_P","Age_yr_11_P","Age_yr_12_P"]].sum(axis=1)
```

**Victoria sample statistics (Census 2021):**
- SA2s: 524
- Population aged 5–12 (exact): 637,647
- Population aged 5–9: 402,236
- Population aged 10–14: 391,421
- SA2s with zero population aged 5–12: 11 (small non-residential or industrial areas)

**Missingness:** 0 missing values in G04A.

**Other relevant GCP tables:**
- G01: Selected Person Characteristics (useful for population context)
- G02: Selected Medians and Averages
- G17 (A, B, C): Industry of Employment (useful for socioeconomic context)
- G19 (A, B, C): Highest Level of Schooling

**Suitable join keys:** `SA2_CODE_2021` (integer or zero-padded 9-digit string)

**Potential analytical applications:**
- Exact population denominator for ages 5–12 at SA2 level
- More granular participation rate analysis (by single year of age if participation records include age)
- Cross-tabulation with other Census variables (e.g., country of birth by age) for equity analysis
- Provides 2021 baseline; use in conjunction with the 2025 population estimates for recency

**Limitations:**
- Reference period is 2021; 4–5 year lag to current date
- "Usual residence" count, not age at a specific date (some edge cases with people away from home on Census night)
- The full Australia GCP DataPack is 584 MB; this Victoria-only zip is 143 MB
- 11 SA2s with zero population aged 5–12 may be non-residential or industrial areas; exclusion from denominators is appropriate

---

### Dataset 3 — SEIFA 2021 SA2 (Socio-Economic Indexes for Areas)

| Field | Value |
|---|---|
| **Source** | Australian Bureau of Statistics, Socio-Economic Indexes for Areas (SEIFA), Australia, 2021 |
| **Exact URL** | https://www.abs.gov.au/statistics/people/people-and-communities/socio-economic-indexes-areas-seifa-australia/2021/Statistical%20Area%20Level%202%2C%20Indexes%2C%20SEIFA%202021.xlsx |
| **Licence** | Creative Commons Attribution 4.0 International (CC BY 4.0) |
| **Local filename** | `data/raw/abs/seifa_2021_sa2.xlsx` |
| **Reference period** | Based on 2021 Census data; released 27 April 2023 |
| **Geographic granularity** | SA2 (Statistical Area Level 2) |
| **Row count** | 2,366 valid SA2 rows |
| **Verification status** | Downloaded and inspected |

**Actual structure:**

The file contains 8 sheets: Contents, Table 1 (Summary — all 4 indexes), Tables 2–5 (individual index detail), Table 6 (Excluded Areas), Explanatory Notes.

Table 1 columns (11 total):
- `sa2_code`: 2021 SA2 9-digit code
- `sa2_name`: SA2 name
- `irsd_score`: Index of Relative Socio-economic Disadvantage score (national mean = 1000)
- `irsd_decile`: IRSD decile within Australia (1 = most disadvantaged)
- `irsad_score`: Index of Relative Socio-economic Advantage and Disadvantage score
- `irsad_decile`: IRSAD decile
- `ier_score`: Index of Economic Resources score
- `ier_decile`: IER decile
- `ieo_score`: Index of Education and Occupation score
- `ieo_decile`: IEO decile
- `usual_resident_pop`: Usual resident population used in SEIFA calculation

**Score ranges (national):**
- IRSD: 448 to 1171 (national mean = 1000, SD ≈ 100)
- IRSD decile 1 (most disadvantaged): 235 SA2s
- IRSD decile 10 (least disadvantaged): 235 SA2s

**Missingness:** No missing values in the main index columns (some NaN in IEO decile/score for a small number of rows with insufficient data; these appear in Table 6 as excluded areas).

**Suitable join keys:** SA2 9-digit code (zero-padded to 9 digits)

**Potential analytical applications:**
- Primary socioeconomic context variable for cricket participation equity analysis
- Test hypothesis: do lower-SEIFA areas have lower cricket club density or participation rates?
- Stratify participation rate analysis by IRSD decile to identify disadvantage gaps
- IRSAD separates advantage from disadvantage (useful for targeting both ends of the spectrum)
- IEO specifically captures education and occupation factors relevant to volunteer capacity in cricket clubs

**Limitations:**
- Based on 2021 Census; socioeconomic conditions change over time
- SEIFA is a relative index; scores are relative to 2021 national mean, not absolute poverty measures
- 107 SA2s are excluded from one or more indexes (insufficient population or extreme non-residential areas); see Table 6 in the SEIFA file
- SEIFA is an area-level measure; individual-level socioeconomic status of cricket participants may vary substantially within an SA2

---

### Dataset 4 — ASGS SA2 2021 Digital Boundary Files (GDA2020)

| Field | Value |
|---|---|
| **Source** | Australian Bureau of Statistics, Australian Statistical Geography Standard (ASGS) Edition 3, Digital Boundary Files |
| **Exact URL** | https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files/SA2_2021_AUST_SHP_GDA2020.zip |
| **Licence** | Creative Commons Attribution 4.0 International (CC BY 4.0) |
| **Local filename** | `data/raw/abs/boundaries/SA2_2021_AUST_SHP_GDA2020.zip` |
| **Extracted path** | `data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/` |
| **Reference period** | 2021 (ASGS Edition 3, valid July 2021 – June 2026) |
| **Geographic granularity** | SA2 (the shapefile defines SA2 boundaries) |
| **Row count** | 2,473 SA2 polygons nationally |
| **Verification status** | Downloaded, extracted, and inspected |

**Actual structure:**

The zip extracts to 5 files:
- `SA2_2021_AUST_GDA2020.shp` — geometry (70.5 MB)
- `SA2_2021_AUST_GDA2020.dbf` — attributes (1.5 MB)
- `SA2_2021_AUST_GDA2020.prj` — projection definition
- `SA2_2021_AUST_GDA2020.shx` — shape index
- `SA2_2021_AUST_GDA2020.xml` — metadata

Coordinate Reference System: EPSG:7844 (GDA2020 geographic coordinates)

Columns (16 attribute columns + geometry):
`SA2_CODE21`, `SA2_NAME21`, `CHG_FLAG21`, `CHG_LBL21`, `SA3_CODE21`, `SA3_NAME21`, `SA4_CODE21`, `SA4_NAME21`, `GCC_CODE21`, `GCC_NAME21`, `STE_CODE21`, `STE_NAME21`, `AUS_CODE21`, `AUS_NAME21`, `AREASQKM21`, `LOCI_URI21`

The `CHG_FLAG21` and `CHG_LBL21` columns record changes from ASGS 2016 to 2021 (useful for time-series work).

**SA2s per state:**
- NSW: 644 | VIC: 524 | QLD: 548 | SA: 176 | WA: 267
- TAS: 101 | NT: 70 | ACT: 136 | Other Territories: 6 | Outside Australia: 1

**Geometry:**
- Polygons: 2,243; MultiPolygons: 211 (islands and discontinuous areas)
- Missing geometries: 19 (non-spatial SA2s such as "Migratory – Offshore – Shipping" and "No usual address" categories)

**Missingness:** 19 SA2s have null geometries; these are non-residential statistical categories that should be excluded from spatial analysis.

**Suitable join keys:** `SA2_CODE21` (string, 9-digit, matches SA2 code in population and SEIFA datasets)

**Potential analytical applications:**
- Choropleth mapping of participation rates, population density, SEIFA deciles
- Spatial point-in-polygon join: assign SA2 codes to cricket club locations (lat/lon)
- Spatial proximity analysis: distance from club to nearest SA2 population centroid
- Create composite geographic visualisations for the CricketAtlas portfolio

**Limitations:**
- GDA2020 datum (EPSG:7844); geocoders and OpenStreetMap data use WGS84 (EPSG:4326). The difference is very small (<1 m in most of Australia) but geopandas will require CRS alignment before spatial joins
- 19 null-geometry SA2s must be filtered out before spatial operations
- The companion LGA 2021 file (`LGA_2021_AUST_GDA2020_SHP.zip`, 38 MB) is available at the same URL path and should be downloaded if LGA-level analysis is required

---

## Age 5–12 Representation Assessment

The age range 5–12 is not a standard ABS grouping. The available options and their suitability are:

### Option A: Population Estimates (Cat. 3235.0, DS0001) with approximation
- Age groups available: 0–4, 5–9, 10–14, ...
- Approximation: `pop_5_12 = pop_5_9 + pop_10_14 * (3/5)`
- Accuracy: Assumes uniform age distribution within the 10–14 band. This assumption is acceptable for large areas but may be less reliable for small SA2s where random variation dominates.
- Recency: June 2025 estimates (most current available)
- Error bound: Roughly ±5–10% for typical SA2s; larger errors possible in rapidly growing greenfield areas where the age structure within bands may be skewed

### Option B: 2021 Census GCP (G04A single-year columns) — PREFERRED for exact counts
- Age groups available: individual years 0–85+
- Calculation: `pop_5_12 = sum(Age_yr_5_P ... Age_yr_12_P)`
- Accuracy: Exact (no approximation needed)
- Limitation: Reference period is 2021 (4–5 year lag)

### Recommendation for CricketAtlas Analysis
Use **Option B (Census GCP G04A)** as the primary participation rate denominator for the age 5–12 group, because exactness is more important than recency at the SA2 level for a portfolio analysis.

For tables and maps where recency is emphasised (e.g., comparing 2024–25 participation to current population), use **Option A** with the approximation and document the method clearly. The difference between the two options for Victoria is approximately 25,000 (637,647 exact vs. approximately 662,383 — a difference partly explained by the 2021 vs. 2025 reference period gap, as Victoria's population grew about 4% in that period).

---

## Geographic Join Key Recommendation

### Recommended primary join key: SA2 9-digit code

**Rationale:**

1. **All ABS demographic data is natively at SA2 level.** The population estimates, Census GCP, and SEIFA files all use the SA2 9-digit code as their primary identifier. No transformation is required.

2. **SA2 is the finest publicly available granularity.** SA1 data exists in the Census DataPacks but SA1-level population estimates are not published; SA1 is too fine for practical use as a join key without derived denominators.

3. **2,454 SA2s nationally is analytically useful.** This is enough granularity to identify geographic patterns in participation rates while being coarse enough that most SA2s have enough population to yield stable participation rate estimates.

4. **The test join confirmed a 99.6% match rate** between the 2025 population estimates and the 2021 boundary shapefile. The 2 unmatched SA2s ("Migratory – Offshore – Shipping" and "No usual address") are non-residential categories that should be excluded from analysis.

### Secondary option: LGA (Local Government Area)

LGA is appropriate if:
- Participation data is only available at the LGA level (e.g., from state cricket associations or council records)
- The analysis needs to link to council-level policy or funding data

The LGA 2021 boundary file is available at the same ABS URL path (`LGA_2021_AUST_GDA2020_SHP.zip`, 38 MB). SEIFA and population estimates are also available at LGA level.

### Postcode (POA) is not recommended as the primary key

**Issues with postcode:**
- No direct ABS correspondence table between 2021 Postal Areas (POA) and 2021 SA2 exists on the ASGS correspondences page. Only a 2016 POA to 2021 POA file is available.
- Postcodes are defined by Australia Post for mail delivery, not for statistical analysis; they can cross SA2 and even SA3 boundaries.
- POA-to-SA2 is a many-to-many relationship: one postcode can span multiple SA2s, and one SA2 can contain parts of multiple postcodes.

**If postcode data is unavoidable** (e.g., club registration data only has postcodes):
- Use a spatial point-in-polygon join: geocode the postcode centroid (or use ABS Postal Area centroids from the ASGS boundary files), then perform a spatial join to assign the containing SA2.
- Alternatively, download the ABS Postal Areas 2021 boundary file and use geopandas to create a custom POA-to-SA2 correspondence via spatial intersection.

The archived 2011 POA-to-SA2 correspondence (`1270.0.55.006`, via abs.gov.au) exists but references 2011 geographies; it is not suitable for 2021 analysis.

---

## Test Join Result

**Join:** Victoria estimated resident population (ABS Cat. 3235.0, DS0001, June 2025) × SA2 2021 ASGS boundary shapefile

**Method:** pandas `DataFrame.merge()`, left join from shapefile to population data, on SA2 9-digit code

**Result:**

| Metric | Value |
|---|---|
| Victoria SA2s in shapefile | 524 |
| Victoria SA2s in population data | 522 |
| Matched | 522 |
| Unmatched | 2 |
| Match rate | 99.6% |
| Unmatched reason | Non-residential special areas (Migratory–Offshore–Shipping; No usual address) |

**Population totals for matched SA2s:**

| Measure | Value |
|---|---|
| Total population (all ages) | 7,073,859 |
| Population aged 5–9 | 409,415 |
| Population aged 10–14 | 421,614 |
| Approximate population aged 5–12 | 662,383 |

**Top 5 Victoria SA2s by total population (2025 estimates):**

| SA2 Name | SA2 Code | Pop 5–9 | Pop 10–14 | Approx 5–12 | Total |
|---|---|---|---|---|---|
| Mickleham – Yuroke | 210051445 | 4,232 | 3,015 | 6,041 | 39,389 |
| Wollert | 209041437 | 3,625 | 3,065 | 5,464 | 36,658 |
| Rockbank – Mount Cottrell | 213041359 | 3,376 | 2,451 | 4,847 | 35,856 |
| Werribee – West | 213051468 | 2,759 | 2,224 | 4,093 | 32,943 |
| Wallan | 209041224 | 2,578 | 2,181 | 3,887 | 30,342 |

**Conclusion:** The join pipeline is confirmed operational. The two unmatched SA2s are expected and appropriate to exclude from participation rate analysis.

---

## Dataset File Inventory

| Local filename | Source | Size | Reference period | Rows | Join key |
|---|---|---|---|---|---|
| `data/raw/abs/population_by_age_sa2.xlsx` | ABS Cat. 3235.0 DS0001 2025 | 1.2 MB | June 2025 est. | 2,454 SA2s | SA2 9-digit code |
| `data/raw/abs/census_2021_gcp_vic.zip` | 2021 Census GCP VIC all geographies | 143 MB | Census night Aug 2021 | 524 SA2s (VIC) | SA2_CODE_2021 |
| `data/raw/abs/seifa_2021_sa2.xlsx` | SEIFA 2021 SA2 indexes | 1.3 MB | 2021 Census-derived | 2,366 SA2s | SA2 9-digit code |
| `data/raw/abs/boundaries/SA2_2021_AUST_SHP_GDA2020.zip` | ASGS Ed. 3 SA2 boundary file (compressed) | 48 MB | ASGS 2021 | 2,473 polygons | SA2_CODE21 |
| `data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/` | Extracted shapefile directory | 68 MB extracted | ASGS 2021 | 2,473 polygons | SA2_CODE21 |

---

## Licence Verification

All ABS datasets published on abs.gov.au are released under **Creative Commons Attribution 4.0 International (CC BY 4.0)**. This licence permits:
- Use for any purpose (including commercial and analytical work)
- Distribution of derived works
- Requirement: attribution to the Australian Bureau of Statistics

Standard attribution text:
> Source: Australian Bureau of Statistics, [dataset name], [year], [URL]. Licensed under Creative Commons Attribution 4.0 International.

The CC BY 4.0 licence is stated in the Creative Commons licensing readme file included in the Census DataPack zip (`CreativeCommons_Licensing_readme.txt`).

---

## Next Steps for CricketAtlas Analysis

1. **Exact age 5–12 denominator:** Extract `2021Census_G04A_VIC_SA2.csv` from the Census GCP zip and compute `pop_5_12 = sum(Age_yr_5_P ... Age_yr_12_P)` for each SA2. This is the preferred denominator.

2. **SEIFA join:** Merge SEIFA SA2 Table 1 to the population/boundary data on SA2 9-digit code to add socioeconomic context.

3. **Club location spatial join:** Obtain cricket club locations (lat/lon from OpenStreetMap or state association data), reproject to EPSG:7844 (or use `gdf.to_crs()` to align), then use `geopandas.sjoin()` with the SA2 boundary file to assign SA2 codes to each club.

4. **Participation rate calculation:**
   ```
   participation_rate_sa2 = clubs_in_sa2 / pop_5_12_sa2
   ```
   Or if registered player counts are available:
   ```
   participation_rate_sa2 = registered_players_sa2 / pop_5_12_sa2
   ```

5. **LGA shapefile:** Download `LGA_2021_AUST_GDA2020_SHP.zip` if LGA-level analysis is required (e.g., to link with council funding data).

6. **National extension:** Download the full Australia GCP DataPack (`2021_GCP_all_for_AUS_short-header.zip`, 584 MB) or the Australia-only summary (`2021_GCP_AUS_for_AUS_short-header.zip`, 5 MB) for national-level analysis.

---

*All files downloaded December 2026. All URLs and file structures verified against live ABS website.*
