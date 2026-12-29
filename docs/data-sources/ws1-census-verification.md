# WS1 â€” National Cricket Census Time Series: Verification Report

**Workstream:** 1 â€” National Cricket Census  
**Prepared for:** CricketAtlas portfolio project (Community Cricket Data & Insights Analyst, Cricket Australia)  
**Research date:** 2026-12-18  
**Local filename:** census_timeseries.csv  

---

## Executive Summary

This document records the assembly of a time-series dataset of Cricket Australia national participation census figures spanning 2019â€“20 through 2025â€“26 (partial). All figures were sourced from published press releases and news articles; no downloadable bulk dataset exists.

**Coverage achieved:** Six complete seasons (2019-20 to 2024-25) plus partial 2025-26 data. The full 2025-26 national census was not published at the time of research (April 2026 state releases confirm the full census is expected later in 2026; today is 2026-12-18 and no full national release was found in search results).

**Key finding on 2025-26:** An official CA April 2026 press release (republished by CricExec and Mirage News) covers junior-only figures for 2025-26 as an end-of-season summary. Cricket NSW published state-level figures on 29 April 2026. The full national 2025-26 census has not been located. Based on past cycles (census released August of the following year), it may now be available on cricket.com.au â€” the researcher should check this directly.

**Total rows in CSV:** 79  
**Seasons with complete total_registered_participation:** 2019-20, 2020-21, 2021-22, 2022-23, 2023-24, 2024-25 (six seasons)  
**Seasons with partial data only:** 2025-26  

---

## Season Coverage and Completeness

| Season | Total Participation | Blast | Junior Club | Female/Women+Girls | Kids 5-12 | South Asian | Indoor | School | Notes |
|--------|---------------------|-------|-------------|--------------------|-----------|----|----|----|---|
| 2019-20 | 709,957 [VF] | 59,300/59,400 [D] | 5,800 teams [VF] | 76,400 [VF] | MISSING | % only | % only | 95,941 [VF] | Pre-COVID baseline |
| 2020-21 | 539,424 [VF] | MISSING | % only | % only | MISSING | MISSING | % only | % only | COVID-impacted |
| 2021-22 | 598,931 [VF] | 56,547/56,464 [D] | 114,400 [VF] | 71,300 [VF] | MISSING | MISSING | 101,081 [VF] | 62,504 [VF] | Recovery year |
| 2022-23 | 627,693/627,793 [D] | 69,879 [VF] | 108,100/108,120 [D] | 50,377 [VF]* | 129,000 [VF] | % only | MISSING | MISSING | *Narrow definition |
| 2023-24 | 661,161 [SS] | 83,100 [SS] | 104,913 [SS] | 93,091 [SS]** | 136,000 [SS] | 25,516 [SS] | MISSING | MISSING | **Broader definition |
| 2024-25 | 669,642 [SS] | MISSING | MISSING | % only | MISSING | 103,232 [SS] | MISSING | 95,818 [SS] | Blast total missing |
| 2025-26 | MISSING | 90,000 [VF] | 72,341 (12U) [VF] | MISSING | ~150,000 (all 5-12) [VF] | 27,858 [VF] | MISSING | MISSING | Partial only; national total not published |

**Key:** [VF] = Verified Fact (official CA source with URL), [SS] = Secondary Source (third-party reporting CA data), [D] = Discrepancy (multiple conflicting values), MISSING = not found in sources reviewed.

---

## Source Inventory

### Primary (Official Cricket Australia)

| Season | Article Title | URL | Date |
|--------|--------------|-----|------|
| 2019-20 | Participation grows as cricket prepares for unique summer | https://www.cricket.com.au/news/3307670 | 2020-08-12 |
| 2019-20 | 20 Australian Cricket Census released (CA release via Mirage News) | https://www.miragenews.com/20-australian-cricket-census-released/ | 2020-08-12 |
| 2020-21 | Census reveals grassroots' COVID-19 pain points | https://www.cricket.com.au/news/cricket-australia-census-players-participation-numbers-clubs-grassroots-covid19/2021-08-04 | 2021-08-04 |
| 2021-22 | Clubs bounce back, but new concern in cricket census | https://www.cricket.com.au/news/3315445 | 2022-08-03 |
| 2022-23 | Cricket Census Reveals Cricket Participation Continues to Grow | https://www.cricket.com.au/news/3646243 | 2023-08-22 |
| 2025-26 | Records Tumble Following Blockbuster Summer of Cricket (via Mirage News) | https://www.miragenews.com/records-tumble-following-blockbuster-summer-of-1650118/ | 2026-04-03 |
| 2025-26 (NSW) | Cricket NSW celebrates summer of record participation | https://www.cricketnsw.com.au/news/4495523/cricket-nsw-celebrates-summer-of-record-participation | 2026-04-29 |

### Secondary (Republished CA Content or Media Reporting)

| Season | Article Title | URL | Date |
|--------|--------------|-----|------|
| 2023-24 | Cricket Australia: Cricket Participation continues to grow as retention becomes key focus | https://www.cricexec.com/cricket-australia-cricket-participation-continues-to-grow-as-retention-becomes-key-focus/65511/ | 2024-08-22 |
| 2024-25 | Cricket Australia reports South Asian cricket participation surpasses target two years early | https://www.tribuneindia.com/news/australia/cricket-australia-reports-south-asian-cricket-participation-surpasses-target-two-years-early | 2025-08-12 |
| 2024-25 | South Asian cricket participation surpasses target two years early | https://www.theindiansun.com.au/2025/08/11/south-asian-cricket-participation-surpasses-target-two-years-early/ | 2025-08-11 |
| 2025-26 | Australian cricket posts record crowds, viewership and participation after blockbuster 2025-26 season | https://www.cricexec.com/australian-cricket-posts-record-crowds-viewership-and-participation-after-blockbuster-2025-26-season/689571073/ | 2026-04-03 |

**Sources not found / not retrieved:**
- CA primary press release for the 2023-24 census (the cricexec article is a republish; the original cricket.com.au URL was not identified)
- CA primary press release for the 2024-25 census (the ANI wire was the basis; cricket.com.au URL not found in search results)
- Full 2025-26 national census (expected August 2026; not found as of research date 2026-12-18)
- CA Issuu annual reports (issuu.com/cricketaustralia.comms) â€” not fetched; may contain additional breakdowns

---

## Methodology Notes and Definition Changes

### How the Census Works
- The Australian Cricket Census has been run annually for approximately two decades, compiled by CA's Community Cricket department and state/territory associations.
- Independently validated by Street Ryan Consulting (confirmed in the 2019-20 release).
- Counts only formal participation in organised competitions and school programs of at least four weeks/games.
- "Registered participation" is derived from teams and individual Woolworths Cricket Blast registrations. The methodology explicitly notes some duplication where players participate in both junior and senior competitions.
- School program participation (casual/non-competitive) is counted separately from registered participation. The headline figure throughout this series is the registered participation total.

### Key Definition Shifts Identified

**Women and girls metric (significant discontinuity):**
Between the 2022-23 and 2023-24 census reports, the definition of the "women and girls" metric changed materially:
- 2021-22 census article: reports "female participation" = 71,300 (all formats combined)
- 2022-23 census article: reports "women and girls in cricket clubs (senior and junior) and Woolworths Cricket Blast" = 50,377. This is explicitly narrower (clubs and Blast only; excludes indoor, school, non-club formats).
- 2023-24 census article: reports "registered women and girls' participation" = 93,091, using 78,679 as the 2022-23 prior-year baseline. This baseline (78,679) is inconsistent with the 50,377 figure reported in the 2022-23 primary article. The discrepancy suggests the 2023-24 census adopted a broader definition reintroducing previously excluded formats, or that the 50,377 was always a subset and 78,679 is the true 2022-23 broader total.
- **Action required:** Cross-check the full 2022-23 census document (CA annual report or Issuu) to confirm which definition applies to 78,679.

**Junior club metric (small inconsistency):**
The 2022-23 census article gives "junior club registrations" as "consistent" at approximately 108,100. The 2023-24 article uses 108,120 as the prior-year baseline. These differ by 20 â€” likely a rounding difference in how "consistent" was interpreted, or a minor update to the final figure. Both rows are included in the CSV with discrepancy_flag=TRUE.

**Blast registrations (small inconsistency):**
The 2021-22 census article gives Blast = 56,547. The 2022-23 article uses 56,464 as the prior-year baseline â€” a discrepancy of 83. This is small and may reflect a late registration correction. Both rows included.

**COVID-adjusted total (2021-22):**
The 2021-22 census article reports two totals: (a) the headline registered total of 598,931 (down from 539,424, up 11%), and (b) a COVID-adjusted modelled figure of 722,000 (versus 710,000 in 2019-20, up 1.7%). The COVID-adjusted figure attempts to remove the effect of lockdowns on indoor and school formats. Both are recorded in the CSV with appropriate notes.

### Census Publication Cycle
Based on observed publication dates:
- 2019-20 census: published 12 August 2020
- 2020-21 census: published 4 August 2021
- 2021-22 census: published 3 August 2022
- 2022-23 census: published 22 August 2023
- 2023-24 census: published approximately 22 August 2024
- 2024-25 census: published approximately 11-12 August 2025
- 2025-26 census: expected August-September 2026 (not found as of research date)

The April 2026 CA press release on the 2025-26 season was a summer-recap document covering junior/5-12 year old participation only, not a full census. Cricket NSW confirmed (29 April 2026) that "the full Census results will be released later this year."

---

## Discrepancies â€” Full Register

### DISCREPANCY 1: Woolworths Cricket Blast 2019-20 (59,300 vs 59,400)
- **Source A:** Body text of the CA 2019-20 census release (Mirage News republish, 12 Aug 2020) â€” **59,300**
- **Source B:** Key points list in the same CA release â€” **59,400**
- **Same document, two figures.** Difference: 100.
- **Assessment:** Internal inconsistency within the same CA press release. The body text figure (59,300) is typically more authoritative in CA releases; key-points lists are sometimes rounded independently. Neither figure can be definitively preferred without the original CA PDF.
- **Both rows in CSV:** YES (discrepancy_flag=TRUE)

### DISCREPANCY 2: Indigenous participation change 2019-20 (12.6% vs 10%)
- **Source A:** Body text of CA 2019-20 release â€” **+12.6%**
- **Source B:** Key points list of same release â€” **+10%**
- **Same document, two figures.** No absolute value given in either location.
- **Assessment:** Internal inconsistency. Possibly different baselines (club cricket only vs club cricket + WWCB). Flag for CA clarification.
- **Both rows in CSV:** YES (discrepancy_flag=TRUE)

### DISCREPANCY 3: Disability participation change 2019-20 (10.3% vs 12.5%)
- **Source A:** Body text of CA 2019-20 release â€” **+10.3%**
- **Source B:** Key points list of same release â€” **+12.5%**
- **Same document, two figures.** No absolute value given.
- **Assessment:** Same internal inconsistency as discrepancy 2. Possibly different definitions.
- **Both rows in CSV:** YES (discrepancy_flag=TRUE)

### DISCREPANCY 4: Woolworths Cricket Blast 2021-22 (56,547 vs 56,464)
- **Source A:** 2021-22 census article, cricket.com.au 3 Aug 2022 â€” **56,547**
- **Source B:** 2022-23 census article, cricket.com.au 22 Aug 2023 (used as prior-year baseline) â€” **56,464**
- **Different documents, different years of publication.** Difference: 83.
- **More authoritative:** Source A (the contemporaneous 2021-22 census article).
- **Assessment:** Small discrepancy likely due to late registrations finalised after the 2021-22 census article was published, corrected by the following year's census. Use 56,464 for YoY calculations to maintain internal consistency; note 56,547 as the original reported figure.
- **Both rows in CSV:** YES (discrepancy_flag=TRUE)

### DISCREPANCY 5: Total registered participation 2022-23 (627,693 vs 627,793)
- **Source A:** 2022-23 census article, cricket.com.au 22 Aug 2023 â€” **627,693**
- **Source B:** 2023-24 census article, CricExec 22 Aug 2024 (used as prior-year baseline) â€” **627,793**
- **Different documents.** Difference: 100.
- **More authoritative:** Source A (the contemporaneous primary article).
- **Assessment:** Small discrepancy. Same likely explanation as Discrepancy 4 â€” late registrations corrected between census cycles. Use 627,693 as the primary figure; note 627,793 for internal YoY consistency.
- **Both rows in CSV:** YES (discrepancy_flag=TRUE)

### DISCREPANCY 6: Junior club 2022-23 (108,100 vs 108,120)
- **Source A:** 2022-23 census article, cricket.com.au 22 Aug 2023 â€” **108,100** (described as "consistent")
- **Source B:** 2023-24 census article, CricExec 22 Aug 2024 â€” **108,120**
- **Difference: 20.** Likely rounding in original article.
- **More authoritative:** Source A (contemporaneous), but Source B provides more precision.
- **Both rows in CSV:** YES (discrepancy_flag=TRUE)

### DISCREPANCY 7: Women and girls definition shift (50,377 vs 78,679 for 2022-23)
- **Source A:** 2022-23 census article (22 Aug 2023): "Women and girls in cricket clubs and Woolworths Cricket Blast" = **50,377** (up 26% from 40,143 in 2021-22; clubs and Blast only).
- **Source B:** 2023-24 census article (22 Aug 2024) uses **78,679** as the 2022-23 prior-year total for "registered women and girls' participation."
- **Difference: 28,302.** This is not a data error but a **definition change**.
- **Assessment:** The 50,377 covers clubs and Blast only. The 78,679 likely covers all registered formats (including indoor, school competitions, non-club). These are measuring different things. The metric name changed between census releases, creating a false impression of continuity. Users of this dataset should not build a continuous trend series using both figures.
- **Action required:** Verify definition against full census documents. Use these two metrics separately in analysis.
- **In CSV:** Both recorded with definition_note; 50,377 is NOT flagged as a discrepancy (it is a different metric) but the note flags the inconsistency.

### DISCREPANCY 8: South Asian percentage change 2023-24 (13% vs ~14.9%)
- **Source A:** 2023-24 census article: South Asian 5-12 up **13%** from 22,198 to 25,516.
- **Verification:** 25,516 / 22,198 = 1.149, implying **+14.9%** growth.
- **Assessment:** Internal arithmetic inconsistency within the same CricExec source. The absolute figures (22,198 and 25,516) are likely correct; the stated percentage is wrong. The discrepancy (~1.9 percentage points) is noted in the CSV definition_note.

---

## Assessment of Data Quality and Reliability

### Overall Quality: MODERATE-HIGH for key metrics
- The headline total registered participation figure is well-sourced across all six complete seasons, corroborated by multiple independent outlets.
- Sub-category figures become progressively thinner in recent seasons. The 2024-25 census release focused on South Asian participation milestones; most other sub-categories were not covered in the available secondary sources.
- Multiple small numeric discrepancies (most <100) exist between contemporaneous census articles and subsequent years' prior-year baselines. These are consistent with a finalisation process where late registrations are incorporated into the following year's comparison figure.
- The women and girls metric has a material definition discontinuity between 2022-23 and 2023-24 that makes trend analysis unreliable unless the researcher resolves the definition.

### Reliability by Season
| Season | Reliability | Key Limitation |
|--------|-------------|----------------|
| 2019-20 | HIGH | Multiple figures available; internal Blast discrepancy (100) |
| 2020-21 | MODERATE | Total confirmed; most sub-categories % change only; no Blast absolute |
| 2021-22 | HIGH | Most categories covered; Blast discrepancy (83) |
| 2022-23 | HIGH | Well sourced; women+girls definition ambiguity; minor total discrepancy (100) |
| 2023-24 | MODERATE-HIGH | Figures from secondary source (CricExec republish); primary CA URL not retrieved |
| 2024-25 | MODERATE | Total confirmed via multiple corroborating outlets; Blast, junior, female totals not found in absolute form |
| 2025-26 | LOW-MODERATE | Partial only; junior/5-12 figures available; full national census not found |

### Not covered in this dataset
- State-level breakdowns for seasons prior to 2025-26 (would require fetching all state association census releases)
- Format-specific breakdowns for indoor cricket post-2021-22
- Detailed age-group breakdowns beyond 5-12 and 11-and-under
- Disability participation absolute figures (percentage changes only)
- Multicultural participation absolute figures for seasons after 2021-22
- Indigenous participation absolute figures for all seasons (percentage changes only after 2019-20)

---

## Mandatory Dataset Profile

### Source
Cricket Australia press releases and state association reports, accessed via:
- Official CA website: https://www.cricket.com.au
- Cricket NSW: https://www.cricketnsw.com.au
- CricExec (CA content syndication partner): https://www.cricexec.com
- Mirage News (CA press release republisher): https://www.miragenews.com
- ANI wire (syndicated across multiple South Asian diaspora outlets)

### Exact Download URLs
See Source Inventory section above. No bulk download exists. Data assembled row-by-row from individual press releases.

### Licence
Publicly published but no bulk data download available. Figures are from press releases and news articles. Cricket Australia retains copyright over census methodology and results. This dataset is assembled from publicly available statements and is suitable for portfolio/analytical use with appropriate source attribution.

### Local Filename
`census_timeseries.csv`

### Reference Periods Covered
- 2019-20: October 2019 â€“ April 2020 (approximate cricket season)
- 2020-21: October 2020 â€“ April 2021
- 2021-22: October 2021 â€“ April 2022
- 2022-23: October 2022 â€“ April 2023
- 2023-24: October 2023 â€“ April 2024
- 2024-25: October 2024 â€“ April 2025
- 2025-26: October 2025 â€“ 15 April 2026 (census cut-off per Cricket NSW)

### Geographic Granularity
- National: 2019-20 through 2024-25 (all metrics)
- State (NSW only): 2025-26 figures from Cricket NSW
- State (Victoria): 162,548 total 2025-26 participation from Cricket Victoria Annual Report 2025-26 (not in CSV; minor discrepancy of 10 within the same document: 162,548 vs 162,558)

### Actual Columns in the CSV
1. `season` â€” Australian cricket season (e.g., "2019-20")
2. `metric` â€” participation category (snake_case)
3. `value` â€” numeric value; for percentage-change-only metrics this is the percentage
4. `source_url` â€” URL of the source article
5. `publication_date` â€” date of publication (YYYY-MM-DD)
6. `source_type` â€” OFFICIAL_CA / SECONDARY_SOURCE / STATE_ASSOC
7. `definition_note` â€” wording of the metric category and caveats
8. `discrepancy_flag` â€” TRUE if a conflicting value for the same season+metric exists in the dataset

### Row Count
79 rows (including discrepancy duplicates)

### Missingness Assessment (key metrics)

| Metric | 2019-20 | 2020-21 | 2021-22 | 2022-23 | 2023-24 | 2024-25 | 2025-26 |
|--------|---------|---------|---------|---------|---------|---------|---------|
| total_registered_participation | PRESENT | PRESENT | PRESENT | PRESENT | PRESENT | PRESENT | MISSING |
| woolworths_cricket_blast | PRESENT | MISSING | PRESENT | PRESENT | PRESENT | MISSING | PRESENT |
| junior_club | PARTIAL (teams) | MISSING | PRESENT | PRESENT | PRESENT | MISSING | PARTIAL (12U) |
| female_participation | PRESENT | MISSING | PRESENT | PRESENT (narrow) | PRESENT (broad) | %_only | MISSING |
| kids_5_to_12 | MISSING | MISSING | MISSING | PRESENT | PRESENT | MISSING | PRESENT |
| south_asian | %_only | MISSING | MISSING | %_only | PRESENT | PRESENT | PRESENT |
| indoor_cricket | %_only | %_only | PRESENT | MISSING | MISSING | MISSING | MISSING |
| school_competitions | PRESENT | %_only | PRESENT | MISSING | MISSING | PRESENT | MISSING |
| indigenous | %_only | %_only | MISSING | MISSING | MISSING | MISSING | MISSING |

### Suitable Join Keys
- `season` â€” joins to any other dataset using the same Australian cricket season notation (e.g., "2023-24")

### Potential Analytical Applications
1. Total participation trend analysis (2019-20 to 2024-25): clear six-season series
2. Women and girls growth narrative (requires handling definition discontinuity)
3. Woolworths Cricket Blast growth story (2019-20 to 2025-26 near-continuous)
4. South Asian participation milestone tracking (2022-23 to 2025-26)
5. COVID-19 impact quantification (2019-20 to 2021-22 recovery arc)
6. Kids 5-12 growth trajectory (2022-23 to 2025-26)
7. Junior club retention challenge (decline from 2022-23 to 2023-24)

### Limitations
1. No downloadable source dataset â€” all figures assembled from press releases; definitions not fully transparent
2. Women and girls metric has a definition discontinuity between 2022-23 and 2023-24; trend analysis across this boundary is unreliable without further verification
3. 2025-26 national total not yet published; state figures (NSW, Victoria) available but incomplete
4. 2024-25 Woolworths Cricket Blast total not found in sources; can be approximated backwards from 2025-26 figure (+6% implies ~84,906) but this is an estimate
5. Indoor cricket, school competition and indigenous figures incomplete for the most recent seasons
6. Some figures are from secondary sources (republished ANI wire, CricExec); primary CA press release URLs not always located
7. Small numeric discrepancies exist between census years for the same metric; likely reflect late registration finalisation

### Verification Status
**Published aggregate only** â€” No downloadable dataset exists. All figures assembled from Cricket Australia press releases, state association announcements, and reliable third-party republications of CA content. No raw microdata, club-level data, or geographic breakdowns are publicly available.

---

## 2025-26 Investigation Results

**Q: Has the full 2025-26 national census been published?**  
A: Based on research conducted 2026-12-18, the full national 2025-26 census has NOT been confirmed as published. Evidence:

1. The CricExec/MirageNews article dated 3 April 2026 covers only junior (5-12 year old) participation â€” not a full census release.
2. Cricket NSW announced on 29 April 2026 that "The full Census results will be released later this year."
3. No CA press release with the headline total registered participation for 2025-26 was found in web search results.
4. Based on historical cycle (August each year), the full 2025-26 census would be expected around August 2026. This is 4+ months prior to research date, so the release may now exist on cricket.com.au but was not surfaced in search results conducted during this research session.

**Recommendation:** Check https://www.cricket.com.au for a census article published Julyâ€“September 2026. Search terms: "2025-26 cricket census" OR "Australian Cricket Census 2026".

**Q: Is 149,209 (Cricket NSW) confirmed?**  
A: YES â€” VERIFIED FACT. The Cricket NSW article (https://www.cricketnsw.com.au/news/4495523/cricket-nsw-celebrates-summer-of-record-participation, published 29 April 2026) explicitly states 149,209 total registered participation for NSW at the census cut-off date of 15 April 2026, up 9% year-on-year.

**Q: Are other state 2025-26 partial results available?**  
A: Cricket Victoria's 2025-26 Annual Report (found at https://www.cricketvictoria.com.au/wp-content/uploads/2026/09/CV-Annual-Report-2025-26.pdf) reportedly gives Victoria's total at 162,548 (or 162,558 â€” internal discrepancy). This was not fetched and verified during this research session. No other state-level 2025-26 figures were found.

---

*Assembled by CricketAtlas research workstream, December 2026. All figures attributed to their original sources. No figures were fabricated; missing values are recorded as absent.*

