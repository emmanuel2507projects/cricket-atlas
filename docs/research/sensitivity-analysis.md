# Sensitivity Analysis
## CricketAtlas - Phase 3 Research

**Date:** 2026-12-18
**Subject:** Opportunity score sensitivity to weight and normalisation choices

---

## 1. Overview

This report documents the sensitivity of the Victorian Community Cricket Opportunity Score to reasonable variations in model specification. 516 eligible SA2s analysed.

---

## 2. Pairwise Rank Correlations Between Model Specifications

| Config A | Config B | Spearman ρ |
|---|---|---|
| baseline_40_40_20 | youth_heavy_50_30_20 | 0.981 |
| baseline_40_40_20 | facility_heavy_30_50_20 | 0.980 |
| baseline_40_40_20 | equal_weights | 0.959 |
| baseline_40_40_20 | no_seifa | 0.918 |
| baseline_40_40_20 | youth_facility_only | 0.918 |
| baseline_40_40_20 | seifa_heavy_40_20_40 | 0.874 |
| baseline_40_40_20 | youth_dominant | 0.925 |
| youth_heavy_50_30_20 | facility_heavy_30_50_20 | 0.926 |
| youth_heavy_50_30_20 | equal_weights | 0.962 |
| youth_heavy_50_30_20 | no_seifa | 0.870 |
| youth_heavy_50_30_20 | youth_facility_only | 0.870 |
| youth_heavy_50_30_20 | seifa_heavy_40_20_40 | 0.918 |
| youth_heavy_50_30_20 | youth_dominant | 0.980 |
| facility_heavy_30_50_20 | equal_weights | 0.920 |
| facility_heavy_30_50_20 | no_seifa | 0.931 |
| facility_heavy_30_50_20 | youth_facility_only | 0.931 |
| facility_heavy_30_50_20 | seifa_heavy_40_20_40 | 0.800 |
| facility_heavy_30_50_20 | youth_dominant | 0.838 |
| equal_weights | no_seifa | 0.774 |
| equal_weights | youth_facility_only | 0.774 |
| equal_weights | seifa_heavy_40_20_40 | 0.967 |
| equal_weights | youth_dominant | 0.929 |
| no_seifa | youth_facility_only | 1.000 |
| no_seifa | seifa_heavy_40_20_40 | 0.630 |
| no_seifa | youth_dominant | 0.790 |
| youth_facility_only | seifa_heavy_40_20_40 | 0.630 |
| youth_facility_only | youth_dominant | 0.790 |
| seifa_heavy_40_20_40 | youth_dominant | 0.928 |

---

## 3. Decile Rank Changes vs Baseline (40/40/20, IEO, min-max)

| Alternative configuration | SA2s changing decile | % of total |
|---|---|---|
| youth_heavy_50_30_20 | 211 | 40.9% |
| facility_heavy_30_50_20 | 188 | 36.4% |
| equal_weights | 272 | 52.7% |
| no_seifa | 324 | 62.8% |
| youth_facility_only | 324 | 62.8% |
| seifa_heavy_40_20_40 | 354 | 68.6% |
| youth_dominant | 341 | 66.1% |

---

## 4. Interpretation

A high rank correlation (ρ > 0.90) between configurations indicates that the specific choice of weights has limited practical impact on which communities are identified as high-priority. SA2s that rank highly under one reasonable configuration will generally rank highly under alternatives.

A lower correlation (ρ < 0.80) would indicate that the specific choice matters significantly and would require more careful justification.

---

## 5. Recommendation

The sensitivity analysis supports presenting the opportunity score as a **screening tool** rather than a definitive ranking. SA2s consistently appearing in the top two deciles across alternative specifications are the most defensible candidates for further investigation.
