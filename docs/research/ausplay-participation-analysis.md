# AusPlay Participation Analysis
## CricketAtlas - Phase 3 Workstream 2

**Prepared:** 2026-12-18  
**Script:** `scripts/analysis/ausplay_analysis.py`  
**Data source:** `data/processed/staging/ausplay.parquet` (819 rows from 9 AusPlay Excel files)  
**Status:** Phase 3 analytical output - not yet incorporated into website

---

## 1. Executive Summary

**Finding 1 [VERIFIED FACT]:** In the 2025-26 reference year (online panel), an estimated 555,760 Australian adults participated in cricket - a rate of 2.43% of the adult population. Of these, 352,152 (63.4%) participated in an organised format.

**Finding 2 [VERIFIED FACT]:** Adult female cricket participation under the online panel (Jul 2025-Jun 2026: 83,536; 15.0% share) represents a markedly different profile from the pre-2023 CATI estimate (Jul 2022-Jun 2023: 76,300; 11.8% share). These two estimates use different survey methodologies and cannot be compared as a trend. Whether the difference reflects real growth, methodology artefact, or both is unknown with available data.

**Finding 3 [VERIFIED FACT]:** Nationally, an estimated 156,821 children participated in cricket in 2025-26 (online panel). Female children represent 18.6% of child participants - an improvement from 17.4% in 2023-24 within the same methodology era.

**Finding 4 [PROXY MEASURE]:** Victoria's adult cricket participation rate (2.57%) and NSW's rate (2.59%) both exceed the national average (2.43%) under the Jul 2025-Jun 2026 online panel. This is suggestive, but state-level samples carry larger confidence intervals than national figures. These point estimates should not be interpreted as statistically definitive.

**Critical caveat on all findings:** The AusPlay methodology change in July 2023 (telephone CATI to online panel) creates a hard series boundary. No cross-era trend can be drawn.

---

## 2. Data Structure Overview

### Available AusPlay data (819 rows from 9 files)

| Era | File type | Geography | Period | Rows |
|---|---|---|---|---|
| post_2023_online | national | AUS | Jul 2023-Jun 2024 | 106 |
| post_2023_online | national | AUS | Jul 2025-Jun 2026 | 106 |
| post_2023_online | by_sport | AUS | Jul 2023-Jun 2024 | 86 |
| post_2023_online | by_sport | AUS | Jul 2025-Jun 2026 | 86 |
| post_2023_online | state_vic | VIC | Jul 2025-Jun 2026 | 96 |
| post_2023_online | state_nsw | NSW | Jul 2025-Jun 2026 | 96 |
| post_2023_online | national | AUS | Jul 2024-Jun 2025 | 4 (total only) |
| post_2023_online | by_sport | AUS | Jul 2024-Jun 2025 | 4 (total only) |
| pre_2023_cati | national | AUS | Jul 2022-Jun 2023 | 116 |
| pre_2023_cati | by_sport | AUS | Jul 2022-Jun 2023 | 100 |
| pre_2023_cati | state_vic | VIC | Jul 2022-Jun 2023 | 19 |

### Tables available

The 9 files together contain data across these table types for cricket:
- `Participation by activity (adults)` - total and organised, by age and gender
- `Participation by activity (children)` - total, by age and gender
- `Organised participation by activity (adults)` - structured participation only
- `Organised participation by activity (children)` - with historical time series (pre-2023)
- `Organised participation by activity - top 10 activities (children)` - historical comparison
- `Volunteers in non-playing roles by activity - top 10/top roles` - volunteers by role and demographic
- `Organisation/venue use by activity` - facility type context
- `Type of organising entity by activity` - organisational structure

### What is missing

- Jul 2024-Jun 2025 provides only a single national adult total (545,354); no breakdowns by age, gender, or organised status.
- No pre-2023 NSW state file - NSW comparison only available for Jul 2025-Jun 2026.
- Confidence intervals and margins of error are not included in the downloaded data files.
- Sport-to-sport comparison tables were downloaded but require a separate extraction pass to present cricket rank reliably (see §8).

---

## 3. National Adult Participation

### CRITICAL: Methodology break - July 2023

**[VERIFIED FACT]** AusPlay changed its survey methodology in July 2023 from telephone CATI (Computer-Assisted Telephone Interviewing, ~18,000 adults/year) to an online panel (~30,000 adults/year). The two methodologies produce systematically different participation estimates for the same population.

The apparent change from 648,800 (Jul 2022-Jun 2023 CATI) to 541,743 (Jul 2023-Jun 2024 online panel) **does not represent a real participation decline**. It is a measurement artefact. Sport Australia has explicitly stated these series are not directly comparable.

**All cross-era comparisons in this document and in CricketAtlas are suppressed.**

### Post-2023 online panel: national adult estimates

| Period | Total adults | Rate | Males | Male rate | Females | Female rate | F-share |
|---|---|---|---|---|---|---|---|
| Jul 2023-Jun 2024 | 541,743 | 2.47% | 455,846 | 4.25% | 83,956 | 0.76% | 15.5% |
| Jul 2024-Jun 2025 | 545,354 | n/a | n/a | n/a | n/a | n/a | n/a |
| Jul 2025-Jun 2026 | 555,760 | 2.43% | 470,381 | 4.20% | 83,536 | 0.72% | 15.0% |

[VERIFIED FACT - from AusPlay national Excel files, online panel]

Within the online panel era (Jul 2023 to Jul 2026):
- Total adult participants increased by 13,017 (+2.4%) from Jul 2023-Jun 2024 to Jul 2025-Jun 2026
- Male adults increased by 14,535 (+3.2%)
- Female adults decreased slightly by 420 (-0.5%) - within the bounds of sampling variation; not a confirmed trend
- National participation rate declined marginally (2.47% to 2.43%) as population grew faster than estimated participants

**Note on rate vs absolute numbers:** The participation *rate* fell slightly while absolute *numbers* rose. This reflects population growth: Australia's adult population grew between the two reference periods, so a constant or modestly growing number of participants translates to a slightly lower rate.

### Pre-2023 CATI: national adult estimates

**[SEPARATE SERIES - NOT COMPARABLE WITH ABOVE]**

| Period | Total adults | Rate | Males | Male rate | Females | Female rate |
|---|---|---|---|---|---|---|
| Jul 2022-Jun 2023 | 648,800 | 2.96% | 572,500 | 5.29% | 76,300 | 0.69% |

Age breakdown (Jul 2022-Jun 2023 CATI):

| Age group | Estimated participants |
|---|---|
| 15-17 | 49,600 |
| 18-24 | 104,500 |
| 25-34 | 185,400 |
| 35-44 | 132,600 |
| 45-54 | 110,600 |
| 55-64 | 38,400 |
| 65+ | 27,700 |

---

## 4. Organised vs Informal Participation (Adults)

[VERIFIED FACT - post-2023 online panel]

| Period | Total adults | Organised | Organised % | Informal | Informal % |
|---|---|---|---|---|---|
| Jul 2023-Jun 2024 | 541,743 | 351,754 | 64.9% | 189,989 | 35.1% |
| Jul 2025-Jun 2026 | 555,760 | 352,152 | 63.4% | 203,608 | 36.6% |

Roughly one-third of adult cricket participants engage informally (backyard cricket, social hit-arounds, non-registered competitions). The organised share declined slightly from 64.9% to 63.4% across the two online periods - a 1.5 percentage point shift. This is directionally consistent with growth in informal participation formats but is not large enough to draw strong conclusions without confidence intervals.

**Organised participation gender breakdown (Jul 2025-Jun 2026):**
- Males: 306,566 (87.1% of organised participants)
- Females: 45,586 (12.9% of organised participants)

The female share of *organised* participation (12.9%) is lower than the female share of *total* participation (15.0%), indicating women participate proportionally more through informal formats.

---

## 5. Adult Age Distribution

[PROXY MEASURE - cross-sectional age distribution; cannot be used to infer longitudinal retention]

| Age group | Jul 2023-Jun 2024 | Jul 2025-Jun 2026 | Change |
|---|---|---|---|
| 15-17 | 63,978 | 86,765 | +22,787 (+35.6%) |
| 18-24 | 102,401 | 115,469 | +13,068 (+12.8%) |
| 25-34 | 148,769 | 136,776 | -11,993 (-8.1%) |
| 35-44 | 124,445 | 100,119 | -24,326 (-19.5%) |
| 45-54 | 63,589 | 69,949 | +6,360 (+10.0%) |
| 55-64 | 24,009 | 32,595 | +8,586 (+35.7%) |
| 65+ | 14,551 | 14,088 | -463 (-3.2%) |

**Important caution:** These are single-year cross-sectional snapshots, not longitudinal cohort data. Changes across age groups between two surveys **cannot be interpreted as participation retention or attrition rates**. For example, the apparent decline in 25-34 participants from 148,769 to 136,776 does not mean that 25-34 year olds are leaving the sport - it may reflect population mix shifts, sampling variation, or genuine pattern changes. Without individual-level tracking data, the direction and cause cannot be established.

The largest numeric growth is among 15-17 year olds (+22,787) and 18-24 year olds (+13,068), consistent with the registered Census showing strong youth growth. However, AusPlay and registered participation measure different populations and use different methods. The two series **cannot be used together** to calculate net acquisition or retention rates.

---

## 6. Children's Participation

**[VERIFIED FACT for post-2023 online data; different methodology applies to pre-2023 CATI]**

### Post-2023 online panel: national children (all cricket participation)

| Period | Total | Males | Females | F-share | 5-8 | 9-11 | 12-14 |
|---|---|---|---|---|---|---|---|
| Jul 2023-Jun 2024 | 156,089 | 128,703 | 27,086 | 17.4% | 42,106 | 52,478 | 53,218 |
| Jul 2025-Jun 2026 | 156,821 | 127,679 | 29,142 | 18.6% | 40,073 | 53,644 | 53,447 |

Children's total participation is very stable (+732, +0.5%) between the two online-panel years.

Female children's share improved from 17.4% to 18.6% - a 1.2 percentage point increase within the same methodology. This is directionally consistent with registered women+girls growth but cannot be treated as the same measurement.

The 9-11 and 12-14 age groups are the largest participant cohorts for children. The 5-8 group declined slightly (-2,033 children). Whether this reflects sampling variation or a genuine trend cannot be determined from two data points.

### Pre-2023 CATI: historical context (organised children only, NOT comparable)

The pre-2023 files include a historical comparison table of **organised** children's participation over six financial years. These use the CATI methodology and **cannot be compared directly with the post-2023 online estimates**:

| Financial year | Organised children estimate (CATI) |
|---|---|
| 2017-18 | 239,100 |
| 2018-19 | 261,500 (peak in this series) |
| 2019-20 | 200,300 (COVID disruption) |
| 2020-21 | 189,700 |
| 2021-22 | 241,500 (recovery) |
| 2022-23 | 183,300 |

The post-COVID recovery to 241,500 in 2021-22 was followed by a decline to 183,300 in 2022-23 within the CATI era. This same-methodology decline is real within that era. The transition to 156,089 (online panel, 2023-24) cannot be compared to 183,300 (CATI, 2022-23) as evidence of further decline.

---

## 7. Gender Analysis

### Adult females (post-2023 online panel)

| Period | Total | Females | F-share | Female rate | Male rate |
|---|---|---|---|---|---|
| Jul 2023-Jun 2024 | 541,743 | 83,956 | 15.5% | 0.76% | 4.25% |
| Jul 2025-Jun 2026 | 555,760 | 83,536 | 15.0% | 0.72% | 4.20% |

Female adult participation is essentially stable in absolute terms (-420 between the two periods), while male participation grew (+14,535). The female share declined marginally (15.5% to 15.0%) - within the bounds of sampling variation.

### Children females

Female children's share increased from 17.4% (2023-24) to 18.6% (2025-26), suggesting growing female engagement at the junior level within the online-panel era.

**[IMPORTANT: What cannot be concluded]**

AusPlay measures any participation in the past 12 months (including school sport, backyard cricket, etc.). The National Cricket Census counts registered participants. These are fundamentally different populations:

- Registered women+girls (2023-24): 93,091 / 661,161 = **14.1% of registrations**
- AusPlay female adult share (2023-24 online panel): 83,956 / 541,743 = **15.5% of estimated participants**

These figures are not directly comparable. The AusPlay population includes unregistered participants; the census excludes them. It is **not valid** to subtract one from the other to estimate an "unregistered female opportunity pool." Doing so would require identical populations, reference periods, and definitions - none of which apply.

---

## 8. State Comparisons - Victoria and NSW

[PROXY MEASURE - state-level AusPlay samples are smaller; confidence intervals unavailable in downloaded data]

**Jul 2025-Jun 2026 (post-2023 online panel only):**

| Geography | Adult rate | Adult estimated | Children estimated |
|---|---|---|---|
| Australia (national) | 2.43% | 555,760 | 156,821 |
| Victoria | 2.57% | 150,311 | 47,042 |
| New South Wales | 2.59% | 183,866 | 51,289 |

Both VIC (2.57%) and NSW (2.59%) are above the national average (2.43%). The difference is 0.14 percentage points for VIC and 0.16 percentage points for NSW. Without published confidence intervals, it cannot be confirmed whether these differences are statistically significant.

**What is missing:** Pre-2023 VIC adult data exists but represents a different methodology. Pre-2023 NSW data was not available for download. Cross-era VIC comparisons are suppressed.

**VIC volunteer context:** Victoria has an estimated 60,708 adult cricket volunteers (rate 1.04% of VIC adult population), based on the AusPlay VIC volunteers table. The VIC volunteer:player ratio of approximately 1:2.5 suggests strong community infrastructure support.

---

## 9. Volunteers and Non-Playing Roles

[VERIFIED FACT - from AusPlay volunteers tables, national]

| Period | Era | Total volunteers | Males | Females |
|---|---|---|---|---|
| Jul 2022-Jun 2023 | pre_2023_cati | 225,800 | 178,500 | 47,300 |
| Jul 2023-Jun 2024 | post_2023_online | 186,857 | 150,748 | 36,109 |
| Jul 2025-Jun 2026 | post_2023_online | 186,613 | 138,382 | 48,231 |

**Within the online panel era only** (Jul 2023-Jun 2024 to Jul 2025-Jun 2026):
- Total volunteers: essentially stable (186,857 to 186,613; -244, -0.1%)
- Male volunteers: declined from 150,748 to 138,382 (-12,366, -8.2%)
- Female volunteers: increased from 36,109 to 48,231 (+12,122, +33.6%)

The increase in female volunteers (+33.6%) within the online panel era is notable. Female share of volunteers rose from 19.3% to 25.8%. This is consistent with the registered women+girls participation growth observed in the census series, but the two datasets are distinct and cannot be combined.

**Volunteer roles (Jul 2025-Jun 2026, post-2023 online):**

| Role | Estimated count |
|---|---|
| Official/umpire/referee | 76,138 |
| Coach, instructor, trainer or teacher | 47,300 |
| Administrator or committee member | 40,107 |
| Team manager or coordinator | 35,564 |

Official/umpiring roles represent the largest single volunteer category, followed by coaching. Combined coaching and officiating volunteers (123,438) outnumber administrative and team management volunteers (75,671).

**Ratio context [PROXY MEASURE]:** Total volunteers (186,613) relative to organised adult participants (352,152) implies roughly 1 volunteer for every 1.9 organised adult participants. This is a crude aggregate ratio only; individual clubs will vary enormously.

---

## 10. What Cannot Be Concluded from AusPlay

The following conclusions are **not supported** by the available AusPlay data, and CricketAtlas will not present them:

1. **Cross-era trends:** The drop from 648,800 (2022-23 CATI) to 541,743 (2023-24 online) is not a real participation decline - it reflects the methodology change. No trend line connecting pre- and post-2023 figures should appear in any output.

2. **Individual retention rates:** AusPlay measures aggregate participation snapshots. The same individual may be counted in one year but not another. The dataset contains no cohort tracking or individual identifiers. Changes in age-group totals between survey years **are not evidence of retention or attrition pipelines**.

3. **The registered-to-AusPlay gap as an acquisition opportunity:** AusPlay estimates include unregistered informal participants. Subtracting registered participants (CA census) from AusPlay estimates does not yield a "latent registration pool." The two datasets count different people using different definitions and reference periods.

4. **Demographic causal inference:** A higher participation rate among 25-34 year olds than 45-54 year olds does not imply that participants leave cricket in their 40s. Cross-sectional age data cannot establish longitudinal behaviour.

5. **State performance as evidence of program quality:** VIC having a slightly higher participation rate than the national average may reflect geography, demographics, historical program investment, or sampling variation. It is not evidence that any specific CA initiative caused the difference.

---

## 11. Data Gaps and What Would Strengthen Analysis

| Gap | Impact | What would help |
|---|---|---|
| No Jul 2024-Jun 2025 breakdowns (only total) | Cannot track within-era gender or age trends through three years | Full breakdown files for 2024-25 period |
| No confidence intervals in downloaded files | Cannot assess whether state-level differences are statistically significant | AusPlay microdata or published margin-of-error tables |
| No longitudinal panel tracking | Cannot measure individual retention, lapse, or return | Individual participation surveys with panel component |
| No SA2-level AusPlay data | Cannot link survey participation to geographic opportunity | AusPlay does not publish SA2-level data publicly |
| No pre-2023 NSW file | Cannot compare NSW under consistent methodology | NSW pre-2023 file from AusPlay if available |
| AusPlay definition of "cricket" unclear | May include beach cricket, indoor cricket, different formats | AusPlay methodology notes on activity definition |

---

## Appendix: Key Values Reference

| Metric | Value | Period | Era | Source |
|---|---|---|---|---|
| Adult total participants | 555,760 | Jul 2025-Jun 2026 | Online panel | AusPlay national file |
| Adult participation rate | 2.43% | Jul 2025-Jun 2026 | Online panel | AusPlay national file |
| Adult male participants | 470,381 | Jul 2025-Jun 2026 | Online panel | AusPlay national file |
| Adult female participants | 83,536 | Jul 2025-Jun 2026 | Online panel | AusPlay national file |
| Adult total participants | 541,743 | Jul 2023-Jun 2024 | Online panel | AusPlay national file |
| Adult total participants | 545,354 | Jul 2024-Jun 2025 | Online panel | AusPlay by_sport file (total only) |
| Adult total participants (CATI) | 648,800 | Jul 2022-Jun 2023 | CATI (DO NOT COMPARE) | AusPlay national file |
| Organised adult participants | 352,152 | Jul 2025-Jun 2026 | Online panel | AusPlay national file |
| Organised adult participants | 351,754 | Jul 2023-Jun 2024 | Online panel | AusPlay national file |
| Child total participants | 156,821 | Jul 2025-Jun 2026 | Online panel | AusPlay national file |
| Child total participants | 156,089 | Jul 2023-Jun 2024 | Online panel | AusPlay national file |
| Organised children (CATI) | 183,300 | Jul 2022-Jun 2023 | CATI (DO NOT COMPARE) | AusPlay national file |
| Total volunteers | 186,613 | Jul 2025-Jun 2026 | Online panel | AusPlay national file |
| VIC adult participants | 150,311 | Jul 2025-Jun 2026 | Online panel | AusPlay VIC state file |
| NSW adult participants | 183,866 | Jul 2025-Jun 2026 | Online panel | AusPlay NSW state file |
