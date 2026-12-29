"""
Phase 3 â†’ Frontend Export Bridge
==================================
Generates enriched JSON exports from Phase 3 analytical parquets,
extending the pipeline exports with normalised indicators, canonical
facility data, nearest-facility distances, and stability metrics.

Outputs:
  data/processed/exports/vic_opportunity_atlas_v2.json
  data/processed/exports/vic_facilities_canonical.json

Usage: python -I scripts/export_phase3_data.py
"""

import sys
import pathlib
import json
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import pandas as pd
import numpy as np

STAGING = ROOT / "data" / "processed" / "staging"
EXPORTS = ROOT / "data" / "processed" / "exports"


def load_phase3_data():
    """Load all Phase 3 analytical parquets."""
    print("Loading Phase 3 parquet files...")

    # Phase 3 opportunity index (516 eligible SA2s, normalised indicators)
    opp_path = STAGING / "opportunity_index_validated.parquet"
    if not opp_path.exists():
        print(f"  ERROR: {opp_path} not found. Run scripts/analysis/opportunity_index_validation.py first.")
        sys.exit(1)
    opp = pd.read_parquet(opp_path)
    print(f"  opportunity_index_validated.parquet: {len(opp)} rows")
    print(f"  Columns: {list(opp.columns)}")

    # Geographic accessibility (nearest facility distances)
    acc_path = STAGING / "geographic_accessibility.parquet"
    if acc_path.exists():
        acc = pd.read_parquet(acc_path)
        print(f"  geographic_accessibility.parquet: {len(acc)} rows")
    else:
        acc = None
        print("  WARNING: geographic_accessibility.parquet not found  -  nearest_facility_km will be null")

    # Canonical facilities
    can_path = STAGING / "facilities_canonical.parquet"
    if not can_path.exists():
        can_path = STAGING / "facilities.parquet"
        print(f"  WARNING: facilities_canonical.parquet not found, using facilities.parquet")
    fac = pd.read_parquet(can_path)
    print(f"  facilities: {len(fac)} rows")

    # SA2 eligibility
    elig_path = STAGING / "sa2_eligibility.parquet"
    if elig_path.exists():
        elig = pd.read_parquet(elig_path)
        print(f"  sa2_eligibility.parquet: {len(elig)} rows")
    else:
        elig = None

    # Canonical facility counts per SA2
    counts_path = STAGING / "facility_counts_sa2_canonical.parquet"
    if counts_path.exists():
        counts = pd.read_parquet(counts_path)
        print(f"  facility_counts_sa2_canonical.parquet: {len(counts)} rows")
        # find the facility count column
        count_col = next((c for c in counts.columns if 'canonical' in c.lower()), None)
        if count_col is None:
            count_col = next((c for c in counts.columns if 'count' in c.lower()), None)
        print(f"  Using count column: {count_col}")
    else:
        counts = None
        count_col = None
        print("  WARNING: facility_counts_sa2_canonical.parquet not found")

    return opp, acc, fac, elig, counts, count_col


def min_max_norm(series):
    """Min-max normalise a pandas Series (ignoring NaN)."""
    mn, mx = series.min(), series.max()
    if mx == mn:
        return pd.Series(np.zeros(len(series)), index=series.index)
    return (series - mn) / (mx - mn)


def build_atlas_export(opp, acc, counts, count_col):
    """Build enriched atlas export with all Phase 3 metrics."""
    print("\nBuilding enriched atlas export...")

    # opportunity_index_validated.parquet already contains centroid_lat, centroid_lon,
    # nearest_facility_km  -  do NOT merge from acc (would cause column duplication)
    df = opp.copy()
    print(f"  Base columns available: centroid_lat={('centroid_lat' in df.columns)}, "
          f"nearest_facility_km={('nearest_facility_km' in df.columns)}")

    # Merge canonical facility counts (from Phase 3 geo_data_quality outputs)
    if counts is not None and count_col is not None:
        df = df.merge(counts[['sa2_code', count_col]], on='sa2_code', how='left')
        df = df.rename(columns={count_col: 'facility_count_canonical'})
        print(f"  Merged canonical counts. nulls: {df['facility_count_canonical'].isna().sum()}")
    elif 'facility_count_canonical' not in df.columns:
        # Fall back to facility_count column in opp
        fc_col = next((c for c in df.columns if c == 'facility_count'), None)
        if fc_col:
            df['facility_count_canonical'] = df[fc_col]
            print(f"  Using fallback facility_count column")
        else:
            df['facility_count_canonical'] = 0
            print("  WARNING: No facility count column found, defaulting to 0")

    # Compute normalised indicators for browser-side weight recalculation
    # Only compute for eligible SA2s; normalise across all eligible SA2s
    eligible_mask = df['is_eligible'] == True if 'is_eligible' in df.columns else pd.Series([True] * len(df), index=df.index)

    # Youth share norm (high youth share = high score)
    youth_col = 'youth_share' if 'youth_share' in df.columns else None
    if youth_col is None and 'pop_5_17_approx' in df.columns and 'total_persons' in df.columns:
        df['youth_share'] = df['pop_5_17_approx'] / df['total_persons'].replace(0, np.nan)
        youth_col = 'youth_share'
    if youth_col:
        df['youth_share_norm'] = min_max_norm(df.loc[eligible_mask, youth_col].fillna(0))

    # Inverse facility norm (low facility count = high score)
    if 'facility_count_canonical' in df.columns:
        # Avoid division by zero; invert so more facilities = lower score
        df['inv_facility_norm'] = 1.0 - min_max_norm(df.loc[eligible_mask, 'facility_count_canonical'].fillna(0))

    # Inverse IEO norm (low IEO = high score)
    if 'ieo_score' in df.columns:
        df['inv_ieo_norm'] = 1.0 - min_max_norm(df.loc[eligible_mask, 'ieo_score'].fillna(df['ieo_score'].median()))

    # Inverse IRSD norm (low IRSD = high score, recommended)
    if 'irsd_score' in df.columns:
        df['inv_irsd_norm'] = 1.0 - min_max_norm(df.loc[eligible_mask, 'irsd_score'].fillna(df['irsd_score'].median()))

    norms_present = [c for c in ['youth_share_norm', 'inv_facility_norm', 'inv_ieo_norm', 'inv_irsd_norm'] if c in df.columns]
    print(f"  Normalised indicators computed: {norms_present}")

    # Stability and priority cols
    stability_col = 'high_priority_count' if 'high_priority_count' in df.columns else None
    # multi-indicator priority: SA2s ranking high on all 3 indicators (pareto_indicator_count == 3)
    if 'pareto_indicator_count' in df.columns:
        df['multi_indicator_priority'] = df['pareto_indicator_count'] == 3
        priority_col = 'multi_indicator_priority'
    elif 'consistently_high' in df.columns:
        priority_col = 'consistently_high'
    else:
        priority_col = None
    print(f"  Stability col: {stability_col}, Priority col: {priority_col}")

    # Baseline score column
    score_col = 'score_baseline_40_40_20' if 'score_baseline_40_40_20' in df.columns else None
    if score_col is None:
        score_col = next((c for c in df.columns if 'score' in c.lower() and 'baseline' in c.lower()), None)
    if score_col is None:
        score_col = next((c for c in df.columns if c.startswith('score_')), None)
    print(f"  Score column: {score_col}")

    # Build records
    records = []
    for _, row in df.iterrows():
        def safe_float(v):
            if v is None or (isinstance(v, float) and np.isnan(v)):
                return None
            return round(float(v), 4)

        def safe_int(v):
            if v is None or (isinstance(v, float) and np.isnan(v)):
                return None
            return int(v)

        record = {
            'sa2_code': str(row['sa2_code']),
            'sa2_name': str(row['sa2_name']),
            'centroid_lat': safe_float(row.get('centroid_lat')),
            'centroid_lon': safe_float(row.get('centroid_lon')),
            'pop_5_17_approx': safe_float(row.get('pop_5_17_approx')),
            'total_persons': safe_float(row.get('total_persons')),
            'facility_count_canonical': safe_int(row.get('facility_count_canonical')),
            'nearest_facility_km': safe_float(row.get('nearest_facility_km')),
            'ieo_score': safe_float(row.get('ieo_score')),
            'ieo_decile': safe_int(row.get('ieo_decile')),
            'irsd_score': safe_float(row.get('irsd_score')),
            'irsd_decile': safe_int(row.get('irsd_decile')),
            'youth_share': safe_float(row.get('youth_share')),
            # Normalised indicators for browser-side weight recalculation
            'youth_share_norm': safe_float(row.get('youth_share_norm')),
            'inv_facility_norm': safe_float(row.get('inv_facility_norm')),
            'inv_ieo_norm': safe_float(row.get('inv_ieo_norm')),
            'inv_irsd_norm': safe_float(row.get('inv_irsd_norm')),
            # Pre-computed score (baseline 40/40/20)
            'score_baseline': safe_float(row.get(score_col)) if score_col else None,
            'opportunity_decile': safe_int(row.get('opportunity_decile')),
            # Stability metrics
            'high_priority_count': safe_int(row.get(stability_col)) if stability_col else None,
            'multi_indicator_priority': bool(row.get(priority_col)) if priority_col and not (isinstance(row.get(priority_col), float) and np.isnan(row.get(priority_col))) else False,
            'is_eligible': True,
            'provisional': True,
        }
        records.append(record)

    print(f"  Built {len(records)} SA2 records")

    # Validate normalised indicators are present for weight recalculation
    sample = records[0]
    missing_norms = [k for k in ['youth_share_norm', 'inv_facility_norm', 'inv_ieo_norm'] if sample[k] is None]
    if missing_norms:
        print(f"  WARNING: Normalised indicators missing: {missing_norms}")
        print("  Browser-side weight recalculation will NOT be functional without these.")
    else:
        print("  All normalised indicators present  -  browser-side weight recalculation ready.")

    # Sort by score descending
    records.sort(key=lambda r: r['score_baseline'] or 0, reverse=True)

    return {
        '_meta': {
            'description': 'Victorian SA2 community cricket opportunity scores  -  Phase 3 validated',
            'generated_at': datetime.now(timezone.utc).isoformat(),
            'total_sa2s': len(records),
            'phase': 'Phase 3 validated (Phase 5 website)',
            'provisional_warning': 'PROVISIONAL: Opportunity scores use 40/40/20 weights (youth density / inverse facility ratio / SEIFA IRSD). These are research proxies, not predictions of participation growth.',
            'weight_recalculation_note': 'Browser-side weight recalculation uses pre-computed normalised indicators (youth_share_norm, inv_facility_norm, inv_irsd_norm). Score = w1*youth_share_norm + w2*inv_facility_norm + w3*inv_irsd_norm, then rescaled 0-100.',
            'stability_note': 'high_priority_count = number of 8 predefined weight configurations where this SA2 appears in top 2 deciles. NOT recalculated for user-adjusted weights.',
            'proxy_measures': [
                'pop_5_17_approx: 5-year ERP age bands approximated  -  not exact youth count',
                'facility_count_canonical: physical infrastructure count, not active programme delivery',
                'nearest_facility_km: straight-line haversine from SA2 centroid  -  not road-network distance',
                'inv_irsd_norm: assumes low IRSD -> higher participation barriers (hypothesis only)',
            ],
        },
        'sa2_scores': records,
    }


def build_facilities_export(fac):
    """Build canonical facilities export with only is_canonical=True records."""
    print("\nBuilding canonical facilities export...")

    if 'is_canonical' in fac.columns:
        canonical = fac[fac['is_canonical'] == True].copy()
        print(f"  Canonical facilities: {len(canonical)} (from {len(fac)} total)")
    else:
        # Fall back to all facilities with valid coordinates
        canonical = fac[fac['latitude'].notna() & fac['longitude'].notna()].copy()
        print(f"  WARNING: is_canonical column not found. Using all {len(canonical)} facilities with valid coordinates.")

    records = []
    for _, row in canonical.iterrows():
        record = {
            'facility_id': str(row.get('facility_id', '')),
            'source': str(row.get('source', '')),
            'name': str(row.get('facility_name', row.get('name', ''))),
            'latitude': float(row['latitude']),
            'longitude': float(row['longitude']),
            'sa2_code': str(row['sa2_code']) if pd.notna(row.get('sa2_code')) else None,
            'lga_name': str(row.get('lga_name', '')) if pd.notna(row.get('lga_name')) else None,
        }
        records.append(record)

    print(f"  Built {len(records)} facility records")

    return {
        '_meta': {
            'description': 'Canonical Victorian cricket facility locations (DataVic + OSM, entity-resolved)',
            'generated_at': datetime.now(timezone.utc).isoformat(),
            'total_facilities': len(records),
            'data_quality_note': 'Physical infrastructure only. Does not confirm active programs, age groups, or capacity.',
            'sources': 'DataVic infrastructure dataset + OpenStreetMap (entity-resolved: 131 OSM records superseded)',
        },
        'facilities': records,
    }


def main():
    print("=== Phase 3 -> Frontend Export Bridge ===\n")

    opp, acc, fac, elig, counts, count_col = load_phase3_data()

    # Build atlas export
    atlas_data = build_atlas_export(opp, acc, counts, count_col)
    atlas_path = EXPORTS / "vic_opportunity_atlas_v2.json"
    with open(atlas_path, 'w', encoding='utf-8') as f:
        json.dump(atlas_data, f, ensure_ascii=False, separators=(',', ':'))
    size_kb = atlas_path.stat().st_size / 1024
    print(f"\n  Written: vic_opportunity_atlas_v2.json ({size_kb:.0f} KB, {len(atlas_data['sa2_scores'])} SA2s)")

    # Build canonical facilities export
    fac_data = build_facilities_export(fac)
    fac_path = EXPORTS / "vic_facilities_canonical.json"
    with open(fac_path, 'w', encoding='utf-8') as f:
        json.dump(fac_data, f, ensure_ascii=False, separators=(',', ':'))
    size_kb = fac_path.stat().st_size / 1024
    print(f"  Written: vic_facilities_canonical.json ({size_kb:.0f} KB, {len(fac_data['facilities'])} facilities)")

    # Validate key fields
    print("\n=== Validation ===")
    s = atlas_data['sa2_scores'][0]
    print(f"Top SA2: {s['sa2_name']} (score={s['score_baseline']}, youth={s['pop_5_17_approx']}, fac={s['facility_count_canonical']})")
    print(f"Normalised indicators: youth={s['youth_share_norm']}, fac={s['inv_facility_norm']}, irsd={s['inv_irsd_norm']}")
    print(f"Stability: high_priority_count={s['high_priority_count']}, multi_indicator_priority={s['multi_indicator_priority']}")
    if s['centroid_lat']:
        print(f"Centroid: ({s['centroid_lat']}, {s['centroid_lon']})")
    else:
        print("WARNING: centroid_lat/lon missing  -  map centering will not work")

    print("\n=== Done ===")


if __name__ == '__main__':
    main()
