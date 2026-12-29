"""
Pipeline Step 08: Opportunity Score Computation (PROVISIONAL)
=============================================================
Computes the Victorian Community Cricket Opportunity Score per SA2.

PROVISIONAL WEIGHTS: 0.40 youth density + 0.40 inverse facility ratio + 0.20 SEIFA IEO
These weights are explicitly NOT finalised. Phase 3 research will investigate:
  - Whether IEO or IRSD is the more defensible SEIFA index for cricket access
  - Whether the 40/40/20 allocation is objectively justified
  - Sensitivity analysis across alternative weight schemes
  - Appropriate normalisation method (min-max vs z-score vs percentile rank)

All opportunity score outputs carry a provisional_weights=True flag and must
display a methodology caveat in the website UI.

Outputs:
  data/processed/staging/opportunity_scores.parquet

Usage:
  python -I scripts/pipeline/08_opportunity_score.py
"""

import sys
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

import pandas as pd
import numpy as np

STAGING = ROOT / "data" / "processed" / "staging"

POPULATION_IN = STAGING / "population_sa2.parquet"
SEIFA_IN = STAGING / "seifa_sa2.parquet"
FACILITY_COUNTS_IN = STAGING / "facility_counts_sa2.parquet"
BOUNDARIES_META_IN = STAGING / "sa2_boundaries_meta.parquet"
SCORES_OUT = STAGING / "opportunity_scores.parquet"

# PROVISIONAL weights â€” explicitly not finalised
WEIGHT_YOUTH_DENSITY = 0.40
WEIGHT_INVERSE_FACILITY = 0.40
WEIGHT_IEO = 0.20

WEIGHT_VERSION = "v0.1-provisional"
WEIGHT_NOTE = (
    "Provisional weights 40/40/20 (youth density / inverse facility ratio / SEIFA IEO). "
    "Phase 3 research will validate index selection, normalisation method and weights. "
    "Do not publish as definitive opportunity rankings."
)


def min_max_norm(series: pd.Series) -> pd.Series:
    """Min-max normalise to [0, 1]. Returns 0.5 for all-equal series."""
    min_val = series.min()
    max_val = series.max()
    if max_val == min_val:
        return pd.Series(0.5, index=series.index)
    return (series - min_val) / (max_val - min_val)


def main():
    print("=== Step 08: Opportunity Score Computation (PROVISIONAL) ===\n")
    print(f"Weight scheme: {WEIGHT_VERSION}")
    print(f"  Youth density:         {WEIGHT_YOUTH_DENSITY:.2f}")
    print(f"  Inverse facility ratio:{WEIGHT_INVERSE_FACILITY:.2f}")
    print(f"  SEIFA IEO:             {WEIGHT_IEO:.2f}")
    print()

    # --- Load inputs ---
    print("Loading population data...")
    pop = pd.read_parquet(POPULATION_IN)
    pop['sa2_code'] = pop['sa2_code'].astype(str).str.zfill(9)
    print(f"  Population SA2s: {len(pop):,}")

    print("Loading SEIFA data...")
    seifa = pd.read_parquet(SEIFA_IN)
    seifa['sa2_code'] = seifa['sa2_code'].astype(str).str.zfill(9)
    print(f"  SEIFA SA2s: {len(seifa):,}")

    print("Loading facility counts...")
    fc = pd.read_parquet(FACILITY_COUNTS_IN)
    fc['sa2_code'] = fc['sa2_code'].astype(str).str.zfill(9)
    print(f"  Facility count SA2s: {len(fc):,}")

    print("Loading boundary metadata...")
    bounds = pd.read_parquet(BOUNDARIES_META_IN)
    bounds['sa2_code'] = bounds['sa2_code'].astype(str).str.zfill(9)
    print(f"  Boundary SA2s: {len(bounds):,}")

    # --- Join all SA2-level tables (left join from boundaries) ---
    print("\nJoining tables on sa2_code...")
    df = bounds.copy()

    # Population â€” keep youth and total columns
    pop_cols = ['sa2_code', 'sa2_name']
    for col in ('pop_5_17_approx', 'pop_5_12_approx', 'pop_0_17_approx', 'total_persons'):
        if col in pop.columns:
            pop_cols.append(col)
    df = df.merge(pop[pop_cols], on='sa2_code', how='left', suffixes=('', '_pop'))

    # SEIFA â€” keep all index scores and deciles
    seifa_cols = ['sa2_code']
    for col in seifa.columns:
        if col not in ('sa2_code', 'sa2_name'):
            seifa_cols.append(col)
    df = df.merge(seifa[seifa_cols], on='sa2_code', how='left')

    # Facility counts
    fc_cols = ['sa2_code', 'facility_count_total', 'facility_count_datavic', 'facility_count_osm']
    fc_cols = [c for c in fc_cols if c in fc.columns]
    df = df.merge(fc[fc_cols], on='sa2_code', how='left')
    df['facility_count_total'] = df['facility_count_total'].fillna(0).astype(int)

    print(f"  Joined table: {len(df):,} SA2 rows, {len(df.columns)} columns")

    # --- Check coverage ---
    n_missing_pop = df['pop_5_17_approx'].isna().sum() if 'pop_5_17_approx' in df.columns else len(df)
    n_missing_seifa = df['ieo_score'].isna().sum() if 'ieo_score' in df.columns else len(df)
    print(f"  SA2s missing population data: {n_missing_pop}")
    print(f"  SA2s missing SEIFA IEO: {n_missing_seifa}")

    # --- Identify primary columns ---
    if 'pop_5_17_approx' not in df.columns:
        raise ValueError("pop_5_17_approx column not found. Check population pipeline output.")
    if 'total_persons' not in df.columns:
        raise ValueError("total_persons column not found. Check population pipeline output.")
    if 'ieo_score' not in df.columns:
        raise ValueError("ieo_score column not found. Check SEIFA pipeline output.")

    # --- Compute input indicators ---
    print("\nComputing indicators...")

    # 1. Youth share (proxy for youth density â€” proportion of population aged 5-17)
    # [PROXY MEASURE]: uses approximate population band, not exact youth count
    df['youth_share'] = df['pop_5_17_approx'] / df['total_persons'].replace(0, np.nan)
    df['youth_share'] = df['youth_share'].fillna(0).clip(0, 1)

    # 2. Inverse facility ratio (SA2s with fewer facilities score higher â€” more opportunity)
    # [PROXY MEASURE]: raw facility count without normalising by population or area
    df['facility_count_safe'] = df['facility_count_total'].fillna(0)
    # Normalise facility count 0-1 (high = well-serviced), then invert
    df['facility_ratio_norm'] = min_max_norm(df['facility_count_safe'])
    df['inverse_facility_ratio'] = 1.0 - df['facility_ratio_norm']

    # 3. IEO score (higher = more advantaged = less likely to have access barriers)
    # We INVERT: low IEO (disadvantaged) â†’ high opportunity score (more in need of support)
    # [HYPOTHESIS]: IEO captures relevant access barriers â€” to be validated in Phase 3
    ieo = df['ieo_score'].fillna(df['ieo_score'].median())
    df['ieo_norm'] = min_max_norm(ieo)
    df['ieo_inverted'] = 1.0 - df['ieo_norm']  # invert: low IEO â†’ high score

    # --- Compute opportunity score ---
    df['opportunity_score_raw'] = (
        WEIGHT_YOUTH_DENSITY * min_max_norm(df['youth_share']) +
        WEIGHT_INVERSE_FACILITY * df['inverse_facility_ratio'] +
        WEIGHT_IEO * df['ieo_inverted']
    )

    # Normalise final score to 0-100
    df['opportunity_score'] = (min_max_norm(df['opportunity_score_raw']) * 100).round(2)

    # Decile rank (1=lowest opportunity, 10=highest opportunity)
    df['opportunity_decile'] = pd.qcut(
        df['opportunity_score'], q=10, labels=range(1, 11), duplicates='drop'
    ).astype('Int64')

    # --- Provisional flags ---
    df['provisional_weights'] = True
    df['weight_version'] = WEIGHT_VERSION
    df['weight_note'] = WEIGHT_NOTE
    df['weight_youth_density'] = WEIGHT_YOUTH_DENSITY
    df['weight_inverse_facility'] = WEIGHT_INVERSE_FACILITY
    df['weight_ieo'] = WEIGHT_IEO

    # --- Summary statistics ---
    print(f"\nOpportunity score summary:")
    print(f"  Min:  {df['opportunity_score'].min():.2f}")
    print(f"  Mean: {df['opportunity_score'].mean():.2f}")
    print(f"  Max:  {df['opportunity_score'].max():.2f}")
    print(f"\nDecile distribution:")
    print(df['opportunity_decile'].value_counts().sort_index())

    top10 = df.nlargest(10, 'opportunity_score')[
        ['sa2_code', 'sa2_name', 'opportunity_score', 'opportunity_decile',
         'pop_5_17_approx', 'facility_count_total']
    ].to_string(index=False)
    print(f"\nTop 10 highest opportunity SA2s:\n{top10}")

    # --- Write output ---
    output_cols = [
        'sa2_code', 'sa2_name',
        'pop_5_17_approx', 'pop_5_12_approx', 'total_persons',
        'facility_count_total', 'facility_count_datavic', 'facility_count_osm',
        'irsd_score', 'irsd_decile', 'ieo_score', 'ieo_decile',
        'irsad_score', 'irsad_decile', 'ier_score', 'ier_decile',
        'youth_share', 'inverse_facility_ratio', 'ieo_inverted',
        'opportunity_score', 'opportunity_decile',
        'provisional_weights', 'weight_version', 'weight_note',
        'weight_youth_density', 'weight_inverse_facility', 'weight_ieo',
    ]
    # Only include columns that exist in df
    output_cols = [c for c in output_cols if c in df.columns]

    df[output_cols].to_parquet(SCORES_OUT, index=False)
    print(f"\nWritten: {SCORES_OUT.name}  ({len(df):,} SA2 rows, {len(output_cols)} columns)")
    print("\n=== Step 08 complete ===")
    print(f"\nIMPORTANT: Opportunity scores are PROVISIONAL. Weights not validated.")
    print(f"Phase 3 must review SEIFA index selection and weight justification.")


if __name__ == "__main__":
    main()
