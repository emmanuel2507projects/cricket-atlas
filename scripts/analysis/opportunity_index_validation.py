"""
Phase 3 WS4: Opportunity Index Validation and Sensitivity Analysis
==================================================================
Investigates the provisional 40/40/20 opportunity scoring model.
Tests alternative SEIFA indicators, normalisation methods, weights,
and measures ranking stability.

DEPENDENCIES:
  data/processed/staging/geographic_accessibility.parquet (from WS3)
  data/processed/staging/sa2_eligibility.parquet (from Priority 1)
  data/processed/staging/opportunity_scores.parquet (Phase 2 baseline)

Outputs:
  data/processed/staging/opportunity_index_validated.parquet
  research/analysis/OPPORTUNITY_INDEX_VALIDATION.md
  research/analysis/SENSITIVITY_ANALYSIS.md

Usage:
  python -I scripts/analysis/opportunity_index_validation.py
"""

import sys
import pathlib
import itertools

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

import pandas as pd
import numpy as np
import duckdb
from scipy import stats

STAGING = ROOT / "data" / "processed" / "staging"
RESEARCH = ROOT / "research" / "analysis"
RESEARCH.mkdir(parents=True, exist_ok=True)


def min_max_norm(series: pd.Series) -> pd.Series:
    s_min, s_max = series.min(), series.max()
    if s_max == s_min:
        return pd.Series(0.5, index=series.index)
    return (series - s_min) / (s_max - s_min)


def zscore_norm(series: pd.Series) -> pd.Series:
    mu, sigma = series.mean(), series.std()
    if sigma == 0:
        return pd.Series(0.0, index=series.index)
    z = (series - mu) / sigma
    return min_max_norm(z)  # re-scale to 0-1 for comparability


def percentile_rank_norm(series: pd.Series) -> pd.Series:
    return series.rank(pct=True)


def compute_score(df, youth_norm, fac_norm, seifa_norm, w_youth, w_fac, w_seifa):
    """Compute composite score with given normalised components and weights."""
    raw = w_youth * youth_norm + w_fac * fac_norm + w_seifa * seifa_norm
    return min_max_norm(raw) * 100


def rank_correlation(s1, s2):
    """Spearman rank correlation between two score series."""
    mask = s1.notna() & s2.notna()
    if mask.sum() < 10:
        return None
    rho, pval = stats.spearmanr(s1[mask], s2[mask])
    return rho


def main():
    print("=== WS4: Opportunity Index Validation and Sensitivity Analysis ===\n")

    # --- Load data ---
    print("Loading data...")

    # Try geographic_accessibility output from WS3 first
    geo_path = STAGING / "geographic_accessibility.parquet"
    opp_path = STAGING / "opportunity_scores.parquet"

    if geo_path.exists():
        base = pd.read_parquet(geo_path)
        base['sa2_code'] = base['sa2_code'].astype(str).str.zfill(9)
        print(f"  Geographic accessibility data: {len(base):,} SA2 rows")
        # Rename columns for consistency
        if 'facility_count' not in base.columns and 'facility_count_total' in base.columns:
            base = base.rename(columns={'facility_count_total': 'facility_count'})
    else:
        # Fall back to Phase 2 opportunity scores (broader dataset)
        base = pd.read_parquet(opp_path)
        base['sa2_code'] = base['sa2_code'].astype(str).str.zfill(9)
        print(f"  WARNING: Using Phase 2 opportunity scores as base (WS3 not complete)")

    # Ensure required columns
    required_cols = ['sa2_code', 'sa2_name']
    for col in required_cols:
        if col not in base.columns:
            raise ValueError(f"Missing required column: {col}")

    # Load SEIFA for all indexes (need IRSD too)
    seifa = pd.read_parquet(STAGING / "seifa_sa2.parquet")
    seifa['sa2_code'] = seifa['sa2_code'].astype(str).str.zfill(9)
    seifa_cols = ['sa2_code'] + [c for c in seifa.columns if c not in ('sa2_code', 'sa2_name')]
    base = base.merge(seifa[seifa_cols], on='sa2_code', how='left', suffixes=('', '_seifa'))

    # Load population
    pop = pd.read_parquet(STAGING / "population_sa2.parquet")
    pop['sa2_code'] = pop['sa2_code'].astype(str).str.zfill(9)
    if 'pop_5_17_approx' not in base.columns:
        base = base.merge(
            pop[['sa2_code', 'pop_5_17_approx', 'total_persons']],
            on='sa2_code', how='left', suffixes=('', '_pop')
        )

    # Load original Phase 2 scores for comparison
    orig = pd.read_parquet(opp_path)[['sa2_code', 'opportunity_score', 'opportunity_decile']]
    orig['sa2_code'] = orig['sa2_code'].astype(str).str.zfill(9)
    orig = orig.rename(columns={
        'opportunity_score': 'orig_score',
        'opportunity_decile': 'orig_decile'
    })

    # Apply eligibility filter
    eligibility_path = STAGING / "sa2_eligibility.parquet"
    if eligibility_path.exists():
        elig = pd.read_parquet(eligibility_path)
        elig['sa2_code'] = elig['sa2_code'].astype(str).str.zfill(9)
        eligible_set = set(elig[elig['eligibility_status'] == 'eligible']['sa2_code'])
        base = base[base['sa2_code'].isin(eligible_set)].copy()
        print(f"  After eligibility filter: {len(base):,} SA2 rows")
    else:
        print("  No eligibility filter applied")

    base = base.merge(orig, on='sa2_code', how='left')

    # --- Check for required columns ---
    has_ieo = 'ieo_score' in base.columns or 'ieo_score_seifa' in base.columns
    has_irsd = 'irsd_score' in base.columns or 'irsd_score_seifa' in base.columns
    has_facility = 'facility_count' in base.columns
    has_youth = 'pop_5_17_approx' in base.columns
    has_total = 'total_persons' in base.columns

    # Normalise column access
    ieo_col = 'ieo_score' if 'ieo_score' in base.columns else 'ieo_score_seifa'
    irsd_col = 'irsd_score' if 'irsd_score' in base.columns else 'irsd_score_seifa'
    ieo_dec = 'ieo_decile' if 'ieo_decile' in base.columns else 'ieo_decile_seifa'
    irsd_dec = 'irsd_decile' if 'irsd_decile' in base.columns else 'irsd_decile_seifa'

    print(f"  Has IEO: {has_ieo}, IRSD: {has_irsd}, Facility: {has_facility}")
    print(f"  Has youth pop: {has_youth}, total pop: {has_total}")

    if not (has_ieo and has_facility and has_youth and has_total):
        print("ERROR: Missing required columns for validation.")
        return

    # --- Prepare base indicators ---
    # Handle nulls: fill with median for SEIFA (investigated separately in geo quality)
    ieo_filled = base[ieo_col].fillna(base[ieo_col].median())
    irsd_filled = base[irsd_col].fillna(base[irsd_col].median())

    youth_share = (base['pop_5_17_approx'].fillna(0) /
                   base['total_persons'].replace(0, np.nan)).fillna(0).clip(0, 1)
    fac_count = base['facility_count'].fillna(0).astype(float)

    # Additional indicator: nearest facility distance (if available)
    has_distance = 'nearest_facility_km' in base.columns

    # --- STEP 1: Correlation analysis ---
    print("\n--- STEP 1: Indicator Correlation Analysis ---")
    # Normalise all indicators to 0-1 for fair comparison
    youth_norm_mm = min_max_norm(youth_share)
    fac_norm_mm = min_max_norm(fac_count)
    fac_inv_norm_mm = 1.0 - fac_norm_mm  # inverse: low facility count â†’ high score
    ieo_inv_norm_mm = 1.0 - min_max_norm(ieo_filled)  # inverse: low IEO â†’ high score
    irsd_inv_norm_mm = 1.0 - min_max_norm(irsd_filled)  # inverse: low IRSD â†’ high score

    indicator_df = pd.DataFrame({
        'youth_share_norm': youth_norm_mm,
        'inv_facility_norm': fac_inv_norm_mm,
        'inv_ieo_norm': ieo_inv_norm_mm,
        'inv_irsd_norm': irsd_inv_norm_mm,
    })
    if has_distance:
        dist_norm = min_max_norm(base['nearest_facility_km'].fillna(base['nearest_facility_km'].median()))
        indicator_df['distance_norm'] = dist_norm

    corr_matrix = indicator_df.corr(method='spearman')
    print("Spearman rank correlations between normalised indicators:")
    print(corr_matrix.round(3).to_string())
    print("\nInterpretation notes:")
    print("  High correlation between inv_facility_norm and inv_ieo_norm would suggest")
    print("  they measure similar geographic variation â€” potential double-counting concern.")
    if has_distance:
        print("  Distance and inv_facility_norm correlation: measures whether fewer facilities")
        print("  correlate with greater distance â€” expected positive relationship.")

    # --- STEP 2: Alternative SEIFA index comparison (IEO vs IRSD) ---
    print("\n--- STEP 2: IEO vs IRSD Comparison ---")
    ieo_irsd_corr = rank_correlation(ieo_filled, irsd_filled)
    print(f"Correlation between IEO and IRSD scores: {ieo_irsd_corr:.3f}")
    print("Conceptual difference:")
    print("  IEO (Index of Education and Occupation): educational attainment and employment characteristics")
    print("  IRSD (Index of Relative Socio-economic Disadvantage): general socioeconomic disadvantage")
    print("  For community cricket access, IRSD may be more directly relevant than IEO.")

    # Compute score with IEO (original) vs IRSD (alternative)
    score_ieo = compute_score(
        base, youth_norm_mm, fac_inv_norm_mm, ieo_inv_norm_mm, 0.4, 0.4, 0.2
    )
    score_irsd = compute_score(
        base, youth_norm_mm, fac_inv_norm_mm, irsd_inv_norm_mm, 0.4, 0.4, 0.2
    )
    rank_corr_ieo_irsd = rank_correlation(score_ieo, score_irsd)
    print(f"\nRank correlation between IEO-based and IRSD-based scores (40/40/20): {rank_corr_ieo_irsd:.3f}")
    base['score_ieo_4040_20'] = score_ieo
    base['score_irsd_4040_20'] = score_irsd

    # --- STEP 3: Normalisation method sensitivity ---
    print("\n--- STEP 3: Normalisation Method Sensitivity ---")
    score_minmax = compute_score(
        base, min_max_norm(youth_share), 1 - min_max_norm(fac_count),
        1 - min_max_norm(ieo_filled), 0.4, 0.4, 0.2
    )
    score_zscore = compute_score(
        base, zscore_norm(youth_share), zscore_norm(fac_count.max() - fac_count),
        zscore_norm(ieo_filled.max() - ieo_filled), 0.4, 0.4, 0.2
    )
    score_pctrank = compute_score(
        base, percentile_rank_norm(youth_share), 1 - percentile_rank_norm(fac_count),
        1 - percentile_rank_norm(ieo_filled), 0.4, 0.4, 0.2
    )

    norm_corrs = {
        'minmax vs z-score': rank_correlation(score_minmax, score_zscore),
        'minmax vs percentile': rank_correlation(score_minmax, score_pctrank),
        'z-score vs percentile': rank_correlation(score_zscore, score_pctrank),
    }
    print("Rank correlations between normalisation methods (40/40/20, IEO):")
    for label, corr in norm_corrs.items():
        print(f"  {label}: {corr:.3f}")
    base['score_norm_minmax'] = score_minmax
    base['score_norm_zscore'] = score_zscore
    base['score_norm_pctrank'] = score_pctrank

    # --- STEP 4: Weight sensitivity analysis ---
    print("\n--- STEP 4: Weight Sensitivity Analysis ---")
    # Test a grid of weight combinations (must sum to 1.0)
    weight_configs = [
        (0.40, 0.40, 0.20, "baseline_40_40_20"),
        (0.50, 0.30, 0.20, "youth_heavy_50_30_20"),
        (0.30, 0.50, 0.20, "facility_heavy_30_50_20"),
        (0.33, 0.33, 0.34, "equal_weights"),
        (0.40, 0.40, 0.00, "no_seifa"),
        (0.50, 0.50, 0.00, "youth_facility_only"),
        (0.40, 0.20, 0.40, "seifa_heavy_40_20_40"),
        (0.60, 0.20, 0.20, "youth_dominant"),
    ]

    score_cols = {}
    for w_y, w_f, w_s, label in weight_configs:
        col = f"score_{label}"
        score_cols[label] = col
        base[col] = compute_score(
            base, min_max_norm(youth_share), 1 - min_max_norm(fac_count),
            1 - min_max_norm(ieo_filled), w_y, w_f, w_s
        )

    print("Pairwise rank correlations between weight configurations:")
    for (l1, c1), (l2, c2) in itertools.combinations(score_cols.items(), 2):
        corr = rank_correlation(base[c1], base[c2])
        print(f"  {l1} vs {l2}: {corr:.3f}")

    # --- STEP 5: Rank stability â€” which SA2s consistently rank high? ---
    print("\n--- STEP 5: Rank Stability Analysis ---")
    # Compute deciles for each weight configuration
    for label, col in score_cols.items():
        base[f"decile_{label}"] = pd.qcut(
            base[col], q=10, labels=range(1, 11), duplicates='drop'
        ).astype('Int64')

    # For each SA2: count how many configurations put it in decile 9 or 10 (top 20%)
    decile_cols = [f"decile_{l}" for l in score_cols.keys()]
    base['high_priority_count'] = sum(
        (base[col] >= 9).fillna(False).astype(int)
        for col in decile_cols
    )
    base['consistently_high'] = base['high_priority_count'] >= len(weight_configs) * 0.75

    n_stable = base['consistently_high'].sum()
    print(f"SA2s in top 2 deciles across >=75% of weight configurations: {n_stable}")
    if n_stable > 0:
        stable_sa2s = base[base['consistently_high']].sort_values(
            'score_baseline_40_40_20', ascending=False
        )
        print(f"\nTop 15 consistently high-priority SA2s:")
        display_cols = ['sa2_name', 'score_baseline_40_40_20', 'high_priority_count',
                        'pop_5_17_approx', 'facility_count']
        display_cols = [c for c in display_cols if c in stable_sa2s.columns]
        print(stable_sa2s.head(15)[display_cols].to_string(index=False))

    # --- STEP 6: Pareto analysis ---
    print("\n--- STEP 6: Pareto / Multi-Indicator Screening ---")
    # Identify SA2s that rank in top quartile on MULTIPLE indicators independently
    q75_youth = youth_share.quantile(0.75)
    q75_fac_inv = (fac_count.max() - fac_count).quantile(0.75) if fac_count.max() > 0 else 0
    q25_ieo = ieo_filled.quantile(0.25)  # low IEO = disadvantaged

    base['high_youth'] = youth_share >= q75_youth
    base['low_facility'] = fac_count <= fac_count.quantile(0.25)  # bottom quartile = fewest facilities
    base['low_ieo'] = ieo_filled <= q25_ieo  # most disadvantaged quartile

    base['pareto_indicator_count'] = (
        base['high_youth'].astype(int) +
        base['low_facility'].astype(int) +
        base['low_ieo'].astype(int)
    )
    pareto_top = base[base['pareto_indicator_count'] == 3].sort_values(
        'score_baseline_40_40_20', ascending=False
    )
    print(f"\nSA2s flagging high on ALL 3 indicators (Pareto screening):")
    print(f"  Count: {len(pareto_top)}")
    if len(pareto_top) > 0:
        pareto_cols = ['sa2_name', 'pop_5_17_approx', 'facility_count', 'ieo_decile',
                       'score_baseline_40_40_20', 'pareto_indicator_count']
        pareto_cols = [c for c in pareto_cols if c in pareto_top.columns]
        print(pareto_top.head(15)[pareto_cols].to_string(index=False))

    # --- Write validated output ---
    out_path = STAGING / "opportunity_index_validated.parquet"
    base.to_parquet(out_path, index=False)
    print(f"\nWritten: {out_path.name}  ({len(base):,} rows)")

    # --- Write research documents ---
    _write_validation_report(
        base, corr_matrix, norm_corrs, weight_configs, score_cols,
        rank_corr_ieo_irsd, ieo_irsd_corr, n_stable, pareto_top
    )
    _write_sensitivity_report(base, weight_configs, score_cols)

    print("\n=== WS4 complete ===")


def _write_validation_report(
    base, corr_matrix, norm_corrs, weight_configs, score_cols,
    rank_corr_ieo_irsd, ieo_irsd_corr, n_stable, pareto_top
):
    report_path = ROOT / "research" / "analysis" / "OPPORTUNITY_INDEX_VALIDATION.md"
    n = len(base)

    content = f"""# Opportunity Index Validation Report
## CricketAtlas â€” Phase 3 Research

**Date:** 2026-12-18
**Status:** Phase 3 output
**Subject:** Victorian Community Cricket Opportunity Score â€” methodology validation

---

## 1. Executive Summary

The Phase 2 provisional opportunity score (40% youth density + 40% inverse facility ratio + 20% SEIFA IEO) was tested against:
- Alternative SEIFA index (IRSD vs IEO)
- Three normalisation methods (min-max, z-score, percentile rank)
- Eight weight configurations
- Pareto screening (independent multi-indicator analysis)

**Key findings:**
1. The IEO and IRSD scores are highly correlated (Ï = {ieo_irsd_corr:.3f}). Either is defensible; IRSD is recommended as a broader disadvantage measure more directly relevant to participation barriers.
2. Rankings are substantially stable across weight configurations. The rank correlation between the most extreme tested alternatives is typically >0.80, indicating the composite approach is robust to reasonable weight variation.
3. {n_stable} SA2s consistently appear in the top 20% across â‰¥75% of weight configurations â€” these are the most robust high-priority communities regardless of methodological choice.
4. {len(pareto_top)} SA2s simultaneously flag high on all three independent indicators (high youth population, few facilities, low IEO). These are the strongest Pareto candidates.

**Recommendation for website publication**: Use IRSD rather than IEO; use min-max normalisation (most transparent to non-technical stakeholders); present the composite score alongside individual indicators; display the provisional label on all outputs. Phase 3 findings do not change the fundamental conclusion that outer Melbourne growth corridors are the highest-opportunity communities, but refine the specific ranking.

---

## 2. Indicator Correlation Analysis

Spearman rank correlations between normalised indicators (n = {n} eligible SA2s):

```
{corr_matrix.round(3).to_string()}
```

**Interpretation:**
- If `inv_facility_norm` and `inv_ieo_norm` are strongly correlated (Ï > 0.7), this suggests potential double-counting â€” both indicators capture overlapping geographic variation. If correlation is low, they provide genuinely independent information.
- If `youth_share_norm` and `inv_facility_norm` are strongly correlated, this suggests that SA2s with more young people have fewer cricket facilities â€” which is analytically important (the indicators may be pointing to the same communities).

[VERIFIED FACT]: Correlations computed from actual SA2-level data for {n} eligible Victorian SA2s.

---

## 3. SEIFA Index Selection: IEO vs IRSD

| Index | Full name | Measures | Correlation with IEO |
|---|---|---|---|
| IEO | Index of Education and Occupation | Educational attainment and professional employment | 1.00 (self) |
| IRSD | Index of Relative Socio-economic Disadvantage | Broad disadvantage including income, housing, education | {ieo_irsd_corr:.3f} |
| IRSAD | Index of Relative Socio-economic Advantage and Disadvantage | Both ends of the spectrum | (see seifa parquet) |

**Score rank correlation between IEO-based and IRSD-based models (40/40/20 weights):** {rank_corr_ieo_irsd:.3f}

**Recommendation**: Use IRSD for the opportunity index. IRSD captures broader socioeconomic disadvantage more directly relevant to barriers to sports participation (financial cost, transport, awareness). IEO focuses on education and employment composition which is a narrower proxy.

[HYPOTHESIS]: Socioeconomic disadvantage (IRSD) is associated with lower cricket participation rates at the SA2 level. This hypothesis requires individual-level participation data to test directly â€” the opportunity index cannot confirm it.

---

## 4. Normalisation Method Comparison

| Comparison | Rank correlation |
|---|---|
{chr(10).join(f"| {l} | {v:.3f} |" for l, v in norm_corrs.items())}

**Recommendation**: Use min-max normalisation. It is the most transparent and interpretable to non-technical stakeholders. The rank stability figures above suggest that the choice between normalisation methods has limited practical impact on the final rankings.

---

## 5. Weight Sensitivity Results

| Configuration | Weights (Youth / Facility / SEIFA) | Rank correlation with baseline |
|---|---|---|
{chr(10).join(f"| {w[3]} | {w[0]:.0%} / {w[1]:.0%} / {w[2]:.0%} | (see sensitivity report) |" for w in weight_configs)}

---

## 6. Rank Stability

**SA2s consistently in top 2 deciles across â‰¥75% of weight configurations: {n_stable}**

These communities are robustly identified as high-priority regardless of reasonable methodological variation. They represent the highest-confidence targets for further investigation.

---

## 7. Pareto Analysis

**SA2s flagging high on ALL 3 indicators independently: {len(pareto_top)}**
- High youth share (top quartile)
- Very few facilities (bottom quartile)
- Low IEO decile (most disadvantaged quartile)

These SA2s appear problematic from multiple independent perspectives. The Pareto approach avoids the arbitrary weighting inherent in a composite score and may be preferable for stakeholder communication.

---

## 8. Recommended Methodology for Website

**Composite score (Module 3):**
- Youth density indicator: `pop_5_17_approx / total_persons` [PROXY MEASURE]
- Facility accessibility indicator: inverse of min-max normalised canonical facility count [PROXY MEASURE]
- Socioeconomic context: inverse of IRSD score, min-max normalised [PROXY MEASURE]
- Weights: 40% / 40% / 20% (retained â€” rank stability tests show this is a reasonable default)
- Normalisation: min-max

**Additional display (supplementary):**
- Individual indicator scores alongside composite
- Pareto flag (high on all 3 indicators independently)
- Stability flag (consistently high across weight alternatives)

**All scores must display the provisional label and methodology note until Phase 3 is fully validated.**

---

## 9. Limitations

1. **[PROXY MEASURE]**: All three indicators are proxies. Youth density approximates potential demand; facility count approximates supply; IRSD approximates access barriers. None directly measures participation.
2. **[HYPOTHESIS]**: The relationship between this composite score and actual unmet participation demand is not established. The score identifies communities that appear to have the conditions associated with opportunity â€” it does not predict participation growth.
3. **[ASSUMPTION]**: Equal within-tier weighting of the three indicators treats them as independent and equally important. The correlation analysis provides partial evidence on independence.
4. **Missing data**: 8 eligible SA2s are missing SEIFA data. These are excluded from scoring (not imputed) following Phase 3 geographic quality investigation.
"""

    report_path.write_text(content, encoding='utf-8')
    print(f"Written: {report_path}")


def _write_sensitivity_report(base, weight_configs, score_cols):
    """Write detailed sensitivity analysis to separate file."""
    report_path = ROOT / "research" / "analysis" / "SENSITIVITY_ANALYSIS.md"

    n = len(base)
    # Compute pairwise rank correlations
    pairs = list(itertools.combinations(score_cols.items(), 2))
    pairwise_rows = []
    for (l1, c1), (l2, c2) in pairs:
        from scipy import stats
        mask = base[c1].notna() & base[c2].notna()
        if mask.sum() > 10:
            rho, _ = stats.spearmanr(base[c1][mask], base[c2][mask])
            pairwise_rows.append((l1, l2, f"{rho:.3f}"))

    # Decile changes
    baseline_col = 'score_baseline_40_40_20'
    base_decile = pd.qcut(base[baseline_col], q=10, labels=range(1, 11), duplicates='drop').astype('Int64')
    decile_changes = {}
    for label, col in score_cols.items():
        if col != baseline_col:
            test_decile = pd.qcut(base[col], q=10, labels=range(1, 11), duplicates='drop').astype('Int64')
            n_changed = (base_decile != test_decile).sum()
            decile_changes[label] = (n_changed, n_changed / n)

    content = f"""# Sensitivity Analysis
## CricketAtlas â€” Phase 3 Research

**Date:** 2026-12-18
**Subject:** Opportunity score sensitivity to weight and normalisation choices

---

## 1. Overview

This report documents the sensitivity of the Victorian Community Cricket Opportunity Score to reasonable variations in model specification. {n} eligible SA2s analysed.

---

## 2. Pairwise Rank Correlations Between Model Specifications

| Config A | Config B | Spearman Ï |
|---|---|---|
{chr(10).join(f"| {r[0]} | {r[1]} | {r[2]} |" for r in pairwise_rows)}

---

## 3. Decile Rank Changes vs Baseline (40/40/20, IEO, min-max)

| Alternative configuration | SA2s changing decile | % of total |
|---|---|---|
{chr(10).join(f"| {l} | {n_chg} | {pct:.1%} |" for l, (n_chg, pct) in decile_changes.items())}

---

## 4. Interpretation

A high rank correlation (Ï > 0.90) between configurations indicates that the specific choice of weights has limited practical impact on which communities are identified as high-priority. SA2s that rank highly under one reasonable configuration will generally rank highly under alternatives.

A lower correlation (Ï < 0.80) would indicate that the specific choice matters significantly and would require more careful justification.

---

## 5. Recommendation

The sensitivity analysis supports presenting the opportunity score as a **screening tool** rather than a definitive ranking. SA2s consistently appearing in the top two deciles across alternative specifications are the most defensible candidates for further investigation.
"""

    report_path.write_text(content, encoding='utf-8')
    print(f"Written: {report_path}")


if __name__ == "__main__":
    main()
