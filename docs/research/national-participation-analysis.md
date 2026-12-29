# National Participation Analysis
## CricketAtlas - Phase 3 Workstream 1

**Prepared:** 2026-12-18  
**Data sources:** National Cricket Census timeseries (census.parquet, 81 rows, 7 seasons 2019-20 to 2025-26)  
**Script:** scripts/analysis/national_participation.py  
**Status:** Complete - verified against census.parquet

---

## 1. Executive Summary

**Finding 1 - Participation has not recovered to its pre-COVID peak** `[VERIFIED FACT (primary seasons) / ASSUMPTION (2023-24 onwards)]`  
Peak registered participation was 709,957 in 2019-20. The latest available figure (670,183 for 2025-26, from the CA FY26 Annual Report) is 5.6% or 39,774 participants below that peak - six seasons later. Post-COVID recovery shows a +2.85% pa CAGR (2021-22 → 2025-26) but growth decelerated sharply to near-zero (+0.1%) in 2025-26.

**Finding 2 - The 2027 strategic target is not on track** `[DERIVED]`  
Cricket Australia's published target of 850,000 registered participants by 2026-27 requires +26.8% growth in a single season from the current ~670k level. Recent growth rates are +0.1%. Even from the confirmed 2022-23 primary figure, the required CAGR through to 2026-27 is +7.9% pa - well above the actual post-COVID +2.85% pa.

**Finding 3 - Women's and girls' participation is growing significantly faster than overall** `[DERIVED - based on secondary sources and published % changes from 2023-24]`  
The broad-definition women+girls series grew from 12.5% of total participants (2022-23) to an estimated 15.8% (2025-26 derived). The CAGR for the broad series 2022-23 → 2025-26 is approximately +10.3% pa - roughly 3.6× the overall growth rate.

**Finding 4 - Cricket Blast is growing while Junior Club Cricket is declining** `[VERIFIED FACT (primary seasons)]`  
Blast grew from ~59,350 (2019-20) to 90,000 (2025-26) - a 52% increase. Junior Club Cricket moved in the opposite direction: 114,400 (2021-22) → 104,913 (2023-24). The Blast/Junior Club ratio has risen from 0.49× to 0.79×. Whether this represents a structural pathway issue or simply differential demographic demand is `[HYPOTHESIS]` - it cannot be determined from aggregate counts.

**Key analytical boundary:** The 2023-24 and 2024-25 figures are from secondary sources pending primary CA verification. The 2025-26 figure comes from the CA FY26 Annual Report as cited by The Indian Sun and Connected to India - the primary cricket.com.au census article URL has not been confirmed. All findings based on these figures carry `[ASSUMPTION]` status.

---

## 2. Total Registered Participation Trends

### 2.1 Canonical Series

The canonical total is selected by source quality preference: primary > annual_report > secondary. For the 2022-23 season where two sources disagree by 100 participants (627,693 vs 627,793), the primary (lower) figure is used.

| Season | Canonical Value | Source Quality | YoY Change | YoY % | Epistemic Label |
|--------|----------------|---------------|-----------|--------|----------------|
| 2019-20 | 709,957 | primary | - | - | `[VERIFIED FACT]` |
| 2020-21 | 539,424 | primary | −170,533 | −24.0% | `[VERIFIED FACT]` COVID-disrupted |
| 2021-22 | 598,931 | primary | +59,507 | +11.0% | `[VERIFIED FACT]` |
| 2022-23 | 627,693 | primary | +28,762 | +4.8% | `[VERIFIED FACT]` Note: secondary source has 627,793 (+100 discrepancy) |
| 2023-24 | 661,161 | secondary | +33,468 | +5.3% | `[ASSUMPTION]` |
| 2024-25 | 669,642 | secondary | +8,481 | +1.3% | `[ASSUMPTION]` |
| 2025-26 | 670,183 | annual_report | +541 | +0.1% | `[ASSUMPTION]` Primary URL unconfirmed |

**Note on 2021-22 COVID-adjusted figure:** The census includes a `total_registered_covid_adjusted` figure of 722,000 for 2021-22, which likely includes indoor cricket and formats not counted in the standard 598,931 total. The standard total is used throughout this analysis for consistency.

### 2.2 CAGR Analysis

**CAGR including COVID (all primary sources, 2019-20 → 2022-23, n=3):**
```
(627,693 / 709,957)^(1/3) − 1 = −4.02% pa
```
Negative because the COVID trough (2020-21) falls within the window. Not useful for trend analysis.

**Post-COVID recovery CAGR (2021-22 → 2025-26, n=4):** `[DERIVED - includes ASSUMPTION sources]`
```
(670,183 / 598,931)^(1/4) − 1 = +2.85% pa
```
This includes secondary and annual-report sources for 2023-24 onwards. The CAGR for the primary-only portion (2021-22 → 2022-23, n=1) is +4.8%.

**Growth deceleration is the notable pattern:**
- 2021-22 → 2022-23: +4.8% (primary to primary)
- 2022-23 → 2023-24: +5.3% (primary to secondary)
- 2023-24 → 2024-25: +1.3% (secondary to secondary)
- 2024-25 → 2025-26: +0.1% (secondary to annual report)

The sharp deceleration from +5.3% to +0.1% over two seasons is a potentially significant pattern. However, the last three data points are based on secondary/annual-report sources. This should be verified with primary CA census releases.

### 2.3 Peak vs Current

The 2025-26 estimate (670,183) is **5.6% below the 2019-20 peak** (709,957) - a gap of 39,774 participants over six seasons. `[DERIVED - ASSUMPTION for 2025-26]`

---

## 3. Women and Girls Participation

### 3.1 Definition Change - Critical Context

There are **two separate series** for women and girls participation. These cannot be directly compared, connected as a trend line, or used to infer a consistent growth rate across the full period.

| Series Name | Definition | Seasons Available |
|---|---|---|
| **Narrow series** | Clubs + Cricket Blast only | 2022-23 only (50,377) |
| **Broad series** | All formats (clubs, Blast, school, other) | 2019-20, 2021-22, 2022-23 (restated), 2023-24, derived 2024-25/2025-26 |

The 2022-23 narrow figure (50,377) and the 2022-23 broad figure (78,679) represent **the same season** under different counting methodologies. The 28,302 participant gap likely reflects school competitions and other registered female participants not counted in the narrow definition.

### 3.2 Broad Series Values

| Season | Value | YoY % | Source | Epistemic Label |
|--------|-------|--------|--------|----------------|
| 2019-20 | 76,400 | - | female_participation [primary] | `[VERIFIED FACT]` |
| 2020-21 | not available | - | Only clubs+Blast % change known (+17.5%) | n/a |
| 2021-22 | 71,300 | −6.7%* | female_participation [primary] | `[VERIFIED FACT]` *over 2 years; 2020-21 missing |
| 2022-23 | 78,679 | +10.3% | women_and_girls_broad [annual_report] | `[ASSUMPTION]` Restated in FY24 Annual Report |
| 2023-24 | 93,091 | +18.3% | women_and_girls [secondary] | `[ASSUMPTION]` |
| 2024-25 | 98,676 | +6.0% | `[DERIVED: 93,091 × 1.06]` | `[DERIVED]` Based on published pct_change |
| 2025-26 | 105,584 | +7.0% | `[DERIVED: 98,676 × 1.07]` | `[DERIVED]` Based on published pct_change |

*2020-21 not available as absolute value. The −6.7% over two years (2019-20 to 2021-22) may partially reflect COVID impact.

**Derived CAGR for broad series (2022-23 → 2025-26, n=3):** `[DERIVED]`
```
(105,584 / 78,679)^(1/3) − 1 = +10.3% pa
```
This is approximately 3.6× the overall participation CAGR (+2.85% pa) for the same period.

### 3.3 Women+Girls as % of Total Registered (Broad Series)

| Season | Women+Girls | Total | % of Total | Label |
|--------|------------|-------|-----------|-------|
| 2019-20 | 76,400 | 709,957 | 10.8% | `[VERIFIED FACT]` |
| 2021-22 | 71,300 | 598,931 | 11.9% | `[VERIFIED FACT]` |
| 2022-23 | 78,679 | 627,693 | 12.5% | `[ASSUMPTION]` for women figure |
| 2023-24 | 93,091 | 661,161 | 14.1% | `[ASSUMPTION]` both |
| 2024-25 | 98,676 | 669,642 | 14.7% | `[DERIVED]` |
| 2025-26 | 105,584 | 670,183 | 15.8% | `[DERIVED]` |

The share of women+girls in total registered participation has risen from an estimated 10.8% (2019-20) to an estimated 15.8% (2025-26 derived). If the total participation figure remains flat, reaching gender parity in absolute terms would require the women+girls figure to roughly triple from current levels - far beyond any visible trend.

### 3.4 Limitations

- The 2020-21 women+girls absolute figure is unavailable; only a percentage change for the narrower clubs+Blast category (+17.5%) exists.
- The 2024-25 and 2025-26 derived figures depend on the percentage changes being applied to the correct base and being consistent with the broad definition. If the base year or percentage change definition varies, the derived figures are incorrect.
- **Narrow series (2022-23: 50,377)** must never be compared to any broad series figure.

---

## 4. Cricket Blast Trends

### 4.1 Canonical Blast Series

The 2019-20 and 2021-22 Blast figures each have two conflicting values from different CA publications (differences of 100 and 83 respectively). Both values are reported; the midpoint is used for calculations.

| Season | Value (Canonical) | Published Values | YoY % | % of Total | Source |
|--------|------------------|-----------------|--------|-----------|--------|
| 2019-20 | 59,350 | 59,300 / 59,400 (discrepancy) | - | 8.4% | primary (discrepancy) |
| 2021-22 | 56,506 | 56,547 / 56,464 (discrepancy) | −4.8%* | 9.4% | primary (discrepancy) |
| 2022-23 | 69,879 | 69,879 | +23.7% | 11.1% | primary |
| 2023-24 | 83,100 | 83,100 | +18.9% | 12.6% | secondary |
| 2025-26 | 90,000 | >90,000 (stated as ~90,000) | n/a† | 13.4% | primary |

*Over two years; 2020-21 missing.  
†2024-25 absolute figure not available; 2024-25 → 2025-26 comparison not possible.

### 4.2 Blast vs Junior Club Divergence

| Season | Blast | Junior Club | Ratio (Blast/Junior) |
|--------|-------|-------------|---------------------|
| 2021-22 | 56,506 | 114,400 | 0.49× |
| 2022-23 | 69,879 | 108,100 | 0.65× |
| 2023-24 | 83,100 | 104,913 | 0.79× |
| 2025-26 | 90,000 | n/a | n/a |

The Blast/Junior ratio rose from 0.49× to 0.79× over three seasons - Blast is growing toward parity with junior club cricket in absolute terms. Junior club participation declined from 114,400 to 104,913 over the same period.

**What this means - and what it does not mean:**

This is an observed aggregate divergence. `[HYPOTHESIS]`: The divergence may indicate a structural challenge in transitioning players from the introductory Blast format into ongoing junior club participation. However, this hypothesis **cannot be tested from aggregate counts alone**. Alternative explanations include: changing age demographics (more children in the 5-8 Blast age bracket relative to 9-17 junior club bracket), changes in counting methodology, changing economic circumstances affecting club fees, or program quality differences. Longitudinal individual-level data would be required to establish whether individual Blast participants are or are not transitioning to clubs.

---

## 5. Junior Participation

### 5.1 Available Data

| Season | Metric | Value | Source | Note |
|--------|--------|-------|--------|------|
| 2019-20 | junior_boys_teams_12u | 5,800 teams | primary | Team count, not participants |
| 2021-22 | junior_club | 114,400 | primary | Broad junior definition |
| 2022-23 | junior_11_and_under | 57,036 | primary | Narrower age-band definition |
| 2022-23 | junior_club | 108,100 / 108,120 | primary/secondary | Broad definition (discrepancy of 20) |
| 2022-23 | kids_5_to_12 | 129,000 | primary | Includes Blast+junior programs |
| 2023-24 | junior_club | 104,913 | secondary | Broad definition |
| 2023-24 | kids_5_to_12 | 136,000 | secondary | Includes Blast+junior programs |
| 2025-26 | junior_cricket_12u | 72,341 | primary | 12u only |
| 2025-26 | kids_5_to_12_total | >150,000 | primary | Lower bound, all 5-12 programs |
| 2025-26 | girls_5_to_12 | 31,000 | primary | Female, all 5-12 programs |

### 5.2 Data Quality Assessment

**Different seasons use incompatible definitions.** `junior_club`, `junior_11_and_under`, `junior_cricket_12u`, and `kids_5_to_12` are not the same metric. Cross-season comparison using different definitions would be misleading.

The `kids_5_to_12` and `kids_5_to_12_total` series (2022-23: 129,000; 2023-24: 136,000; 2025-26: >150,000) appear to track all children aged 5-12 across all programs including Blast, and represent approximately 20–22% of total registered participation. This series has the most complete recent coverage.

### 5.3 Explicit Data Gap Statement

There is **no continuous comparable junior participation time series** in the available data. The absence prevents:
- Trend analysis of junior club participation across the full 2019-26 period
- Assessment of post-COVID junior recovery pace
- Measurement of whether the Blast → junior club pathway is functioning

**Internal data needed:** A time series of junior club participants aged 9-17 using a consistent definition across all seasons, broken down by state and format.

---

## 6. State Performance

### 6.1 NSW 2025-26 (Only Available State Breakdown)

| Metric | NSW Value | National | NSW Share |
|--------|-----------|---------|----------|
| Total participation | 149,209 | 670,183 | 22.3% |
| Kids 5-12 | 69,552 | >150,000 | <46.4% |
| Cricket Blast | 38,715 | 90,000 | 43.0% |
| Junior cricket | 49,742 | - | - |
| Girls 5-12 | 15,881 | 31,000 | 51.2% |

NSW accounts for 22.3% of national total registered participation. NSW's share of national kids 5-12 (at minimum 46.4%) and Blast (43.0%) appears high relative to its population share (~32% of national population by ERP). This could indicate stronger program penetration in NSW or differences in counting methodology between states.

**Critical limitation:** Only NSW state-level data is in the dataset. VIC, QLD, SA, WA, and other states and territories are not represented. No comparative state-level analysis is possible.

---

## 7. Progress Against the 2027 Strategic Target

**Target:** 850,000 registered participants by season 2026-27  
**Source:** CA "Where the Game Grows" strategy (KPI-004 in KPI_DICTIONARY.md)

### From 2022-23 (last confirmed primary-source season):

| Calculation | Value |
|---|---|
| Starting point | 627,693 (2022-23, primary) |
| Target | 850,000 (2026-27) |
| Remaining seasons | 4 |
| Required CAGR | (850,000 / 627,693)^(1/4) − 1 = **+7.9% pa** |
| Actual CAGR 2021-22 → 2022-23 | +4.8% (single-year comparison) |

### From 2025-26 (most recent estimate, unconfirmed): `[ASSUMPTION]`

| Calculation | Value |
|---|---|
| Starting point | 670,183 (2025-26, annual_report) |
| Remaining seasons | 1 |
| Required one-season growth | +179,817 participants = **+26.8%** |
| Most recent actual growth | +0.1% (2024-25 → 2025-26) |

**Assessment `[DERIVED]`:** Reaching 850,000 by the stated target season from the 2025-26 base would require annual growth substantially exceeding any rate observed in the 2019-20 to 2025-26 window. If the secondary source totals for 2023-24 through 2025-26 are correct, participation growth has decelerated from +5.3% to near-zero in two seasons, reaching a plateau approximately 180,000 participants short of the target. Even if the 2025-26 figure is an underestimate and the true figure is significantly higher, the required growth rate remains far outside historical experience.

This finding follows directly from the arithmetic of where participation stands versus where the target is set.

---

## 8. Key Limitations and What Cannot Be Concluded

1. **No continuous primary-source time series beyond 2022-23.** Findings for 2023-24, 2024-25, and 2025-26 rest on secondary sources and one annual-report citation. The apparent growth deceleration may or may not be confirmed by primary census releases.

2. **No state breakdown for VIC, QLD, SA, WA or other jurisdictions.** National findings cannot be decomposed by state.

3. **No programme pathway data.** Whether Blast participants subsequently join junior clubs cannot be determined from these counts.

4. **Definitional inconsistency in junior metrics.** The junior participation series uses incompatible definitions across seasons.

5. **Women+girls series break.** The 2022-23 narrow figure (50,377) and broad figure (78,679) cannot be reconciled into a single continuous series.

6. **Indoor cricket excluded.** The standard total does not include indoor cricket (101,081 in 2021-22). The "covid-adjusted" figure of 722,000 for 2021-22 likely includes this. Using either figure alone may misrepresent the total cricket-active population.

7. **Percentage changes in source materials.** Derived figures for 2024-25 and 2025-26 women+girls depend on published percentage changes being applied correctly. If the percentage change is from a narrower population or uses a different base, the derived absolute values would be wrong.

---

## 9. Data Required for Stronger Conclusions

| Analysis Gap | Required Internal Data |
|---|---|
| Primary-source verification of 2023-24 to 2025-26 totals | CA cricket.com.au census primary articles |
| Blast-to-junior-club pathway analysis | Individual participant-level registration records (or cohort tracking) |
| State-level participation comparison | State association registration data for all states |
| Junior participation trend | Consistent junior age-band definition applied across all seasons |
| Retention rate estimation | Multi-year participant identifiers |
| Club-level participation distribution | Club-level census data |
| Socioeconomic participation profile | Participant postcode data joined to SEIFA |

---

## Appendix: Canonical Total Registered Participation Series

| Season | Value | Quality | Notes |
|--------|-------|---------|-------|
| 2019-20 | 709,957 | primary | Pre-COVID peak |
| 2020-21 | 539,424 | primary | COVID: −24.0% |
| 2021-22 | 598,931 | primary | Recovery: +11.0% |
| 2022-23 | 627,693 | primary | +4.8%; secondary source shows 627,793 (+100 discrepancy) |
| 2023-24 | 661,161 | secondary | +5.3%; primary source pending |
| 2024-25 | 669,642 | secondary | +1.3%; primary source pending |
| 2025-26 | 670,183 | annual_report | +0.1%; primary census URL unconfirmed |

**CA 2027 target:** 850,000 - shortfall from 2025-26: 179,817 participants (+26.8% required in one season)
