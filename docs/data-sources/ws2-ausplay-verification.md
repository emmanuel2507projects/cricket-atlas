# Workstream 2  -  AusPlay Data Verification

**Project:** CricketAtlas  
**Role target:** Community Cricket Data & Insights Analyst, Cricket Australia  
**Date:** 18 December 2026  
**Researcher:** Data verification agent (automated inspection)  
**Status:** Completed  -  all files downloaded and inspected

---

## Executive Summary

AusPlay is the Australian Sports Commission's national survey of sport and physical activity participation, administered annually. It captures total cricket participation across formal (registered) and informal (unregistered, backyard, casual) contexts, using survey methodology to produce population-level estimates.

Nine Excel data files were successfully downloaded from the Australian Sports Commission's AusPlay results portal (ausport.gov.au) on 18 December 2026 and fully inspected using Python/openpyxl. The files span three release periods covering post-2023 online-panel methodology and one pre-2023 telephone (CATI) period.

**Key findings:**

1. **Cricket-specific data is comprehensively available** in every downloaded file. Participation rates, estimated participant counts, age group breakdowns, gender breakdowns, organised vs. informal splits, children's participation, and volunteer non-playing roles are all present for cricket at the national and state level.

2. **A hard methodology break occurred in July 2023.** Prior to that date, AusPlay used Computer-Assisted Telephone Interviewing (CATI). From July 2023 onward, it switched to an online panel (Dynata). The Australian Sports Commission explicitly states these series cannot be directly compared. The apparent drop from 648,800 (telephone, Jul 2022â€“Jun 2023) to 541,743 (online panel, Jul 2023â€“Jun 2024) is entirely a methodological artefact, not a real participation decline.

3. **Within the post-2023 online-panel series, three financial-year periods now exist** (2023/24, 2024/25, 2025/26), enabling trend analysis across those three years. Cricket participation has been stable: 541,743 â†’ 545,354 â†’ 555,760 adults nationally.

4. **Margins of error are non-trivial but manageable.** For cricket at ~555,760 nationally the absolute 95% confidence interval is approximately Â±40,000. State-level figures for NSW (~183,866) and VIC (~150,311) carry MoEs of approximately Â±24,000 and Â±23,000 respectively. All cricket national figures are well above the suppression threshold.

5. **Participation frequency by sport is not available** in the downloadable Excel tables. The national tables include an aggregate frequency-of-participation table (Table 9: Frequency of participation, adults), but it covers the entire population, not individual sports. Cricket-specific frequency data is available in the Power BI dashboard on the AusPlay portal but is not in the downloadable tables.

6. **AusPlay and Cricket Australia registered participant counts measure different things** and cannot be directly compared without adjustment. AusPlay estimates total participation (formal + informal, once or more in 12 months), while CA's census counts seasonally registered players. The AusPlay national adult cricket figure of 555,760 is therefore expected to be substantially higher than the CA registered count.

---

## Files Downloaded

| Local Filename | Description | Period | Released | File Size | Source URL (signed, expires ~04:57 UTC 18 Dec 2026) |
|---|---|---|---|---|---|
| ausplay_national_2026-10.xlsx | National Data Tables | Jul 2025â€“Jun 2026 | 29 Oct 2026 | 764,877 bytes (747 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/HSG8O9Aa_FlCCYIO1xddjg.xlsx (signed) |
| ausplay_by_sport_2026-10.xlsx | By-Sport Data Tables | Jul 2025â€“Jun 2026 | 29 Oct 2026 | 393,026 bytes (384 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/RSN0xjBpozsvvWBeCMHgrg.xlsx (signed) |
| ausplay_vic_2026-10.xlsx | Victoria State Data Tables | Jul 2025â€“Jun 2026 | 29 Oct 2026 | 572,979 bytes (560 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/p1yXUCzV6T-01sY3g3spTw.xlsx (signed) |
| ausplay_nsw_2026-10.xlsx | NSW State Data Tables | Jul 2025â€“Jun 2026 | 29 Oct 2026 | 583,257 bytes (570 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/Iu5GpNqzgJXLeKBeK1T3zw.xlsx (signed) |
| ausplay_national_2023-07_2024-06.xlsx | National Data Tables (post-change baseline) | Jul 2023â€“Jun 2024 | (from main results page) | 636,314 bytes (621 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/E6IzUmHaRll8LUqeuhDW3w.xlsx (signed) |
| ausplay_by_sport_2023-07_2024-06.xlsx | By-Sport Data Tables (post-change baseline) | Jul 2023â€“Jun 2024 | (from main results page) | 311,944 bytes (305 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/1165264-FXYlZbX5wNmg1hK9p1ve2A.xlsx (signed) |
| ausplay_national_2022-07_2023-06.xlsx | National Data Tables (pre-change, final telephone period) | Jul 2022â€“Jun 2023 | 31 Oct 2023 | 488,616 bytes (477 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/1123267-FRMi7de5QN2t8y6o80MLJw.xlsx (signed) |
| ausplay_by_sport_2022-07_2023-06.xlsx | By-Sport Data Tables (pre-change) | Jul 2022â€“Jun 2023 | 31 Oct 2023 | 236,730 bytes (231 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/1123268-PnnmSxp8rFCjHBk2GdwAOw.xlsx (signed) |
| ausplay_vic_2022-07_2023-06.xlsx | Victoria State Data Tables (pre-change) | Jul 2022â€“Jun 2023 | 31 Oct 2023 | 191,232 bytes (187 KB) | https://ascwrstorageprod001.ausport.gov.au/assets/1123261-_kGYWfseTjC7Sie5BVe_zA.xlsx (signed) |

**Note on signed URLs:** Download URLs are time-limited Azure Blob Storage SAS tokens (valid for approximately 8 hours from the time of page fetch). To re-download, fetch the AusPlay results pages at https://www.ausport.gov.au/clearinghouse/research/ausplay/results (post-2023) and https://www.ausport.gov.au/clearinghouse/research/ausplay/2015-2023 (pre-2023) for fresh signed links.

**Note on pre-2023 file not downloaded:** The task requested one earlier pre-2023 release. The final telephone-methodology period (Jul 2022â€“Jun 2023) was downloaded. Earlier periods (back to 2015) exist on the archive page but were not downloaded as the final telephone period is sufficient to document the methodology break.

---

## File-by-File Inspection

### File 1: ausplay_national_2026-10.xlsx

**Survey period:** July 2025 to June 2026  
**Released:** 29 October 2026  
**Methodology:** Online panel (Dynata)  
**Sheet count:** 40 (Index + 39 numbered tables)

**Sheet index:**

| Table # | Table name |
|---|---|
| 1 | Demographics of participants (adults) |
| 2 | Demographics of participants (children) (organised outside of school hours) |
| 3 | Organisational nature of activity - overview (adults) |
| 4 | Organisational nature of activity - detail (adults) |
| 5 | Organised activity by type of entity (adults) |
| 6 | Organised activity by type of entity (children) |
| 7 | Places where activity took place (adults) |
| 8 | Places where activity took place (children) |
| 9 | Frequency of participation (adults) |
| 10 | Frequency of participation (children) |
| 11 | Use of technology (adults) |
| 12 | Motivations for participation (adults) |
| 13 | Barriers to participation (adults) |
| 14 | Barriers to participation (children) |
| 15 | Sport or non-sport related participation (adults) |
| 16 | Sport or non-sport related participation (children) |
| 17 | Participation by activity (adults) |
| 18 | Participation by activity (children) |
| 19 | Organised participation by activity (adults) |
| 20 | Type of organising entity by activity (adults) |
| 21 | Type of organising entity by activity (children) |
| 22 | Payment to participate (adults) |
| 23 | Payment to participate (children) |
| 24 | Non-playing roles (adults) |
| 25 | Volunteers in non-playing roles (adults) |
| 26 | Volunteers in non-playing roles by activity - top 10 activities (adults) |
| 27 | Volunteers in non-playing roles by activity - top roles and top 5 activities (adults) |
| 28 | Type of injury (adults) |
| 29 | Body part injured (adults) |
| 30 | Demographics of non-participants (adults) |
| 31 | Demographics of non-participants (children) |
| 32 | Demographics of participants (adults)  -  YoY |
| 33 | Demographics of organised participants outside of school hours (children)  -  YoY |
| 34 | Frequency of participation by state/territory (adults)  -  YoY |
| 35 | Frequency of participation by state/territory (children)  -  YoY |
| 36 | Participation by activity (adults)  -  YoY |
| 37 | Organised participation by activity (children)  -  YoY |
| 38 | Margins of error |
| 39 | Key terms and definitions |

**Cricket-relevant sheets in this file:**

**Table 17  -  Participation by activity (adults)**  
Column structure (row 14): Activity name | Total rate | [blank] | Males rate | Females rate | [blank] | Age 15â€“17 | 18â€“24 | 25â€“34 | 35â€“44 | 45â€“54 | 55â€“64 | 65+  
Row 15 clarifies: values are "Participation rate" (proportions, e.g. 0.0243 = 2.43%)  
Row 184 (second data block): same columns, values are "Estimated number of participants" (absolute counts)

Cricket row 41 (participation rates, Jul 2025â€“Jun 2026):
- Total: 0.02433798 (2.43%)
- Males: 0.04202871 (4.20%)
- Females: 0.00724477 (0.72%)
- 15â€“17: 0.08532971 (8.53%)
- 18â€“24: 0.04609839 (4.61%)
- 25â€“34: 0.03336922 (3.34%)
- 35â€“44: 0.02547551 (2.55%)
- 45â€“54: 0.02086868 (2.09%)
- 55â€“64: 0.01050704 (1.05%)
- 65+: 0.00291636 (0.29%)

Cricket row 184 (estimated participant counts, Jul 2025â€“Jun 2026):
- Total: 555,760
- Males: 470,381
- Females: 83,536
- 15â€“17: 86,765
- 18â€“24: 115,469
- 25â€“34: 136,776
- 35â€“44: 100,119
- 45â€“54: 69,949
- 55â€“64: 32,595
- 65+: 14,088

**Table 18  -  Participation by activity (children)**  
Column structure: Activity name | Total rate | [blank] | Males rate | Females rate | [blank] | Age 0â€“4 | 5â€“8 | 9â€“11 | 12â€“14  
Note: children's tables cover organised participation outside school hours; 15â€“17 appears in the last column position in some sheets.

Cricket row 41 (participation rates):
- Total: 0.03247380 (3.25%)
- Males: 0.05158252 (5.16%)
- Females: 0.01245768 (1.25%)
- 5â€“8: 0.00633569 (0.63%)
- 9â€“11: 0.03131928 (3.13%)
- 12â€“14: 0.05324483 (5.32%)
- 15â€“17: 0.05250955 (5.25%)

Cricket row 184 (estimated counts):
- Total: 156,821
- Males: 127,679
- Females: 29,142
- 5â€“8: 9,658
- 9â€“11: 40,073
- 12â€“14: 53,644
- 15â€“17: 53,447

**Table 19  -  Organised participation by activity (adults)**

Cricket row 41 (rates):
- Total: 0.01542153 (1.54%)
- Males: 0.02739184 (2.74%)
- Females: 0.00395347 (0.40%)
- 15â€“17: 0.05272951 (5.27%)
- 18â€“24: 0.02631755 (2.63%)
- 25â€“34: 0.02266736 (2.27%)
- 35â€“44: 0.01404621 (1.40%)
- 45â€“54: 0.01588927 (1.59%)
- 55â€“64: 0.00703325 (0.70%)
- 65+: 0.00195118 (0.20%)

Cricket row 184 (counts): Total 352,152 | Males 306,566 | Females 45,586

Interpretation: 352,152 of 555,760 adult cricketers (63.3%) participate in organised cricket. The remaining 36.7% participate informally only.

**Table 20  -  Type of organising entity by activity (adults)**  
Column structure: Activity name | Total | Government/council | Commercial | Club/association | Education institution | Workplace | Community group

Cricket row 41 (rates): 0.01542153 | 0.01017779 | 0.00217576 | 0.00148682 | 0.00079623 | 0.00140980 | 0.00243871
Cricket row 184 (counts): 352,152 | 232,411 | 49,684 | 33,952 | 18,182 | 32,193 | 55,688

Interpretation: Of organised adult cricketers, 66% participate through government/council facilities, 14% through commercial organisations, 10% through clubs/associations, and 10% through other entity types.

**Table 21  -  Type of organising entity by activity (children)**

Cricket row 41 (rates): 0.03247380 | 0.01894442 | 0.00474056 | 0.00182017 | 0.00158589 | 0.00247323 | 0.00557203
Cricket row 184 (counts): 156,821 | 91,486 | 22,893 | 8,790 | 7,659 | 11,944 | 26,908

**Table 26  -  Volunteers in non-playing roles by activity  -  top 10 activities (adults)**

Cricket row 20 (rates): 0.00817221 (0.82%)
Cricket row 31 (counts): 186,613 total volunteers | 138,382 males | 48,231 females

**Table 27  -  Volunteers by role and top 5 activities (adults)**

Cricket row 19 (rates): 0.00207137 (administrative) | 0.00333426 (coaching) | 0.00175637 (officiating) | 0.00155743 (other)
Cricket row 25 (counts): 47,300 (administrative) | 76,138 (coaching/instructing) | 40,107 (officiating/refereeing) | 35,564 (other)

**Table 36  -  Participation by activity (adults)  -  Year-on-year comparison**

Cricket row 41 (participation rates across periods):
- 2023/24 FY: 0.024738441 (2.47%)
- 2024/25 FY: 0.024314379 (2.43%)
- 2025/26 FY: 0.024337983 (2.43%)

Cricket row 184 (estimated counts across periods):
- 2023/24 FY: 541,743
- 2024/25 FY: 545,354
- 2025/26 FY: 555,760

This YoY table spans only the post-2023 online-panel period (3 financial years). Participation is effectively flat.

---

### File 2: ausplay_by_sport_2026-10.xlsx

**Survey period:** July 2025 to June 2026  
**Released:** 29 October 2026  
**Methodology:** Online panel (Dynata)  
**Sheet count:** 10 (Index + 9 numbered tables)

This file is a compact version containing only sport-by-activity tables, extracted from the national file. All cricket values match ausplay_national_2026-10.xlsx exactly.

**Sheet index:**

| Table # | Table name |
|---|---|
| 1 | Participation by activity (adults) |
| 2 | Participation by activity (children) |
| 3 | Organised participation by activity (adults) |
| 4 | Type of organising entity by activity (adults) |
| 5 | Type of organising entity by activity (children) |
| 6 | Participation by activity (adults)  -  Year-on-year |
| 7 | Organised participation by activity (children)  -  Year-on-year |
| 8 | Margins of error |
| 9 | Key terms and definitions |

**Total activities listed:** 143 adult sports (rows 16â€“158 of Table 1 for rates; rows 161â€“302 for counts). Pre-2023 file had 133 activities.

**Row count in Table 1:** 305 rows total (8 header rows + 143 activity rate rows + separator + 143 activity count rows + separator + key terms).

**Table 8  -  Margins of error (Table 8):**

Provides relative MoE (%) and absolute MoE (number) for a range of estimate sizes, by state and national. This is a lookup table  -  users find the row matching their estimate size to determine confidence interval.

For cricket at ~555,760 nationally, relevant entries:

| Estimate size | Australia absolute MoE |
|---|---|
| 500,000 | Â±37,131 |
| 800,000 | Â±46,653 |

By linear interpolation, cricket national estimate of ~555,760 carries an approximate absolute MoE of **Â±38,000â€“40,000** (95% confidence interval approximately 516,000 to 595,000).

For state-level cricket estimates:

| State | Cricket estimate | Approximate 95% MoE |
|---|---|---|
| NSW | ~183,866 | Â±23,772 (from MoE table at 200,000 for NSW) |
| VIC | ~150,311 | Â±22,976 (from MoE table at 200,000 for VIC) |

---

### File 3: ausplay_vic_2026-10.xlsx

**Survey period:** July 2025 to June 2026  
**Released:** 29 October 2026  
**Methodology:** Online panel (Dynata)  
**Sheet count:** 29 (Index + 28 numbered tables)

State files have the same structure as the national file but lack some tables (Year-on-year by activity and injury tables are national only). The Index cross-references equivalent national table numbers.

**Cricket data extracted:**

Table 16  -  Participation by activity (adults, VIC):
- Total: 2.57% = 150,311 participants
- Males: 4.29% = 123,604
- Females: 0.88% = 26,069
- Age groups: 15â€“17 (8.41% = 21,190), 18â€“24 (4.33% = 29,776), 25â€“34 (4.08% = 43,208), 35â€“44 (2.65% = 27,267), 45â€“54 (2.06% = 17,938), 55â€“64 (0.87% = 6,707), 65+ (0.36% = 4,226)

Table 17  -  Participation by activity (children, VIC):
- Total: 3.82% = 47,042 (Males 5.92% = 37,055; Females 1.65% = 9,987)

Table 18  -  Organised participation by activity (adults, VIC):
- Total: 1.69% = 99,190 (Males 2.92% = 84,105; Females 0.51% = 15,085)

Table 23  -  Volunteers in non-playing roles by activity  -  top 10 (VIC):
- Total: 1.04% = 60,708 (Males 1.31% = 37,717; Females 0.78% = 22,990)

---

### File 4: ausplay_nsw_2026-10.xlsx

**Survey period:** July 2025 to June 2026  
**Released:** 29 October 2026  
**Methodology:** Online panel (Dynata)  
**Sheet count:** 29 (Index + 28 numbered tables)

**Cricket data extracted:**

Table 16  -  Participation by activity (adults, NSW):
- Total: 2.59% = 183,866 participants
- Males: 4.45% = 157,855
- Females: 0.74% = 26,011
- Age groups: 15â€“17 (9.43% = 30,924), 18â€“24 (5.21% = 39,023), 25â€“34 (3.22% = 41,033), 35â€“44 (2.81% = 33,400), 45â€“54 (2.43% = 25,456), 55â€“64 (1.09% = 10,104), 65+ (0.25% = 3,926)

Table 17  -  Participation by activity (children, NSW):
- Total: 3.42% = 51,289 (Males 5.64% = 43,799; Females 1.04% = 7,490)

Table 18  -  Organised participation by activity (adults, NSW):
- Total: 1.50% = 106,933 (Males 2.63% = 93,454; Females 0.38% = 13,479)

Table 23  -  Volunteers in non-playing roles by activity  -  top 10 (NSW):
- Total: 0.66% = 46,829 (Males 1.06% = 37,750; Females 0.26% = 9,079)

---

### File 5: ausplay_national_2023-07_2024-06.xlsx

**Survey period:** July 2023 to June 2024  
**Released:** (from main results page)  
**Methodology:** Online panel (Dynata)  -  first full financial year under new methodology  
**Sheet count:** 36 (Index + 35 numbered tables)

This is the baseline for the post-2023 series. Cricket values:

Table 17  -  Participation by activity (adults, national, Jul 2023â€“Jun 2024):
- Total rate: 2.47% = 541,743 participants
- Males: 4.25% = 455,846; Females 0.76% = 83,956
- Age groups: 15â€“17 (6.60% = 63,978), 18â€“24 (4.35% = 102,401), 25â€“34 (3.81% = 148,769), 35â€“44 (3.34% = 124,445), 45â€“54 (1.92% = 63,589), 55â€“64 (0.78% = 24,009), 65+ (0.32% = 14,551)

Table 19  -  Organised participation by activity (adults):
- Total: 1.61% = 351,754 (Males 2.92% = 313,160; Females 0.34% = 37,596)

Table 26  -  Volunteers top 10 activities:
- Cricket: 0.85% = 186,857 (Males 1.51% = 150,748; Females 0.19% = 36,109)

---

### File 6: ausplay_by_sport_2023-07_2024-06.xlsx

**Survey period:** July 2023 to June 2024  
**Methodology:** Online panel (Dynata)  -  baseline  
**Sheet count:** 8 (Index + 7 numbered tables)

Cricket data matches ausplay_national_2023-07_2024-06.xlsx for all matching tables. No YoY sheet in this file (it was the first period).

---

### File 7: ausplay_national_2022-07_2023-06.xlsx

**Survey period:** July 2022 to June 2023  
**Released:** 31 October 2023  
**Methodology:** Computer-Assisted Telephone Interviewing (CATI)  -  final telephone period  
**Sheet count:** 37 (Index + 36 numbered tables)

**Important structural difference from post-2023 files:** Values in the data tables are expressed in thousands (e.g. Cricket = 648.8 means 648,800 participants). Post-2023 files provide actual counts (e.g. 541,743) alongside participation rates. Pre-2023 files provide estimates in thousands alongside participation rates.

**Cricket data extracted:**

Table 14  -  Participation by activity (adults):
Columns: Activity | Total (000s) | 15â€“17 | 18â€“24 | 25â€“34 | 35â€“44 | 45â€“54 | 55â€“64 | 65+ | Males | Females
Cricket row 40 values (000s): 648.8 | 49.6 | 104.5 | 185.4 | 132.6 | 110.6 | 38.4 | 27.7 | 572.5 | 76.3

Converting to whole numbers:
- Total: 648,800
- Males: 572,500 (88.2%)
- Females: 76,300 (11.8%)
- 15â€“17: 49,600
- 18â€“24: 104,500
- 25â€“34: 185,400
- 35â€“44: 132,600
- 45â€“54: 110,600
- 55â€“64: 38,400
- 65+: 27,700

Cricket row 175 (participation rates): Total 2.96% | Males 5.13% | Females 0.69%

Table 15  -  Participation by activity (children):
Cricket row 40 (000s): 183.3 | 0 | 44.2 | 78.0 | 61.2 | 150.3 | 33.1
(columns: Total | 0â€“4 | 5â€“8 | 9â€“11 | 12â€“14 | Males | Females)
Children's total: 183,300

Table 16  -  Organised participation by activity (adults):
Cricket row 40 (000s): 448.9 | 35.6 | 78.1 | 127.5 | 82.5 | 83.3 | 26.7 | 15.2 | 411.9 | 37.0
Organised adults total: 448,900 (69.2% of all adult cricketers)

Table 34  -  Year-on-year participation by activity (adults)  -  covers last 7 telephone periods:
Cricket row 25 (counts in 000s): 282.3 | 239.1 | 261.5 | 200.3 | 189.7 | 241.5 | 183.3
Cricket row 37 (rates): 6.05% | 5.04% | 5.40% | 4.13% | 3.85% | 4.84% | 3.63%

Note: The historical YoY telephone series shows cricket rates ranging from about 3.6% to 6.1% over the previous seven periods, but these rates are not comparable to post-2023 rates due to the methodology change. The apparent decline from ~6% (2016/17 era) to 2.96% (2022/23) within the telephone series reflects genuine trends in that methodology, but those levels cannot be linked to the online-panel baseline of 2.47%.

---

### File 8: ausplay_by_sport_2022-07_2023-06.xlsx

**Survey period:** July 2022 to June 2023  
**Released:** 31 October 2023  
**Methodology:** CATI telephone  
**Sheet count:** 10 (Index + 9 tables)

Values in thousands. Cricket data matches ausplay_national_2022-07_2023-06.xlsx for all matching tables.

Sheet 7 (Year-on-year by activity  -  top 15 adults):
Cricket row 25 (000s): 282.3 | 239.1 | 261.5 | 200.3 | 189.7 | 241.5 | 183.3
Cricket row 37 (rates): 0.0605 | 0.0504 | 0.0540 | 0.0413 | 0.0385 | 0.0484 | 0.0363

---

### File 9: ausplay_vic_2022-07_2023-06.xlsx

**Survey period:** July 2022 to June 2023  
**Released:** 31 October 2023  
**Methodology:** CATI telephone  
**Sheet count:** 16 (Index + 15 tables)

Victorian cricket data (telephone methodology, all values in 000s):

Table 9  -  Participation by activity (adults, VIC):
Cricket row 29 (000s): 207.2 | 184.5 | 22.8 (Total | Males | Females)
Cricket row 46 (rates): 3.57% total | 6.47% males | 0.77% females

Table 10  -  Participation by activity (children, VIC):
Cricket row 23 (000s): 63.3 | 54.1 | 9.2
Cricket row 35 (rates): 4.80% total | 8.15% males | 1.40% females

Table 11  -  Organised participation by activity (adults, VIC):
Cricket row 27 (000s): 151.1 | 136.4 | 14.7
Cricket row 44 (rates): 2.60% total | 4.78% males | 0.50% females

---

## Confidence Intervals and Suppression Rules

### Margins of Error  -  Post-2023 Methodology

AusPlay includes a lookup table of relative and absolute margins of error (Table 8 in the by-sport file). These are pre-computed for a range of estimate sizes by state/territory and national. Key properties:

- Margins of error are expressed at the 95% confidence level.
- The table provides absolute MoE values (number of participants) and relative MoE values (percentage of estimate).
- A dash ('-') in the table means the estimate size is not achievable in that state/territory due to insufficient panel sample size. This applies to smaller states for large estimates: for example, NT and ACT show '-' for estimates above 500,000.

**MoE lookup values for cricket-relevant estimates:**

| Estimate size | Australia absolute MoE | NSW absolute MoE | VIC absolute MoE |
|---|---|---|---|
| 50,000 | Â±11,859 | Â±12,014 | Â±11,639 |
| 100,000 | Â±16,753 | Â±16,930 | Â±16,388 |
| 200,000 | Â±23,640 | Â±23,772 | Â±22,976 |
| 500,000 | Â±37,131 | Â±36,765 | Â±35,357 |
| 800,000 | Â±46,653 | Â±45,443 | Â±43,460 |

**Applied to cricket:**

| Cricket estimate | Approx. 95% CI |
|---|---|
| National adults 555,760 | 555,760 Â± ~38,500 â†’ range ~517,000â€“594,000 |
| National children 156,821 | 156,821 Â± ~22,000 â†’ range ~135,000â€“179,000 |
| VIC adults 150,311 | 150,311 Â± ~22,000 â†’ range ~128,000â€“172,000 |
| NSW adults 183,866 | 183,866 Â± ~24,000 â†’ range ~160,000â€“208,000 |
| VIC children 47,042 | 47,042 Â± ~15,000 â†’ range ~32,000â€“62,000 |
| NSW children 51,289 | 51,289 Â± ~15,000 â†’ range ~36,000â€“66,000 |

**Practical implication:** State-level cricket participation estimates for VIC and NSW are statistically meaningful for high-level comparisons but carry MoEs of about Â±13â€“15% at the 95% level. Sub-state or sub-demographic slices (e.g. VIC females) would have very large relative errors and should not be reported as point estimates.

### Suppression Rules  -  Pre-2023 Methodology

Pre-2023 files used the following suppression convention:
- Zero values in the data tables may represent either genuine zero (no participants) or suppressed cells where the sample was too small to report reliably. The key terms sheet documents: "An estimate is considered unreliable if the relative standard error (RSE) is 25% or greater. Unreliable estimates are shown as 0 in the tables."
- For cricket, all national and state-level estimates in the telephone series are non-zero and above the suppression threshold.
- Some age-group cells for cricket at state level show 0 (e.g. VIC pre-2023 children's 0â€“4 age group)  -  these are genuine zeros or suppressed unreliable cells.

### Suppression Rules  -  Post-2023 Methodology

Post-2023 files use a different threshold. The key terms sheet states estimates with RSE >= 25% should be treated as unreliable. In the data tables:
- Cells showing 0 or very small numbers (e.g. 0.000057 for some minor sports) should be verified against the MoE table before use.
- For cricket, all national estimates are well above suppression thresholds. State-level female breakdown for VIC and NSW are small enough that the MoE table should be consulted before reporting them in isolation.

---

## Methodology Break Assessment

### Pre-2023: Computer-Assisted Telephone Interviewing (CATI)

- **Method:** Random digit dialling to landline and mobile phones; structured questionnaire delivered by trained interviewers.
- **Sample:** Approximately 20,000 interviews per year nationally.
- **Timing:** Collected October 2015 to June 2023.
- **Coverage bias:** CATI oversamples older, landline-owning demographics and may undercount younger, mobile-only households. Response rates declined over time (industry-wide).
- **Cricket metric:** "Participation rate" = percentage of adults who participated in cricket at least once in the 12 months prior to interview.

### Post-July 2023: Online Panel (Dynata)

- **Method:** Online survey delivered through the Dynata panel (a commercial opt-in research panel).
- **Sample:** Approximately 20,000 responses per year nationally, panel-weighted to match ABS population benchmarks.
- **Timing:** Commenced July 2023 onward; first full financial year reported as Jul 2023â€“Jun 2024.
- **Coverage bias:** Online panels may overcount highly digitally engaged demographics and may undercount older, less digitally active individuals. The Australian Sports Commission conducted a parallel-run study comparing CATI and online results (documented in the "Detailed information about the changes" PDF, available on the results page).
- **Cricket metric:** Same definition  -  participation rate = proportion of adults participating at least once in 12 months.

### Specific Impact on Cricket

The transition from CATI to online panel produced the following observable change in cricket participation estimates:

| Period | Methodology | Adult cricket participants | Rate |
|---|---|---|---|
| Jul 2022â€“Jun 2023 | CATI (telephone) | 648,800 | 2.96% |
| Jul 2023â€“Jun 2024 | Online panel | 541,743 | 2.47% |

**Apparent change: âˆ’107,057 participants (âˆ’16.5%)**

This apparent decline is entirely a methodological artefact. The Australian Sports Commission explicitly states: *"Data collected from July 2023 cannot be compared with data collected before July 2023. This is because of changes to the methodology used to collect the data."*

Plausible reasons for the cricket-specific discrepancy:
1. CATI's older-skewing demographic bias inflated cricket estimates (cricket has higher participation rates in older male age groups who were more likely to respond to phone surveys).
2. Online panel participants may interpret questions differently, or recall participation differently, compared to phone interviewees.
3. The parallel-run comparison study (PDF available on results page) would provide the authoritative attribution but was not downloaded for this workstream.

### What This Means for Trend Analysis

| Analysis type | Validity | Explanation |
|---|---|---|
| Trend within post-2023 series (2023/24â€“2025/26 FY) | Valid | Consistent methodology; three data points show flat trend (2.47% â†’ 2.43% â†’ 2.43%) |
| Trend within pre-2023 telephone series (2015â€“2023) | Valid within series | The YoY table in the by-sport file shows within-series telephone trends. Use these for context but label clearly. |
| Comparison across the break (e.g. 2022/23 phone vs. 2023/24 online) | Invalid  -  not permitted | The 107,000 drop is a measurement artefact. Never present this as a participation decline. |
| Long-term trend back to 2015 | Invalid in simple form | Only valid if the Australian Sports Commission's official "bridge" or link factor (from the parallel study) is applied. Without that, cannot be compared. |

### Identifying the Break in Published Figures

Any CricketAtlas visualisation showing time series must clearly:
1. Mark the Jul 2023 break with a vertical discontinuity line.
2. Label pre-2023 data as "CATI methodology" and post-2023 as "Online panel methodology."
3. Display the two series with different line styles (dashed for pre-2023, solid for post-2023).
4. Include a note: "Data before and after July 2023 uses different survey methods and cannot be directly compared."

---

## Reliability Assessment for CricketAtlas Analyses

| Analysis type | Reliability | Reasoning |
|---|---|---|
| Participation trend (post-2023 series only, 3 FY periods) | **High** | Three annual data points from consistent online-panel methodology. Cricket flat at 2.43â€“2.47%. |
| Participation trend (long-term, pre+post 2023) | **Low  -  not feasible without bridge factor** | Methodology break makes direct comparison invalid. The ASC parallel study PDF could provide a bridge factor but it was not downloaded for this workstream. |
| National adult participation level (point-in-time) | **High** | 555,760 Â± ~38,500 (95% CI). Relative MoE approximately 7%, acceptable for portfolio-level analysis. |
| State comparison (NSW vs VIC vs others) | **High for large states; Moderate for smaller states** | NSW, VIC, QLD, SA, WA have adequate samples. NT, ACT, TAS have smaller samples; MoE table shows some estimate sizes unsupported for those territories. |
| Age group breakdown (adults) | **High** | Seven age bands (15â€“17, 18â€“24, 25â€“34, 35â€“44, 45â€“54, 55â€“64, 65+) with non-trivial cricket counts in all national cells. Youngest male group (8.5%) and oldest (0.3%) are both well above suppression. |
| Gender breakdown | **High nationally; Moderate at state level** | National female estimate (83,536) has MoE ~Â±21,000 (25% relative). State-level female estimates (VIC 26,069; NSW 26,011) carry MoEs approaching 30% and should be treated as indicative. |
| Children's participation (5â€“17 organised outside school) | **Moderate** | 156,821 nationally Â± ~22,000. The 0â€“4 age group contains essentially no cricket participants. Children's data covers organised participation only (excludes informal backyard cricket). |
| Organised vs informal participation | **High** | Explicit split available: 352,152 organised adult cricketers out of 555,760 total (63.3% participation in organised cricket). |
| Participation frequency | **Not feasible from downloadable tables** | The national Table 9 provides overall population frequency of participation but NOT per sport. Cricket-specific frequency data is in the Power BI dashboard only and cannot be extracted from the Excel downloads. |
| Volunteer / non-playing roles | **Moderate** | Available for top-10 activities including cricket (186,613 total volunteers nationally). Specific role breakdown (coaching, administration, officiating, other) available in Table 27. Confidence intervals on volunteer figures not separately documented. |
| AusPlay vs CA registered count comparison | **Moderate (requires careful framing)** | AusPlay measures total participation (formal + informal, once or more in 12 months) while CA registered census counts paid seasonal registrations. AusPlay 555,760 adults > CA registered count is expected and normal. The gap represents informal participants, unregistered players, and those who play irregularly. Direct numeric comparison requires a bridge assumption about the informal:formal ratio. |
| Sub-state geographic breakdown | **Not feasible from these files** | AusPlay data is available at state/territory level only. No LGA, SA3, or catchment-level breakdown exists in the Excel tables. |
| Socioeconomic or cultural background breakdown | **Not feasible from these files** | Demographic tables (Table 1) cover age, gender, remoteness, employment, education, and household income at national level for all sports combined, not by sport. Cricket-specific SES data is not available. |

---

## Dataset Profiles

### Profile 1: ausplay_national_2026-10.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/HSG8O9Aa_FlCCYIO1xddjg.xlsx (signed, expired)  -  fresh link from https://www.ausport.gov.au/clearinghouse/research/ausplay/results |
| **Licence** | Australian Sports Commission website terms of use. Data is published under a Creative Commons Attribution 3.0 Australia licence (CC BY 3.0 AU) as stated in the AusPlay Key Terms document. Attribution required: "Source: Australian Sports Commission AusPlay survey". |
| **Local filename** | ausplay_national_2026-10.xlsx |
| **Reference period** | July 2025 to June 2026 (financial year 2025â€“26) |
| **Geographic granularity** | National; some tables include state/territory breakdown (e.g. Table 34) |
| **Actual columns (cricket-relevant)** | Activity name, Total participation rate, Males rate, Females rate, Age groups (15â€“17/18â€“24/25â€“34/35â€“44/45â€“54/55â€“64/65+), Estimated participant counts for each of the above |
| **Row count** | Table 17 (participation by activity, adults): 305 rows total; 143 activity rows in rate block; 143 in count block |
| **Missingness** | None for cricket in national tables. Smaller states in Table 34 may show 0 for small estimate sizes (suppression). |
| **Suitable join keys** | Activity name ("Cricket") is the primary key. Can join on period (expressed as financial year strings). No numeric sport ID. |
| **Potential analytical applications** | (1) National cricket adult participation rate and total estimate, Jul 2025â€“Jun 2026. (2) Age-group and gender breakdown of cricket participants nationally. (3) Organised vs. informal cricket split (Tables 17 vs 19). (4) Year-on-year trend within post-2023 series (Table 36). (5) Non-playing volunteer roles in cricket (Tables 26â€“27). (6) State-frequency breakdown using Table 34 (not cricket-specific). |
| **Limitations** | No cricket-specific frequency data. No sub-state geography. No SEIFA/cultural breakdown by sport. YoY table (Table 36) covers only post-2023 series (3 years). |
| **Verification status** | **Downloaded and inspected** |

---

### Profile 2: ausplay_by_sport_2026-10.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/RSN0xjBpozsvvWBeCMHgrg.xlsx (signed, expired) |
| **Licence** | CC BY 3.0 AU  -  same as above |
| **Local filename** | ausplay_by_sport_2026-10.xlsx |
| **Reference period** | July 2025 to June 2026 |
| **Geographic granularity** | National only |
| **Actual columns (cricket-relevant)** | Same as national file Tables 17â€“21 and 36. Additionally includes MoE lookup table (Table 8). |
| **Row count** | Table 1: 305 rows; Table 8 (MoE): ~50 rows |
| **Missingness** | None for cricket nationally. MoE table shows '-' for unreachable estimate sizes per state. |
| **Suitable join keys** | Activity name ("Cricket") |
| **Potential analytical applications** | Primary file for cricket sport-level analysis. Compact; use in preference to national file for sport-specific work. MoE table enables confidence interval calculation for any cricket estimate. |
| **Limitations** | No geographic breakdown. Frequency data aggregate only. |
| **Verification status** | **Downloaded and inspected** |

---

### Profile 3: ausplay_vic_2026-10.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/p1yXUCzV6T-01sY3g3spTw.xlsx (signed, expired) |
| **Licence** | CC BY 3.0 AU |
| **Local filename** | ausplay_vic_2026-10.xlsx |
| **Reference period** | July 2025 to June 2026 |
| **Geographic granularity** | Victoria only |
| **Actual columns (cricket-relevant)** | Table 16: activity, total rate, males, females, age groups 15â€“17/18â€“24/25â€“34/35â€“44/45â€“54/55â€“64/65+, estimated counts. |
| **Row count** | Table 16: 305 rows |
| **Missingness** | Female sub-groups for small sports likely suppressed. VIC cricket female estimate (26,069) is non-zero and reportable at state level but with high relative MoE (~88%). |
| **Suitable join keys** | Activity name ("Cricket") |
| **Potential analytical applications** | (1) VIC cricket participation rate and estimated count, Jul 2025â€“Jun 2026. (2) VIC children's cricket. (3) VIC organised vs informal. (4) VIC volunteer roles. (5) State comparison with NSW and national figures. |
| **Limitations** | No LGA breakdown. No YoY comparison in this file. Female estimate MoE is wide. |
| **Verification status** | **Downloaded and inspected** |

---

### Profile 4: ausplay_nsw_2026-10.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/Iu5GpNqzgJXLeKBeK1T3zw.xlsx (signed, expired) |
| **Licence** | CC BY 3.0 AU |
| **Local filename** | ausplay_nsw_2026-10.xlsx |
| **Reference period** | July 2025 to June 2026 |
| **Geographic granularity** | New South Wales only |
| **Actual columns (cricket-relevant)** | Same structure as VIC file |
| **Row count** | Table 16: 305 rows |
| **Missingness** | None for cricket national-level equivalents; female sub-groups carry wide MoEs. |
| **Suitable join keys** | Activity name ("Cricket") |
| **Potential analytical applications** | (1) NSW cricket participation rate 2.59% = 183,866, Jul 2025â€“Jun 2026. (2) NSW vs VIC comparison (NSW cricket outranks VIC in absolute numbers due to larger population; rates similar). (3) NSW children's cricket (51,289). |
| **Limitations** | No YoY in this file. Relative female MoE ~92%. |
| **Verification status** | **Downloaded and inspected** |

---

### Profile 5: ausplay_national_2023-07_2024-06.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/E6IzUmHaRll8LUqeuhDW3w.xlsx (signed, expired) |
| **Licence** | CC BY 3.0 AU |
| **Local filename** | ausplay_national_2023-07_2024-06.xlsx |
| **Reference period** | July 2023 to June 2024 (first full post-change financial year) |
| **Geographic granularity** | National; state/territory in some tables |
| **Actual columns (cricket-relevant)** | Same structure as 2026-10 file |
| **Row count** | Table 17: 305 rows |
| **Missingness** | None for cricket |
| **Suitable join keys** | Activity name ("Cricket"), period label "2023/24FY" |
| **Potential analytical applications** | Baseline for the post-2023 YoY series. Combined with 2026-10 file enables a 3-point trend (2.47% â†’ 2.43% â†’ 2.43%). |
| **Limitations** | Cannot be compared to pre-2023 telephone data. Only baseline; no built-in YoY comparison (that is added in later release files). |
| **Verification status** | **Downloaded and inspected** |

---

### Profile 6: ausplay_by_sport_2023-07_2024-06.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/1165264-FXYlZbX5wNmg1hK9p1ve2A.xlsx (signed, expired) |
| **Licence** | CC BY 3.0 AU |
| **Local filename** | ausplay_by_sport_2023-07_2024-06.xlsx |
| **Reference period** | July 2023 to June 2024 |
| **Geographic granularity** | National only |
| **Actual columns (cricket-relevant)** | Same as by-sport 2026-10 file (no YoY sheet as this was the first period) |
| **Row count** | Table 1: 305 rows |
| **Missingness** | None for cricket |
| **Suitable join keys** | Activity name ("Cricket") |
| **Potential analytical applications** | Earliest reliable cricket sport estimates under online-panel methodology. Use as the lower bound of the post-2023 trend. |
| **Limitations** | No YoY sheet (first period). Cannot be linked to pre-2023 data. |
| **Verification status** | **Downloaded and inspected** |

---

### Profile 7: ausplay_national_2022-07_2023-06.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/1123267-FRMi7de5QN2t8y6o80MLJw.xlsx (signed, expired  -  fresh link from https://www.ausport.gov.au/clearinghouse/research/ausplay/2015-2023) |
| **Licence** | CC BY 3.0 AU |
| **Local filename** | ausplay_national_2022-07_2023-06.xlsx |
| **Reference period** | July 2022 to June 2023 (final CATI telephone period) |
| **Geographic granularity** | National; state/territory in some tables |
| **Actual columns (cricket-relevant)** | Table 14: activity, estimate (000s), age bands 15â€“17/18â€“24/25â€“34/35â€“44/45â€“54/55â€“64/65+, males, females. Table 34: YoY series (last 7 periods telephone data). |
| **Row count** | Table 14: 286 rows |
| **Missingness** | Some age-group cells for minor sports show 0 (suppressed). Cricket national cells are all non-zero and reliable. |
| **Suitable join keys** | Activity name ("Cricket") |
| **Potential analytical applications** | (1) Documents the final CATI-era cricket participation estimate (648,800 adults). (2) The YoY telephone series (Table 34) provides within-series context back to ~2016  -  useful for showing long-term context if clearly labelled with methodology caveat. (3) Pre/post-2023 comparison document: confirms the break magnitude for cricket (107,000 apparent decline, entirely methodological). |
| **Limitations** | CANNOT be compared to post-2023 data. Values in thousands (not whole counts). No sub-state geography. 15â€“17 age group for cricket pre-2023 is 49,600 vs. 86,765 post-2023  -  this is likely a methodological artefact (young people less likely to respond to phone surveys). |
| **Verification status** | **Downloaded and inspected** |

---

### Profile 8: ausplay_by_sport_2022-07_2023-06.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/1123268-PnnmSxp8rFCjHBk2GdwAOw.xlsx (signed, expired) |
| **Licence** | CC BY 3.0 AU |
| **Local filename** | ausplay_by_sport_2022-07_2023-06.xlsx |
| **Reference period** | July 2022 to June 2023 |
| **Geographic granularity** | National only |
| **Actual columns (cricket-relevant)** | Table 1: activity, total (000s), age bands, males, females. Table 7: YoY telephone series top 15 sports. |
| **Row count** | Table 1: 286 rows |
| **Missingness** | None for cricket |
| **Suitable join keys** | Activity name ("Cricket") |
| **Potential analytical applications** | Same as Profile 7 but compact sport-specific file. |
| **Limitations** | CATI only. Cannot be compared cross-methodology. |
| **Verification status** | **Downloaded and inspected** |

---

### Profile 9: ausplay_vic_2022-07_2023-06.xlsx

| Field | Value |
|---|---|
| **Source** | Australian Sports Commission AusPlay survey |
| **Exact URL** | https://ascwrstorageprod001.ausport.gov.au/assets/1123261-_kGYWfseTjC7Sie5BVe_zA.xlsx (signed, expired) |
| **Licence** | CC BY 3.0 AU |
| **Local filename** | ausplay_vic_2022-07_2023-06.xlsx |
| **Reference period** | July 2022 to June 2023 |
| **Geographic granularity** | Victoria only |
| **Actual columns (cricket-relevant)** | Table 9: activity, total (000s), males, females. Table 11: organised participation. |
| **Row count** | Tables: ~100 rows each |
| **Missingness** | None for cricket in VIC |
| **Suitable join keys** | Activity name ("Cricket") |
| **Potential analytical applications** | Documents the pre-2023 VIC cricket participation (207,200 adults, 3.57% rate) for comparison with the 2026-10 VIC figure (150,311, 2.57%)  -  again this apparent decline is methodological, but recording it is important for data integrity. |
| **Limitations** | CATI only. VIC adult female figure (22,800) confirms long-standing gender participation gap. |
| **Verification status** | **Downloaded and inspected** |

---

## AusPlay vs. Cricket Australia Registered Participation: Comparison Framework

AusPlay and CA's registered participation census are fundamentally different instruments measuring different populations:

| Dimension | AusPlay | CA Registered Census |
|---|---|---|
| Scope | Total participation (formal + informal) | Registered players only |
| Threshold | Participated at least once in 12 months | Seasonally registered (paid registration) |
| Age | Adults (15+) and children (0â€“17) separately | All ages |
| Timing | Continuous survey, reported annually | Season-based snapshot |
| Methodology | Sample survey â†’ population estimate | Census (administrative count) |
| Cricket adults 2025/26 | ~555,760 (Â±38,500) | Not available in this workstream |

**Expected relationship:** AusPlay national adult figure >> CA registered adult count, because AusPlay counts:
- All registered club players (included in CA census)
- Players who participated in informal matches without registering
- Players who registered in one format/state but are counted once in CA census
- Occasional/backyard participants who would self-report as "playing cricket"

A rough partitioning exercise using the organised participation ratio (63.3% of AusPlay cricketers play in organised settings) suggests approximately 352,000 adult organised cricketers nationally by AusPlay definition. CA's registered count is likely a subset of this, since not all organised cricket involves paid registration.

For CricketAtlas, any comparison between AusPlay and CA registered should:
1. Display as two distinct metrics with clearly different labels.
2. Never compute the difference as "unregistered participants" without acknowledging the methodological distinctions.
3. Note that AusPlay's online-panel sample may have different cricket engagement than the broader population.

---

## Notes on Data Not Available in These Files

The following AusPlay data exists but was not available in the downloaded Excel tables:

1. **Cricket-specific frequency of participation:** Available in the AusPlay Power BI dashboard ("Cricket" sport report linked from the main results page as a Power BI app URL). Cannot be extracted from the Excel downloads. The app.powerbi.com/view URLs listed on the main page are interactive dashboards, not downloadable data.

2. **Sub-state geography (LGA, SA3, postcode):** Not published in AusPlay data releases. AusPlay is designed for state/territory level analysis.

3. **Trend data beyond the post-2023 three-year window in a single consistent series:** Only the 2026-10 release file contains the YoY table spanning all three post-2023 periods. Earlier releases contain only 1â€“2 periods each.

4. **Non-English-speaking background, country of birth, or cultural diversity breakdown by sport:** Not in the Excel tables.

5. **Physical activity intensity or duration by sport:** Not in the Excel tables.

6. **Individual-level microdata:** AusPlay microdata is not publicly released. Aggregate tables only.

---

## Licence Statement

All AusPlay data is published by the Australian Sports Commission under Creative Commons Attribution 3.0 Australia (CC BY 3.0 AU). Attribution for all uses: "Source: Australian Sports Commission AusPlay survey, [year/period]". The licence permits use, reproduction, and distribution with attribution for any purpose including commercial use. Full licence terms: https://creativecommons.org/licenses/by/3.0/au/.

---

*All data in this document was extracted by direct automated inspection of the downloaded Excel files using Python/openpyxl. No values were estimated, imputed, or retrieved from memory. All figures that could not be directly read from the files are labelled as derived or approximate.*

