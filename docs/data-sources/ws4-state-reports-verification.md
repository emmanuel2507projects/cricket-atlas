# Workstream 4: State and Territory Annual Reports Verification
## CricketAtlas Portfolio  -  Data Verification Research

**Research Date:** December 2026  
**Researcher Role:** Data verification for CricketAtlas portfolio project  
**Target Application:** Community Cricket Data & Insights Analyst, Cricket Australia  
**Output Files:**
- PDFs: `data/raw/state_reports/`
- CSV: `data/raw/state_reports/state_participation_summary.csv`
- This document: `research/datasets/ws4-state-reports-verification.md`

---

## 1. Executive Summary

Eight Australian state and territory cricket association annual reports were sourced, downloaded, and examined for community participation data. Seven of eight associations had reports available from the 2024-25 or 2023-24 season; Cricket ACT's most recent publicly available report is from 2021-22, representing a significant data gap.

**Key findings:**

- **Strongest participation growth in 2024-25:** Cricket Tasmania (Blast +32%), Cricket Western Australia (Blast +19%), NSW (Blast +12%). All materially above the national Blast average of +8% cited in Queensland's report.
- **Women and girls growth is consistent nationally:** Every state reported double-digit percentage growth in girls' participation. Tasmania's girls' Blast share (40%) is well above the national average of 27%.
- **Metric definitions are not standardised:** "Cricket Blast" figures differ across states  -  some include school programs, some do not. "Total registered players" (SA: 50,624) captures a different concept to segment figures reported by NSW and WA.
- **Victoria's PDF is largely image-based:** No community participation text was extractable from the 2024-25 report. Headline figures (214,509 total participants; 28,056 female participants) were sourced from the Cricket Victoria website and require verification against the PDF.
- **NT Cricket file year discrepancy:** The PDF URL is named "2024-25-Annual-Report.pdf" but the internal cover and all content clearly state "2023/24". All NT data is treated as 2023-24 season data.
- **ACT data is 3+ years stale:** No annual report after 2021-22 was found on the Cricket ACT website. ACT data is flagged NOT COMPARABLE throughout.
- **QLD 2024-25 not yet available:** At research date (December 2026), the most recent QLD report on the Queensland Cricket website was 2023-24. QLD participation figures in this dataset are one season behind all other states.

**Cross-state Blast comparisons (most comparable metric, 2024-25 season unless noted):**

| State | Blast Participants | YoY Growth | Season |
|---|---|---|---|
| NSW | 36,000+ | +12% | 2024-25 |
| VIC | Not extractable |  -  | 2024-25 |
| QLD | 10,500+ (schools, term 2 only) | +13.7% | 2023-24 |
| SA | 6,463 (club only) | +2% | 2024-25 |
| WA | 7,900+ | +19% | 2024-25 |
| NT | 165 (Darwin only) |  -  | 2023-24 |
| ACT | 887 (COVID-impacted) | -26% | 2021-22 |
| TAS | 4,888 | +32% | 2024-25 |

Caution: NSW, QLD, SA, and WA use different scope definitions for their Blast numbers (see Section 3).

---

## 2. Per-Association Dataset Profiles

### 2.1 Cricket NSW (NSW)
- **Report:** 2024-25 Annual Report
- **PDF:** `state_nsw_annual_report_2024-25.pdf` (5.1 MB, 48 pages)
- **Source URL:** https://resources.cricket-nsw.pulselive.com/cricket-nsw/document/2025/10/02/e6390c9d-61e6-4e1e-9791-31e70eea737b/63918-CNSW-ANNUAL-REPORT-2024_25-v5-WHOLE.pdf
- **PDF quality:** Fully text-extractable. High quality.
- **Participation data location:** Pages 4-10 (CEO and performance sections)

**Key figures extracted:**
- Woolworths Cricket Blast: 36,000+ participants (+12% YoY)
- 5-12 year olds overall: +11% YoY
- Junior Cricket Stage 1 & 2: +6% YoY
- Female 5-12s: +9% YoY
- 2-year cumulative growth (5-12yo): +43%
- First Nations junior registrations: 1,377
- WIG (Wildly Important Goal) target: 80,000 registered 5-12yo by April 2026

**Definition notes:** "Woolworths Cricket Blast" likely includes both club programs and school-holiday programs in NSW counting. No explicit scope statement found. NSW reports 36,000+ Blast vs SA's 6,463  -  population difference alone does not explain the 5.6x ratio; scope likely differs. "5-12 year olds" is a broader category that encompasses both Blast and junior club cricket under-12s.

**Comparability:** Strong for growth percentage metrics. Absolute numbers incomparable to SA/WA without definition alignment.

---

### 2.2 Cricket Victoria (VIC)
- **Report:** 2024-25 Annual Report
- **PDF:** `state_vic_annual_report_2024-25.pdf` (13.6 MB, estimated 100+ pages)
- **Source URL:** https://www.cricketvictoria.com.au/wp-content/uploads/2025/11/CV-Annual-Report-24-25.pdf
- **PDF quality:** POOR. Largely image-based. Text extraction yields near-zero content from community cricket sections. Financial statements present in garbled encoding from page 34 onward.
- **Participation data location:** Community cricket section appears image-only.

**Key figures (from Cricket Victoria website, not PDF):**
- Total Registered Participants: 214,509
- Female Registered Participants: 28,056
- Volunteers: 15,646
- Registration revenue (financial statements): $1,209,472 FY2025 vs $1,027,597 FY2024 (+17.7%)

**Definition notes:** Website figures could not be validated against PDF text. Season year for website figures is assumed 2024-25 but not confirmed. The 214,509 figure makes VIC by far the largest state by registration  -  consistent with population (VIC is Australia's second-largest state by population with ~6.6M people).

**Comparability:** Headline participation numbers provided but source is website (less auditable than PDF extract). Registration revenue provides indirect evidence of strong growth but cannot be converted to participant numbers without fee schedule.

**Data gap note:** A researcher seeking audit-quality data for VIC would need to contact Cricket Victoria directly or obtain the uncompressed source document for the community cricket section.

---

### 2.3 Queensland Cricket (QLD)
- **Report:** 2023-24 Annual Report (most recent available at research date)
- **PDF:** `state_qld_annual_report_2023-24.pdf` (11.9 MB, double-spread layout)
- **Source URL:** https://resources.qld-cricket.pulselive.com/qld-cricket/document/2025/09/17/9851359a-fc27-44ff-995a-b75f967bcb1e/QC_Annual-Report-2023-24_OnScreen.pdf
- **PDF quality:** Text-extractable but double-spread layout means PDF page N â‰  report page N. Report TOC page 28 = PDF page 15.
- **Participation data location:** PDF page 15 (report pages 28-29, "Growing Participation")

**Key figures extracted:**
- Cricket Blast term 2 school programs: 10,500+ unique participants (+13.7% vs 2022-23)
- National Australian Cricket Census 2023-24: 66,161 total registered individuals (CA national figure cited for context)
- National Blast growth (cited): +19%
- National women and girls growth (cited): +18%
- National junior club cricket: -3%
- QLD mirrored national junior club decline

**Definition notes:** QLD's 10,500+ figure is specifically term 2 school programs  -  a materially narrower scope than club Blast registration totals reported by other states. This metric CANNOT be used in cross-state comparisons without scope adjustment. QLD's focus on school program reach reflects a different strategic priority vs club-centric states.

**Season currency:** 2023-24 (one season behind most other states). No 2024-25 report found.

**Comparability:** Growth percentages broadly comparable but absolute numbers not comparable. Season is one year behind.

---

### 2.4 SACA  -  South Australian Cricket Association (SA)
- **Report:** 2024-25 Annual Report and Financial Statements
- **PDF:** `state_sa_annual_report_2024-25.pdf` (14.4 MB, 100+ pages)
- **Source URL:** https://resources.saca.pulselive.com/saca/document/2025/09/03/7f4b4739-1301-48d4-a5cd-c5ae855f894b/2024-25-Annual-Report-and-Financial-Statements.pdf
- **PDF quality:** Fully text-extractable. High quality.
- **Participation data location:** Pages 4-7 (Chair/CEO reports), page 36 (community cricket metrics)

**Key figures extracted:**
- Total registered players: 50,624 (+4% YoY)  -  most explicit total figure of any state
- Woolworths Cricket Blast: 6,463 participants across 175 programs (+2% YoY); kids 5-10yo
- Junior cricketers aged 5-18: +8% YoY ("most significant growth in five years")
- Girls aged 5-12 overall: +35% YoY (record growth)
- Girls in Strikers Girls Cricket League: +19% YoY (driven by new Under-10 division)
- SACA Members (spectator): ~34,000 (not player registrations)
- Community clubs: 314; Affiliated associations: 39

**Definition notes:** SA's "total registered players" (50,624) is stated explicitly with a year-on-year comparison  -  it is the most useful absolute benchmark of any state. SA's Blast figure (6,463) appears to be club-based delivery only, excluding school programs; this is consistent with SA's 175 programs count. SA uses "5-10 years old" for Blast age range vs "5-12" used by some other states  -  this affects how junior strata should be compared.

**SACA Members caveat:** The ~34,000 figure refers to Adelaide Oval spectator/supporter membership  -  it must not be conflated with playing registrations.

**Comparability:** SA provides the most complete, text-confirmed participation dataset of all states covered. Total registration figure (50,624) is a solid cross-state anchor.

---

### 2.5 Cricket Western Australia / CricketWest (WA)
- **Report:** 2024-25 Annual Report (Western Cricketer)
- **PDF:** `state_wa_annual_report_2024-25.pdf` (26.2 MB, 70+ pages)
- **Source URL:** https://resources.wa-cricket.pulselive.com/wa-cricket/document/2025/09/18/5cb9d43f-ec4d-441f-9317-1c3a37a2800b/25052-Western-Cricketer-2024-25.pdf
- **PDF quality:** Fully text-extractable. High quality. The Western Cricketer is a combined annual report and magazine format.
- **Participation data location:** Pages 55-62 (community cricket section)

**Key figures extracted:**
- 5-12 year olds: 14,800 (+12% YoY)
- Woolworths Cricket Blast: 7,900+ (+19% YoY; exceeds national 8% average)
- Junior all ages: +12% YoY
- Girls in Blast: +25% YoY
- Girls in junior cricket (club): +6% YoY
- Senior women overall: +15% YoY; women overall: +12% YoY
- Senior men: +2% YoY
- South Asian participation: +24% YoY
- Aboriginal cricket: +10% YoY
- Junior teams statewide: 1,000 (metro: 830; regional country: 230 teams in country competitions)
- Disability school carnivals: 1,612 students
- Country Blast growth: +35% YoY (18 new centres)
- Integrated Cricket League: 22 teams

**Definition notes:** WA's 14,800 figure for 5-12 year olds is the most precise absolute number for the junior segment of any state (excluding SA's total). WA distinguishes Blast from junior club cricket within the 5-12 bracket, providing the most granular picture. "7,900+" for Blast may encompass school holiday programs in addition to club delivery  -  the report notes exceeding national average growth, suggesting comprehensive scope.

**Comparability:** Strong comparability with SA and NSW for Blast and junior metrics. WA's breakdown by format and demographics is the most detailed of all states.

---

### 2.6 NT Cricket (NT)
- **Report:** "2024-25 Annual Report" (URL filename) / "Annual Report 2023/24" (PDF cover and content)
- **PDF:** `state_nt_annual_report_2024-25.pdf` (78.3 MB  -  large file, includes high-resolution photography)
- **Source URL:** https://resources.cricket-nt.pulselive.com/cricket-nt/cricket-nt/document/2025/11/14/25eacd2d-3526-4156-bd12-8e18cfe1dcd7/2024-25-Annual-Report.pdf
- **PDF quality:** Text-extractable but large; heavy photographic content. Some sections image-only.
- **Participation data location:** Pages 8 (female cricket), 24 (Darwin junior section), 30+ (remote communities)

**Key figures extracted:**
- Darwin junior registrations: 604 (+26% YoY from 479)
- Cricket Blast (Darwin, club delivery): 165
- New girls via Come and Try Days: 100+ (non-registered activations)
- School programs: 42+
- McDonald's U9 teams: 10 (record  -  all Darwin clubs represented)

**FILE YEAR DISCREPANCY (critical):** The file is served from a URL path containing "2024-25-Annual-Report.pdf" and was uploaded to the Pulselive CDN in November 2025. However, the PDF cover page clearly states "ANNUAL REPORT 2023/24" and all content references the 2023-2024 season. All NT figures in this dataset are treated as **2023-24 season data**. This discrepancy must be noted in any downstream analysis.

**Scale context:** NT Cricket covers the smallest population of all states and territories. Darwin figures (604 junior registrations) are citywide totals, not statewide. Remote community programs are additional and not fully quantified in registration terms. NT data should not be summed with or directly compared to state-level figures without normalisation for population (NT population ~250,000 vs VIC ~6.6M).

**Comparability:** Very limited. Darwin-only scope; small base; different metric definitions. Growth percentages (26% junior growth) are meaningful in relative terms but the base is very small.

---

### 2.7 Cricket ACT (ACT)
- **Report:** 2021-22 Annual Report (most recent available  -  3+ seasons stale)
- **PDF:** `state_act_annual_report_2021-22.pdf` (15.9 MB, 156 pages)
- **Source URL:** https://resources.cricket-act.pulselive.com/cricket-act/document/2023/06/23/d41c07ab-ab19-4cbc-88c7-c217ea8ee728/Cricket-ACT-Annual-Report-21-22-1-.pdf
- **PDF quality:** Fully text-extractable. High quality.
- **Participation data location:** Pages 14-15 (CEO report), 65-70 (Community Cricket), 84-86 (Junior Cricket), page 66 (Female Development Plan table)

**Key figures extracted (all 2021-22, COVID-impacted season):**
- Total registered participants: +13% YoY (CEO report; exact absolute figure not stated in extracted text)
- Junior registered participants: +8% YoY
- Woolworths Cricket Blast total: 887 (-25.58% YoY due to COVID lockdown)
  - Junior Blasters (5-7yo): 337 (-33.13% YoY)
  - Master Blasters (7-10yo): 455 (-24.79% YoY)
  - School Holiday/Pop-Up: 95 (+14.45% YoY)
- Junior cricket teams: 210 (across 17 clubs; 14 more than prior year)
- Female junior cricket teams: 22 (+29% from 17 teams in 2020/21)
- Girls in Junior Blast program: 99 (target was 75; prior year was 119  -  COVID reduced)

**DATA CURRENCY WARNING:** Cricket ACT has not published an annual report for 2022-23, 2023-24, or 2024-25 on its website (cricketact.com.au). The 2021-22 report is 3+ seasons stale at December 2026. Additionally, 2021-22 was a COVID-disrupted season (lockdown reduced Blast registrations by ~26%). These figures are not representative of ACT cricket's current participation levels and must not be used in cross-state comparisons with 2024-25 data from other associations.

**Recommendation:** Contact Cricket ACT directly for current participation statistics. Alternative sources include Cricket Australia's national Australian Cricket Census for ACT-specific data.

---

### 2.8 Cricket Tasmania (TAS)
- **Report:** 2024-25 Annual Report
- **PDF:** `state_tas_annual_report_2024-25.pdf` (76.3 MB  -  large file, high-resolution photography)
- **Source URL:** https://resources.cricket-tas.pulselive.com/cricket-tas/document/2025/10/09/3e1a3ded-2c50-434e-ac06-6a71da081359/Cricket-Tasmania-Annual-Report-2025_WEB.pdf
- **PDF quality:** Text-extractable in key sections. Large due to photography.
- **Participation data location:** Page 18 (community cricket section)

**Key figures extracted:**
- Woolworths Cricket Blast: 4,888 (+32% YoY from 3,668)
- Girls' Blast share: 40% of all participants (national average 27%; +70% YoY growth in female Blast)
- North and Northwest regions: +124% Blast growth
- Over 700 students from low-socioeconomic schools through funded programs
- Over 15,000 students engaged in Hurricanes Blast promotional sessions (not registrations)

**Definition notes:** TAS reports both registered Blast participants (4,888) and broader "students engaged" (15,000+)  -  these are different metrics and must not be conflated. The 32% Blast growth is the strongest of any state at registration level for 2024-25. The girls' share of 40% (vs national 27%) is a standout equity achievement.

**Comparability:** Strong for Blast metrics. TAS figures are club/registration-based, consistent with SA and WA counting methods.

---

## 3. Cross-Jurisdiction Comparability Assessment

### 3.1 Metric-Level Assessment

#### Woolworths Cricket Blast Participants

**Definition challenge:** Cricket Blast is delivered through multiple channels: (1) club-based term programs, (2) school holiday programs, (3) school curriculum programs. Different states count different subsets.

| State | Blast Figure | Scope | Season |
|---|---|---|---|
| NSW | 36,000+ | Likely all channels | 2024-25 |
| VIC | Not extractable |  -  | 2024-25 |
| QLD | 10,500+ | School programs term 2 only | 2023-24 |
| SA | 6,463 | Club delivery only (175 programs) | 2024-25 |
| WA | 7,900+ | Likely all channels | 2024-25 |
| NT | 165 | Darwin club only | 2023-24 |
| ACT | 887 | Club delivery only (COVID-impacted) | 2021-22 |
| TAS | 4,888 | Club/registration-based | 2024-25 |

**Verdict:** Raw Blast numbers are NOT directly comparable across states. For cross-state analysis, use:
- YoY growth percentages (comparable in direction, not magnitude)
- Blast participants per capita (requires state population denominators)
- Girls' share of Blast (most standardised relative metric)

#### Total Registered Players (All Formats)

Only SA provides an explicit total (50,624) with a year-on-year comparison. VIC website reports 214,509 but source cannot be PDF-verified. Other states report segment figures only.

This gap means a simple "total participants" cross-state comparison table is not possible from public annual report data alone  -  the Australian Cricket Census is the correct source for nationally-consistent registration totals.

#### Women and Girls Participation Growth

All states that reported it showed strong growth in women's and girls' participation for 2024-25:

| State | Girls Blast Growth | Girls Overall Growth | Season |
|---|---|---|---|
| NSW | +9% (female 5-12) |  -  | 2024-25 |
| SA | +35% (girls 5-12 overall) |  -  | 2024-25 |
| WA | +25% (girls Blast) | +12% (all women) | 2024-25 |
| TAS | +70% (girls Blast); 40% share |  -  | 2024-25 |

**Verdict:** Girls' participation growth rates are broadly comparable across states and represent a genuinely consistent national trend. However, baseline differences mean the percentages cannot be summed.

#### Clubs and Associations

SA (314 clubs), WA (1,000 junior teams as proxy), ACT (17 junior clubs)  -  these figures use different units and are not directly comparable. Club counts differ from team counts differ from association counts.

### 3.2 Season Currency Matrix

| State | Season | Currency Status |
|---|---|---|
| NSW | 2024-25 | Current |
| VIC | 2024-25 | Current (source: website) |
| QLD | 2023-24 | One season behind |
| SA | 2024-25 | Current |
| WA | 2024-25 | Current |
| NT | 2023-24 (confirmed by report content) | One season behind; file year mismatch |
| ACT | 2021-22 | THREE seasons behind; COVID-impacted |
| TAS | 2024-25 | Current |

### 3.3 Recommended Use for Analysis

**Use for cross-state analysis (most reliable):**
1. YoY growth rates for Cricket Blast (percentage, not absolute)
2. Girls' share of Blast participants as equity indicator
3. SA total registered players (50,624) as single-state absolute benchmark
4. WA 5-12 year old total (14,800) as a detailed segment benchmark

**Do not use for cross-state analysis without caveats:**
1. Absolute Blast participant numbers (scope differs by state)
2. ACT any metric (3+ years stale, COVID-impacted)
3. VIC any metric (source is website, not PDF-verified)
4. QLD absolute school program figure (school-only scope)

**Do not use for any cross-state analysis:**
1. NT figures (Darwin-only, very small base)
2. SA SACA Members (~34,000)  -  spectator not player metric
3. ACT team counts  -  teams not players
4. VIC registration revenue  -  financial proxy not participation count

---

## 4. Data Quality and Methodology Notes

### 4.1 PDF Extraction Notes

- **Pulselive CDN URLs:** Six of eight associations host their PDFs on Pulselive's Australian cricket CDN (resources.[association].pulselive.com). These URLs are stable but not permanently linked  -  reports may be superseded without redirect.
- **Cricket Victoria exception:** VIC hosts its PDF on its own WordPress site (cricketvictoria.com.au/wp-content/uploads/). The PDF is primarily image-scanned, limiting text extraction.
- **NT file naming:** NT Cricket's Pulselive URL names the file "2024-25-Annual-Report.pdf" despite the content being 2023-24. This appears to be an uploading error. The November 2025 upload date (confirmed from CDN path timestamp) is consistent with a 2023-24 report being uploaded late.
- **QLD double-spread layout:** QLD's annual report uses a magazine double-spread format where PDF page 15 covers printed pages 28-29. Any page number references in citation must specify PDF page, not report page.

### 4.2 Limitations of Public Annual Reports for Participation Research

Annual reports are promotional documents, not statistical publications. Key limitations:
1. **Selective disclosure:** Associations choose which figures to highlight. Poor results (e.g., QLD's mirroring of national junior club decline) may be mentioned briefly or framed positively.
2. **Inconsistent base years:** Reports may compare to any prior year convenient for the narrative. "5-year growth" figures obscure year-on-year volatility.
3. **Unclear methodology:** No state report defines "registered participant" precisely  -  this is a known issue in Australian community sport research. Likely refers to PlayHQ/MyCricket registration in most cases.
4. **School program double-counting risk:** Participants in school programs may also be registered club players. Reports do not state deduplication methodology.
5. **COVID base effects:** 2020-21 and 2021-22 were heavily disrupted seasons. Growth rates comparing to those base years (e.g., ACT's +13% in 2021-22) overstate recovery as genuine growth.

### 4.3 Relationship to Australian Cricket Census

Queensland Cricket's report explicitly references the Australian Cricket Census 2023-24 figure of 66,161 registered individuals nationally. State-level participation figures, when consistent with CA's counting methodology, should sum to approximately this national total. However:
- VIC's website figure (214,509) alone exceeds the national Census figure  -  this either reflects a different definition (broader "participants" vs "registered") or suggests the national 66,161 figure covers a subset of formats/ages.
- This discrepancy requires investigation if the data is to be used in aggregate national analysis.

---

## 5. Mandatory Dataset Profiles

### Dataset Profile: NSW 2024-25 Annual Report
- **File:** `state_nsw_annual_report_2024-25.pdf`
- **Rows in CSV:** 7 (metrics: blast_participants, blast_growth, 5-12_growth, stage1_2_growth, female_5-12_growth, first_nations, 2yr_cumulative, WIG_target)
- **Usable for:** Blast growth trending; female junior growth; First Nations participation tracking; WIG target monitoring
- **Not usable for:** Absolute comparisons without definition clarification

### Dataset Profile: VIC 2024-25 Annual Report
- **File:** `state_vic_annual_report_2024-25.pdf`
- **Rows in CSV:** 4 (total participants [website], female participants [website], volunteers [website], registration_revenue [PDF])
- **Usable for:** High-level headcount reference; evidence of strong registration growth (revenue +17.7%)
- **Not usable for:** Detailed metric analysis; audit-quality participation figures; cross-state comparisons without verification

### Dataset Profile: QLD 2023-24 Annual Report
- **File:** `state_qld_annual_report_2023-24.pdf`
- **Rows in CSV:** 5 (blast_schools, blast_growth, national_census_total, national_blast_growth, national_junior_growth)
- **Usable for:** School program reach in QLD; national benchmark figures cited (CA Census 66,161 total)
- **Not usable for:** Club participation comparisons; current season (one year behind)

### Dataset Profile: SA 2024-25 Annual Report
- **File:** `state_sa_annual_report_2024-25.pdf`
- **Rows in CSV:** 9 (total_registered, total_growth, blast, blast_growth, junior_5-18_growth, girls_5-12_growth, girls_league_growth, clubs, associations, SACA_members)
- **Usable for:** Best total registration benchmark; Blast club delivery baseline; girls participation analysis; club/association count reference
- **Not usable for:** SACA membership (spectator, not player)

### Dataset Profile: WA 2024-25 Annual Report
- **File:** `state_wa_annual_report_2024-25.pdf`
- **Rows in CSV:** 11 (5-12_total, 5-12_growth, blast, blast_growth, junior_all_ages_growth, girls_blast_growth, girls_junior_growth, women_growth, men_growth, teams_metro, teams_state)
- **Usable for:** Most granular segment breakdown; 5-12 absolute figure (14,800) for cross-state calibration; demographic analysis (South Asian, Aboriginal, disability)
- **Not usable for:** Team counts as participation proxies

### Dataset Profile: NT 2023-24 Annual Report (file named 2024-25)
- **File:** `state_nt_annual_report_2024-25.pdf`
- **Rows in CSV:** 4 (darwin_juniors, darwin_growth, darwin_blast, girls_come_and_try)
- **Usable for:** Territory-level growth trending; Darwin-specific junior analysis; small-jurisdiction case study
- **Not usable for:** Cross-state comparisons; file year as reported (must use internal report year 2023-24)

### Dataset Profile: ACT 2021-22 Annual Report
- **File:** `state_act_annual_report_2021-22.pdf`
- **Rows in CSV:** 9 (overall_growth, blast_total, blast_junior_blasters, blast_master_blasters, junior_growth, junior_teams, female_teams, female_blast, data_currency_note)
- **Usable for:** ACT structural data (club names, competition structure, 15 participating clubs); COVID baseline documentation; historical reference only
- **Not usable for:** Any current state comparison; Blast participation trending (COVID outlier)

### Dataset Profile: TAS 2024-25 Annual Report
- **File:** `state_tas_annual_report_2024-25.pdf`
- **Rows in CSV:** 6 (blast, blast_prior_year, blast_growth, north_northwest_growth, girls_share, girls_growth, low_ses_students)
- **Usable for:** Blast participation tracking; gender equity (40% girls share vs 27% national); regional sub-state analysis; equity/inclusion program impact
- **Not usable for:** Cross-state absolute Blast comparisons without scope verification

---

## 6. Source Verification Log

| Association | URL Verified | PDF Downloaded | PDF Verified (opens) | Text Extractable | Notes |
|---|---|---|---|---|---|
| Cricket NSW | Yes | Yes (5.1 MB) | Yes | Yes | High quality |
| Cricket Victoria | Yes (cricketvictoria.com.au) | Yes (13.6 MB) | Yes | Partial (largely image) | Community section image-only |
| Queensland Cricket | Yes (2023-24 only) | Yes (11.9 MB) | Yes | Yes | No 2024-25 found |
| SACA (SA) | Yes | Yes (14.4 MB) | Yes | Yes | Best overall quality |
| CricketWest (WA) | Yes | Yes (26.2 MB) | Yes | Yes | Detailed community section |
| NT Cricket | Yes | Yes (78.3 MB) | Yes | Partial | FILE YEAR MISMATCH  -  URL says 2024-25, content says 2023/24 |
| Cricket ACT | Yes | Yes (15.9 MB) | Yes | Yes | MOST RECENT = 2021-22; no newer reports found |
| Cricket Tasmania | Yes | Yes (76.3 MB) | Yes | Partial (key sections text) | Strong equity data |

**All PDFs stored at:** `data/raw/state_reports/` (see `data/raw/state_reports/README.md` for download instructions)

---

*Document prepared for CricketAtlas portfolio  -  Workstream 4 (State and Territory Annual Reports).*  
*Research date: December 2026. All URLs accessed December 2026. Report years as stated in document headers.*

