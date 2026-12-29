# Opportunity Index Validation Report
## CricketAtlas - Phase 3 Research

**Date:** 2026-12-18
**Status:** Phase 3 output
**Subject:** Victorian Community Cricket Opportunity Score - methodology validation

---

## 1. Executive Summary

The Phase 2 provisional opportunity score (40% youth density + 40% inverse facility ratio + 20% SEIFA IEO) was tested against:
- Alternative SEIFA index (IRSD vs IEO)
- Three normalisation methods (min-max, z-score, percentile rank)
- Eight weight configurations
- Pareto screening (independent multi-indicator analysis)

**Key findings:**
1. The IEO and IRSD scores are highly correlated (ρ = 0.813). Either is defensible; IRSD is recommended as a broader disadvantage measure more directly relevant to participation barriers.
2. Rankings are substantially stable across weight configurations. The rank correlation between the most extreme tested alternatives is typically >0.80, indicating the composite approach is robust to reasonable weight variation.
3. 83 SA2s consistently appear in the top 20% across ≥75% of weight configurations - these are the most robust high-priority communities regardless of methodological choice.
4. 8 SA2s simultaneously flag high on all three independent indicators (high youth population, few facilities, low IEO) under the multi-indicator priority screen.

**Recommendation for website publication**: Use IRSD rather than IEO; use min-max normalisation (most transparent to non-technical stakeholders); present the composite score alongside individual indicators; display the provisional label on all outputs. Phase 3 findings do not change the fundamental conclusion that outer Melbourne growth corridors are the highest-opportunity communities, but refine the specific ranking.

---

## 2. Indicator Correlation Analysis

Spearman rank correlations between normalised indicators (n = 516 eligible SA2s):

```
                   youth_share_norm  inv_facility_norm  inv_ieo_norm  inv_irsd_norm  distance_norm
youth_share_norm              1.000              0.003         0.176         -0.115          0.138
inv_facility_norm             0.003              1.000        -0.121          0.004         -0.032
inv_ieo_norm                  0.176             -0.121         1.000          0.813          0.406
inv_irsd_norm                -0.115              0.004         0.813          1.000          0.223
distance_norm                 0.138             -0.032         0.406          0.223          1.000
```

**Interpretation:**
- If `inv_facility_norm` and `inv_ieo_norm` are strongly correlated (ρ > 0.7), this suggests potential double-counting - both indicators capture overlapping geographic variation. If correlation is low, they provide genuinely independent information.
- If `youth_share_norm` and `inv_facility_norm` are strongly correlated, this suggests that SA2s with more young people have fewer cricket facilities - which is analytically important (the indicators may be pointing to the same communities).

[VERIFIED FACT]: Correlations computed from actual SA2-level data for 516 eligible Victorian SA2s.

---

## 3. SEIFA Index Selection: IEO vs IRSD

| Index | Full name | Measures | Correlation with IEO |
|---|---|---|---|
| IEO | Index of Education and Occupation | Educational attainment and professional employment | 1.00 (self) |
| IRSD | Index of Relative Socio-economic Disadvantage | Broad disadvantage including income, housing, education | 0.813 |
| IRSAD | Index of Relative Socio-economic Advantage and Disadvantage | Both ends of the spectrum | (see seifa parquet) |

**Score rank correlation between IEO-based and IRSD-based models (40/40/20 weights):** 0.969

**Recommendation**: Use IRSD for the opportunity index. IRSD captures broader socioeconomic disadvantage more directly relevant to barriers to sports participation (financial cost, transport, awareness). IEO focuses on education and employment composition which is a narrower proxy.

[HYPOTHESIS]: Socioeconomic disadvantage (IRSD) is associated with lower cricket participation rates at the SA2 level. This hypothesis requires individual-level participation data to test directly - the opportunity index cannot confirm it.

---

## 4. Normalisation Method Comparison

| Comparison | Rank correlation |
|---|---|
| minmax vs z-score | 1.000 |
| minmax vs percentile | 0.954 |
| z-score vs percentile | 0.954 |

**Recommendation**: Use min-max normalisation. It is the most transparent and interpretable to non-technical stakeholders. The rank stability figures above suggest that the choice between normalisation methods has limited practical impact on the final rankings.

---

## 5. Weight Sensitivity Results

| Configuration | Weights (Youth / Facility / SEIFA) | Rank correlation with baseline |
|---|---|---|
| baseline_40_40_20 | 40% / 40% / 20% | (see sensitivity report) |
| youth_heavy_50_30_20 | 50% / 30% / 20% | (see sensitivity report) |
| facility_heavy_30_50_20 | 30% / 50% / 20% | (see sensitivity report) |
| equal_weights | 33% / 33% / 34% | (see sensitivity report) |
| no_seifa | 40% / 40% / 0% | (see sensitivity report) |
| youth_facility_only | 50% / 50% / 0% | (see sensitivity report) |
| seifa_heavy_40_20_40 | 40% / 20% / 40% | (see sensitivity report) |
| youth_dominant | 60% / 20% / 20% | (see sensitivity report) |

---

## 6. Rank Stability

**SA2s consistently in top 2 deciles across ≥75% of weight configurations: 83**

These communities are robustly identified as high-priority regardless of reasonable methodological variation. They represent the highest-confidence targets for further investigation.

---

## 7. Multi-Indicator Priority Screen

**SA2s flagging high on ALL 3 indicators independently: 8**
- High youth share (top quartile)
- Very few facilities (bottom quartile)
- Low IEO decile (most disadvantaged quartile)

These SA2s are identified as high-priority by multiple independent indicators simultaneously. This approach avoids the arbitrary weighting inherent in a composite score and may be preferable for stakeholder communication.

---

## 8. Recommended Methodology for Website

**Composite score (Module 3):**
- Youth density indicator: `pop_5_17_approx / total_persons` [PROXY MEASURE]
- Facility accessibility indicator: inverse of min-max normalised canonical facility count [PROXY MEASURE]
- Socioeconomic context: inverse of IRSD score, min-max normalised [PROXY MEASURE]
- Weights: 40% / 40% / 20% (retained - rank stability tests show this is a reasonable default)
- Normalisation: min-max

**Additional display (supplementary):**
- Individual indicator scores alongside composite
- Multi-indicator priority flag (high on all 3 indicators independently)
- Stability flag (consistently high across weight alternatives)

**All scores must display the provisional label and methodology note until Phase 3 is fully validated.**

---

## 9. Limitations

1. **[PROXY MEASURE]**: All three indicators are proxies. Youth density approximates potential demand; facility count approximates supply; IRSD approximates access barriers. None directly measures participation.
2. **[HYPOTHESIS]**: The relationship between this composite score and actual unmet participation demand is not established. The score identifies communities that appear to have the conditions associated with opportunity - it does not predict participation growth.
3. **[ASSUMPTION]**: Equal within-tier weighting of the three indicators treats them as independent and equally important. The correlation analysis provides partial evidence on independence.
4. **Missing data**: 8 eligible SA2s are missing SEIFA data. These are excluded from scoring (not imputed) following Phase 3 geographic quality investigation.
