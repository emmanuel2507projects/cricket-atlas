"""
Phase 3 WS3: Victorian Geographic Accessibility Analysis
=========================================================
Analyses the geographic distribution of cricket facilities relative to
youth populations across Victorian SA2 regions.

DEPENDENCIES: Requires Priority 1 corrected outputs:
  data/processed/staging/facilities_canonical.parquet
  data/processed/staging/facility_counts_sa2_canonical.parquet
  data/processed/staging/sa2_eligibility.parquet

Also requires:
  data/processed/staging/population_sa2.parquet
  data/processed/staging/seifa_sa2.parquet
  data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/SA2_2021_AUST_GDA2020.shp

Outputs:
  data/processed/staging/geographic_accessibility.parquet
  research/analysis/GEOGRAPHIC_ACCESSIBILITY_ANALYSIS.md

Usage:
  python -I scripts/analysis/geographic_accessibility.py
"""

import sys
import pathlib
import math
import json

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

import pandas as pd
import numpy as np
import geopandas as gpd
import duckdb

STAGING = ROOT / "data" / "processed" / "staging"
RESEARCH = ROOT / "research" / "analysis"
RESEARCH.mkdir(parents=True, exist_ok=True)


def haversine_km(lat1, lon1, lat2, lon2):
    """Haversine distance in kilometres."""
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlam = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlam / 2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def load_or_fallback(canonical_path, fallback_path, label):
    """Load canonical output if it exists; fall back to original."""
    if canonical_path.exists():
        df = pd.read_parquet(canonical_path)
        print(f"  Loaded {label} from canonical: {len(df):,} rows")
        return df, True
    elif fallback_path.exists():
        df = pd.read_parquet(fallback_path)
        print(f"  WARNING: Canonical not found  -  loading fallback for {label}: {len(df):,} rows")
        return df, False
    else:
        raise FileNotFoundError(f"Neither canonical nor fallback found for {label}")


def main():
    print("=== WS3: Victorian Geographic Accessibility Analysis ===\n")

    con = duckdb.connect(':memory:')

    # --- Load corrected canonical files (from Priority 1) ---
    print("Loading corrected facility data...")
    fc, is_canonical_fc = load_or_fallback(
        STAGING / "facility_counts_sa2_canonical.parquet",
        STAGING / "facility_counts_sa2.parquet",
        "facility counts"
    )
    fc['sa2_code'] = fc['sa2_code'].astype(str).str.zfill(9)
    print(f"  Facility count SA2s: {len(fc):,}")

    fac, is_canonical_fac = load_or_fallback(
        STAGING / "facilities_canonical.parquet",
        STAGING / "facilities.parquet",
        "facilities"
    )
    print(f"  Facility records: {len(fac):,}")

    # --- Load SA2 eligibility (from Priority 1) ---
    eligibility_path = STAGING / "sa2_eligibility.parquet"
    if eligibility_path.exists():
        eligibility = pd.read_parquet(eligibility_path)
        eligibility['sa2_code'] = eligibility['sa2_code'].astype(str).str.zfill(9)
        eligible_sa2s = set(eligibility[eligibility['eligibility_status'] == 'eligible']['sa2_code'])
        print(f"  Eligible SA2s (from eligibility file): {len(eligible_sa2s)}")
    else:
        print("  WARNING: sa2_eligibility.parquet not found  -  including all SA2s")
        eligible_sa2s = None

    # --- Load population ---
    print("\nLoading population data...")
    pop = pd.read_parquet(STAGING / "population_sa2.parquet")
    pop['sa2_code'] = pop['sa2_code'].astype(str).str.zfill(9)
    print(f"  Victorian SA2s with population: {len(pop):,}")

    # --- Load SEIFA ---
    print("\nLoading SEIFA data...")
    seifa = pd.read_parquet(STAGING / "seifa_sa2.parquet")
    seifa['sa2_code'] = seifa['sa2_code'].astype(str).str.zfill(9)

    # --- Load unsimplified boundaries for SA2 centroids ---
    print("\nLoading SA2 boundaries for centroids...")
    bounds = gpd.read_file(
        ROOT / "data" / "raw" / "abs" / "boundaries" / "SA2_2021_AUST_GDA2020" / "SA2_2021_AUST_GDA2020.shp"
    )
    # Filter Victoria
    state_col = next(
        (c for c in bounds.columns
         if 'state' in c.lower() and 'code' in c.lower() and 'sa2' not in c.lower()),
        None
    )
    if state_col is None:
        # Try alternate pattern
        state_col = next(
            (c for c in bounds.columns if 'ste' in c.lower() and 'code' in c.lower()), None
        )
    if state_col:
        bounds = bounds[bounds[state_col].astype(str) == '2']
    else:
        print("  WARNING: Could not find state code column  -  keeping all boundaries")

    bounds = bounds.to_crs(epsg=4326)

    # Find SA2 code column
    sa2_col = next(
        (c for c in bounds.columns if 'sa2_code' in c.lower() or ('sa2' in c.lower() and 'code' in c.lower())),
        None
    )
    sa2_name_col = next(
        (c for c in bounds.columns if 'sa2' in c.lower() and 'name' in c.lower()), None
    )
    if sa2_col is None:
        raise ValueError(f"Cannot find SA2 code column in {bounds.columns.tolist()}")

    bounds = bounds.rename(columns={sa2_col: 'sa2_code'})
    if sa2_name_col and sa2_name_col != 'sa2_name':
        bounds = bounds.rename(columns={sa2_name_col: 'sa2_name'})
    elif 'sa2_name' not in bounds.columns:
        bounds['sa2_name'] = bounds['sa2_code']

    bounds['sa2_code'] = bounds['sa2_code'].astype(str).str.zfill(9)
    print(f"  Victorian SA2 boundaries: {len(bounds):,}")

    # Compute centroids using projected CRS (EPSG:3577 GDA94 / Australian Albers) to avoid geographic CRS warning
    bounds_proj = bounds.to_crs(epsg=3577)
    bounds['centroid_lat'] = bounds_proj.geometry.centroid.to_crs(epsg=4326).y
    bounds['centroid_lon'] = bounds_proj.geometry.centroid.to_crs(epsg=4326).x
    sa2_meta = bounds[['sa2_code', 'sa2_name', 'centroid_lat', 'centroid_lon']].copy()

    # --- Build master SA2 table ---
    print("\nBuilding SA2 master table...")
    master = sa2_meta.copy()
    master = master.merge(
        pop[['sa2_code', 'pop_5_17_approx', 'pop_5_12_approx', 'total_persons']],
        on='sa2_code', how='left'
    )
    master = master.merge(
        seifa[['sa2_code', 'ieo_score', 'ieo_decile', 'irsd_score', 'irsd_decile']],
        on='sa2_code', how='left'
    )
    # Identify the facility count column (canonical uses 'facility_count_canonical'; fallback uses 'facility_count_total')
    fc_count_col = next(
        (c for c in fc.columns if 'canonical' in c.lower() or 'total' in c.lower()),
        None
    )
    if fc_count_col is None:
        raise ValueError(f"Cannot find facility count column. Available: {fc.columns.tolist()}")
    fc_rename = {fc_count_col: 'facility_count'}
    if 'facility_count_datavic' in fc.columns:
        fc_rename['facility_count_datavic'] = 'fac_datavic'
    if 'facility_count_osm' in fc.columns:
        fc_rename['facility_count_osm'] = 'fac_osm'

    merge_cols = ['sa2_code', fc_count_col] + [c for c in fc.columns if c in ('facility_count_datavic', 'facility_count_osm')]
    master = master.merge(
        fc[merge_cols].rename(columns=fc_rename),
        on='sa2_code', how='left'
    )
    master['facility_count'] = master['facility_count'].fillna(0).astype(int)

    # Apply eligibility filter
    if eligible_sa2s is not None:
        master['is_eligible'] = master['sa2_code'].isin(eligible_sa2s)
    else:
        master['is_eligible'] = True

    eligible = master[master['is_eligible']].copy()
    print(f"  Total SA2s: {len(master):,}, eligible: {len(eligible):,}")

    # --- Compute nearest facility distance (SA2 centroid to nearest canonical facility) ---
    print("\nComputing nearest facility distances (haversine)...")

    # Get canonical facilities with valid coordinates
    lat_col = next((c for c in fac.columns if c.lower() in ('latitude', 'lat')), None)
    lon_col = next((c for c in fac.columns if c.lower() in ('longitude', 'lon', 'lng')), None)
    if lat_col and lon_col:
        # Use canonical facilities where is_canonical=True if column exists
        if 'is_canonical' in fac.columns:
            fac_pts = fac[fac['is_canonical'] == True].dropna(subset=[lat_col, lon_col])
        else:
            fac_pts = fac.dropna(subset=[lat_col, lon_col])
        fac_lats = fac_pts[lat_col].values
        fac_lons = fac_pts[lon_col].values
        print(f"  Using {len(fac_pts):,} facilities for distance computation")

        nearest_dists = []
        for _, row in eligible.iterrows():
            if pd.isna(row['centroid_lat']) or pd.isna(row['centroid_lon']):
                nearest_dists.append(None)
                continue
            clat, clon = row['centroid_lat'], row['centroid_lon']
            dists = [
                haversine_km(clat, clon, flat, flon)
                for flat, flon in zip(fac_lats, fac_lons)
            ]
            nearest_dists.append(min(dists) if dists else None)
        eligible['nearest_facility_km'] = nearest_dists
        print(f"  Nearest facility stats:")
        print(f"    Min: {min(x for x in nearest_dists if x):.2f} km")
        print(f"    Mean: {sum(x for x in nearest_dists if x) / sum(1 for x in nearest_dists if x):.2f} km")
        print(f"    Max: {max(x for x in nearest_dists if x):.2f} km")
        far_sa2s = eligible[eligible['nearest_facility_km'] > 10].sort_values(
            'nearest_facility_km', ascending=False
        )
        print(f"  SA2s with nearest facility > 10 km: {len(far_sa2s)}")
    else:
        print("  WARNING: No lat/lon columns found in facilities  -  skipping distance computation")
        eligible['nearest_facility_km'] = None

    # --- Compute facility density metrics ---
    print("\nComputing facility density metrics...")
    eligible['facilities_per_1000_youth'] = np.where(
        eligible['pop_5_17_approx'] > 0,
        eligible['facility_count'] / (eligible['pop_5_17_approx'] / 1000),
        None
    )
    eligible['youth_per_facility'] = np.where(
        eligible['facility_count'] > 0,
        eligible['pop_5_17_approx'] / eligible['facility_count'],
        None
    )

    # --- Geographic classification: Metro vs Regional ---
    # Melbourne metro SA2s: SA2 code prefix 2 followed by 10-21 (Statistical Areas in greater Melbourne)
    # This is an approximation; proper classification would use GCCSA boundaries
    # Using SA2 code ranges from ABS ASGS: Greater Melbourne is GCCSA code 2GMEL
    # For now: use a population density proxy  -  SA2s with total_persons > 15000 are likely metro
    # [PROXY MEASURE]: not an official metro classification
    if 'total_persons' in eligible.columns:
        eligible['metro_proxy'] = (
            eligible['total_persons'].fillna(0) > 8000
        )
        n_metro = eligible['metro_proxy'].sum()
        n_regional = (~eligible['metro_proxy'] & eligible['is_eligible']).sum()
        print(f"\n  Metro proxy (pop > 8000): {n_metro} SA2s")
        print(f"  Regional/rural proxy: {n_regional} SA2s")
        print(f"  [PROXY MEASURE]: metro/regional classification based on population density threshold")

    # --- Summary statistics by metro/regional ---
    if 'metro_proxy' in eligible.columns:
        print("\nFacility access by metro/regional classification [PROXY MEASURE]:")
        for label, grp in [("Metro (pop > 8000)", eligible[eligible['metro_proxy']]),
                           ("Regional (pop <= 8000)", eligible[~eligible['metro_proxy']])]:
            fc_mean = grp['facility_count'].mean()
            y17_mean = grp['pop_5_17_approx'].mean() if 'pop_5_17_approx' in grp else None
            dist_mean = grp['nearest_facility_km'].mean() if 'nearest_facility_km' in grp.columns else None
            zero_fac = (grp['facility_count'] == 0).sum()
            print(f"  {label}:")
            print(f"    SA2s: {len(grp)}")
            print(f"    Avg facilities per SA2: {fc_mean:.2f}")
            if y17_mean:
                print(f"    Avg youth (5-17) per SA2: {y17_mean:.0f}")
            if dist_mean is not None:
                print(f"    Avg nearest facility: {dist_mean:.2f} km")
            print(f"    SA2s with 0 facilities: {zero_fac}")

    # --- SEIFA x facility cross-tabulation ---
    if 'ieo_decile' in eligible.columns:
        print("\nFacility access by IEO decile (1=most disadvantaged, 10=most advantaged):")
        ieo_grp = eligible.dropna(subset=['ieo_decile']).groupby('ieo_decile').agg(
            sa2_count=('sa2_code', 'count'),
            avg_facility_count=('facility_count', 'mean'),
            pct_zero_facility=('facility_count', lambda x: (x == 0).mean() * 100),
            avg_youth_pop=('pop_5_17_approx', 'mean'),
        ).round(2)
        print(ieo_grp.to_string())
        print("  [PROXY MEASURE]: IEO decile is area-level socioeconomic context, not individual SES")

    # --- SA2s without facilities ---
    zero_fac_sa2s = eligible[eligible['facility_count'] == 0].sort_values(
        'pop_5_17_approx', ascending=False
    )
    print(f"\nSA2s with 0 facilities: {len(zero_fac_sa2s)}")
    print("Top 10 by youth population (5-17 approx):")
    print(zero_fac_sa2s.nlargest(10, 'pop_5_17_approx')[
        ['sa2_code', 'sa2_name', 'pop_5_17_approx', 'nearest_facility_km', 'ieo_decile']
    ].to_string(index=False))

    # --- Write output ---
    output_cols = [
        'sa2_code', 'sa2_name', 'centroid_lat', 'centroid_lon',
        'pop_5_17_approx', 'pop_5_12_approx', 'total_persons',
        'facility_count', 'fac_datavic', 'fac_osm',
        'nearest_facility_km',
        'facilities_per_1000_youth', 'youth_per_facility',
        'ieo_score', 'ieo_decile', 'irsd_score', 'irsd_decile',
        'is_eligible',
    ]
    if 'metro_proxy' in eligible.columns:
        output_cols.append('metro_proxy')

    output_cols = [c for c in output_cols if c in eligible.columns]
    out_path = STAGING / "geographic_accessibility.parquet"
    eligible[output_cols].to_parquet(out_path, index=False)
    print(f"\nWritten: {out_path.name}  ({len(eligible):,} rows)")

    # --- Write research document ---
    _write_analysis_document(eligible, is_canonical_fc, is_canonical_fac, zero_fac_sa2s)

    print("\n=== WS3 complete ===")


def _write_analysis_document(eligible, is_canonical_fc, is_canonical_fac, zero_fac_sa2s):
    """Write GEOGRAPHIC_ACCESSIBILITY_ANALYSIS.md."""
    report_path = ROOT / "research" / "analysis" / "GEOGRAPHIC_ACCESSIBILITY_ANALYSIS.md"

    n_total = len(eligible)
    n_zero_fac = (eligible['facility_count'] == 0).sum()
    max_fac = eligible['facility_count'].max()
    mean_fac = eligible['facility_count'].mean()

    total_facilities = eligible['facility_count'].sum()
    total_youth = eligible['pop_5_17_approx'].sum() if 'pop_5_17_approx' in eligible.columns else 0

    dist_col = 'nearest_facility_km'
    dist_summary = ""
    if dist_col in eligible.columns:
        d = eligible[dist_col].dropna()
        dist_summary = f"""
- Median nearest facility distance: {d.median():.2f} km
- Mean nearest facility distance: {d.mean():.2f} km
- SA2s with nearest facility > 10 km: {(d > 10).sum()} ({(d > 10).mean():.1%} of eligible SA2s)
- SA2s with nearest facility > 20 km: {(d > 20).sum()} ({(d > 20).mean():.1%} of eligible SA2s)
"""

    top_zero = zero_fac_sa2s.nlargest(10, 'pop_5_17_approx') if len(zero_fac_sa2s) else pd.DataFrame()
    top_zero_table = top_zero[['sa2_name', 'pop_5_17_approx', 'nearest_facility_km', 'ieo_decile']].to_string(index=False) if len(top_zero) else "None"

    canonical_note = (
        "Uses **canonical facility dataset** (entity-resolved, duplicate candidates de-counted)."
        if is_canonical_fc else
        "WARNING: Uses **original Phase 2 facility counts**  -  canonical not available. Results may overcount co-located DataVic+OSM records."
    )

    content = f"""# Victorian Geographic Accessibility Analysis
## CricketAtlas  -  Phase 3 Research

**Date:** 2026-12-18
**Status:** Phase 3 output
**Data note:** {canonical_note}

---

## 1. Executive Summary

This analysis examines the geographic distribution of cricket infrastructure across {n_total:,} eligible Victorian Statistical Areas Level 2 (SA2), assessed against junior population (aged 5â€“17 approximately) and socioeconomic context.

**Key findings:**

- **{n_zero_fac} SA2s** ({n_zero_fac/n_total:.1%}) have no recorded cricket facility within their boundaries. \
[VERIFIED FACT  -  from facility spatial join to SA2 boundaries using unsimplified ABS geometry]
- {total_facilities:,} total cricket facility assignments across {n_total:,} eligible SA2s (average {mean_fac:.1f} per SA2). [VERIFIED FACT]
- The highest concentration is {max_fac} facilities in a single SA2, suggesting established cricket precincts. [VERIFIED FACT]{dist_summary}
- **Important caveat**: Facility count is a [PROXY MEASURE] for active program access. Physical infrastructure presence does not confirm active programs, available capacity, or actual participation.

---

## 2. Data Sources and Methodology

### Facility data
- **DataVic Victorian Infrastructure Asset Database**: State government asset register, filtered to sport=cricket.
- **OpenStreetMap Victoria extract**: Crowdsourced facility locations (sport=cricket and leisure=pitch).
- **Entity resolution applied**: Cross-source duplicates within 50m were resolved using spatial proximity and name similarity. Canonical facility count is used here rather than the raw combined count.

### Population data
- **ABS Estimated Resident Population 2024-25** (reference date 30 June 2025) by SA2.
- Youth population aged 5â€“17 is a [PROXY MEASURE]: approximated from 5-year ERP age bands using uniform distribution assumption within the 15â€“19 band.

### Boundaries
- **ABS ASGS 2021 SA2 boundaries** (original unsimplified geometry, reprojected to EPSG:4326).
- 524 Victorian SA2 features; {n_total} eligible after excluding non-residential SA2s.

### Socioeconomic context
- **ABS SEIFA 2021**: IEO (Index of Education and Occupation) used as socioeconomic context variable.
- [PROXY MEASURE]: IEO decile reflects area-level context  -  it cannot be used to infer individual circumstances or preferences.

---

## 3. Facility Distribution

### Summary statistics

| Metric | Value |
|---|---|
| Eligible SA2s | {n_total:,} |
| SA2s with â‰¥1 facility | {n_total - n_zero_fac:,} ({(n_total - n_zero_fac)/n_total:.1%}) |
| SA2s with 0 facilities | {n_zero_fac:,} ({n_zero_fac/n_total:.1%}) |
| Total facility assignments | {total_facilities:,} |
| Mean facilities per SA2 | {mean_fac:.2f} |
| Max facilities in one SA2 | {max_fac} |

### SA2s with 0 facilities, ranked by youth population

The following SA2s have no recorded cricket facility and the largest estimated youth populations (5â€“17 approx).
These represent **potential areas for further investigation**  -  not confirmed gaps, since proximity to adjacent SA2 facilities is not captured at the boundary level.

```
{top_zero_table}
```

[PROXY MEASURE]: Nearest facility distance is straight-line (haversine) from SA2 centroid. Actual travel distance depends on road network, which is not modelled here.

---

## 4. Nearest Facility Distance Analysis

**[PROXY MEASURE]**: Distance is calculated from SA2 geographic centroid to nearest canonical cricket facility using the haversine formula. This approximates but does not equal actual travel distance or time.
{dist_summary}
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

1. **Facility count â‰  active program**: A cricket ground in DataVic or OSM does not confirm a club is currently operating, registrations are open, or any specific capacity exists.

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
"""

    report_path.write_text(content, encoding='utf-8')
    print(f"\nWritten: {report_path}")


if __name__ == "__main__":
    main()
