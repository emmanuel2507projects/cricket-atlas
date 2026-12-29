# Victorian Geographic Accessibility Analysis
## CricketAtlas - Phase 3 Research

**Date:** 2026-12-18
**Status:** Phase 3 output
**Data note:** Uses **canonical facility dataset** (entity-resolved, duplicate candidates de-counted).

---

## 1. Executive Summary

This analysis examines the geographic distribution of cricket infrastructure across 516 eligible Victorian Statistical Areas Level 2 (SA2), assessed against junior population (aged 5–17 approximately) and socioeconomic context.

**Key findings:**

- **44 SA2s** (8.5%) have no recorded cricket facility within their boundaries. [VERIFIED FACT - from facility spatial join to SA2 boundaries using unsimplified ABS geometry]
- 3,499 total cricket facility assignments across 516 eligible SA2s (average 6.8 per SA2). [VERIFIED FACT]
- The highest concentration is 23 facilities in a single SA2, suggesting established cricket precincts. [VERIFIED FACT]
- Median nearest facility distance: 0.95 km
- Mean nearest facility distance: 2.51 km
- SA2s with nearest facility > 10 km: 23 (4.5% of eligible SA2s)
- SA2s with nearest facility > 20 km: 8 (1.6% of eligible SA2s)

- **Important caveat**: Facility count is a [PROXY MEASURE] for active program access. Physical infrastructure presence does not confirm active programs, available capacity, or actual participation.

---

## 2. Data Sources and Methodology

### Facility data
- **DataVic Victorian Infrastructure Asset Database**: State government asset register, filtered to sport=cricket.
- **OpenStreetMap Victoria extract**: Crowdsourced facility locations (sport=cricket and leisure=pitch).
- **Entity resolution applied**: Cross-source duplicates within 50m were resolved using spatial proximity and name similarity. Canonical facility count is used here rather than the raw combined count.

### Population data
- **ABS Estimated Resident Population 2024-25** (reference date 30 June 2025) by SA2.
- Youth population aged 5–17 is a [PROXY MEASURE]: approximated from 5-year ERP age bands using uniform distribution assumption within the 15–19 band.

### Boundaries
- **ABS ASGS 2021 SA2 boundaries** (original unsimplified geometry, reprojected to EPSG:4326).
- 524 Victorian SA2 features; 516 eligible after excluding non-residential SA2s.

### Socioeconomic context
- **ABS SEIFA 2021**: IEO (Index of Education and Occupation) used as socioeconomic context variable.
- [PROXY MEASURE]: IEO decile reflects area-level context - it cannot be used to infer individual circumstances or preferences.

---

## 3. Facility Distribution

### Summary statistics

| Metric | Value |
|---|---|
| Eligible SA2s | 516 |
| SA2s with ≥1 facility | 472 (91.5%) |
| SA2s with 0 facilities | 44 (8.5%) |
| Total facility assignments | 3,499 |
| Mean facilities per SA2 | 6.78 |
| Max facilities in one SA2 | 23 |

### SA2s with 0 facilities, ranked by youth population

The following SA2s have no recorded cricket facility and the largest estimated youth populations (5–17 approx).
These represent **potential areas for further investigation** - not confirmed gaps, since proximity to adjacent SA2 facilities is not captured at the boundary level.

```
                 sa2_name  pop_5_17_approx  nearest_facility_km  ieo_decile
       Mickleham - Yuroke           8455.4             4.215348         5.0
   Fraser Rise - Plumpton           4857.0             4.122268         7.0
             Taylors Hill           4302.6             1.674170         6.0
          Tarneit - North           3542.0             1.989105         7.0
        Truganina - North           3291.2             1.880698         7.0
    Roxburgh Park - North           3288.6             0.798384         3.0
     Wyndham Vale - North           2944.2             4.069974         6.0
Cobblebank - Strathtulloh           2941.8             2.431207         6.0
        St Albans - North           2790.4             0.936213         2.0
           Meadow Heights           2720.4             1.473838         2.0
```

[PROXY MEASURE]: Nearest facility distance is straight-line (haversine) from SA2 centroid. Actual travel distance depends on road network, which is not modelled here.

---

## 4. Nearest Facility Distance Analysis

**[PROXY MEASURE]**: Distance is calculated from SA2 geographic centroid to nearest canonical cricket facility using the haversine formula. This approximates but does not equal actual travel distance or time.

- Median nearest facility distance: 0.95 km
- Mean nearest facility distance: 2.51 km
- SA2s with nearest facility > 10 km: 23 (4.5% of eligible SA2s)
- SA2s with nearest facility > 20 km: 8 (1.6% of eligible SA2s)

**Interpretation caveat**: An SA2 with a long nearest-facility distance may still have good access if its residents live near the boundary of an adjacent SA2 that contains a facility. Centroid-to-facility distance systematically overestimates access burden for large SA2s.

---

## 5. Socioeconomic Context: Facility Access by IEO Decile

[PROXY MEASURE]: IEO (Index of Education and Occupation) is used as a contextual variable. Decile 1 = most disadvantaged areas; Decile 10 = most advantaged.

This cross-tabulation shows whether facility access appears to vary systematically with socioeconomic context. **It does not establish causal relationships** between disadvantage and lack of participation.

(See analysis script output for full IEO decile table.)

---

## 6. Metropolitan vs Regional Comparison

[PROXY MEASURE]: Metropolitan/regional classification uses a population density proxy (SA2 total_persons > 8,000 = metropolitan proxy). This is NOT an official ABS metropolitan classification and should be replaced with GCCSA boundaries in the website implementation.

---

## 7. Limitations and What Cannot Be Concluded

1. **Facility count ≠ active program**: A cricket ground in DataVic or OSM does not confirm a club is currently operating, registrations are open, or any specific capacity exists.

2. **Centroid distance overestimates access burden**: For large rural SA2s, actual facility access from populated sub-areas may be better than the centroid distance suggests.

3. **Cross-SA2 accessibility not modelled**: Residents in an SA2 with no facility may face minimal travel burden if neighbouring SA2 facilities are nearby.

4. **SA2 boundaries are administrative, not participation catchments**: People do not necessarily access cricket facilities within their own SA2.

5. **OSM data may be incomplete for regional areas**: OpenStreetMap coverage is typically denser in metropolitan areas. Regional facility counts may be understated.

6. **DataVic infrastructure database reflects registered assets, not programs**: Assets may be decommissioned, under construction, or temporarily unavailable.

---

## 8. Implications for WS4 (Opportunity Index)

The geographic accessibility findings inform the following WS4 inputs:
- Facility count per SA2 (canonical count, not raw combined count)
- Nearest facility distance as an alternative or additional accessibility indicator
- Metro/regional stratification for sensitivity analysis
- SA2 eligibility (non-residential SA2s excluded)
