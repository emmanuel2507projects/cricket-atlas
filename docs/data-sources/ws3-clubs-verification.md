# Workstream 3  -  Club and Program Location Data: Verification Report

**Project:** Cricket Atlas portfolio  -  Community Cricket Data & Insights Analyst (Cricket Australia)  
**Date compiled:** 2026-12-18  
**Analyst:** Emmanuel  
**Status:** Research complete

---

## Executive Summary

**What is usable:**

| Dataset | Scope | Licence | Local file |
|---|---|---|---|
| OpenStreetMap (Overpass API) | National, all states | ODbL (open) | `osm_cricket_australia.json` |
| Victoria Sport & Recreation Facilities | Victoria only | CC BY 3.0 AU | `vic_sport_recreation_facilities.xlsx` |

Two openly licensed datasets were successfully downloaded and are suitable for a geographic accessibility analysis of cricket facility locations versus population.

**What is not usable (key findings):**

- **Play Cricket program finder (play.cricket.com.au):** Contains the most operationally relevant data (active clubs, programs, Cricket Blast sites), but it loads results dynamically via JavaScript and no static export is available. The robots.txt permits crawling but the Terms of Service are not publicly published (404 on attempt to retrieve them). Bulk automated export is therefore not permitted without explicit CA consent.
- **State association club directories (all 8 states/territories):** None of the eight state associations (Cricket NSW, Cricket Victoria, QLD Cricket, SACA, WA Cricket, NT Cricket, Cricket ACT, Cricket Tasmania) publish a standalone public club directory with location data. All defer to play.cricket.com.au for the program/club finder function.
- **Cricket Australia website (cricket.com.au):** No club finder tool found. The cricket.com.au/find-a-club URL returns 404.
- **Data.gov.au (national government data portal):** No national cricket club location dataset exists. The API returned 51 results for "cricket" but none are club directories. Relevant sport facility datasets exist at the LGA and state level (see below), and are open-licensed where available.

**Feasibility of geographic accessibility analysis:**

A geographic accessibility analysis (cricket facility locations vs. population/demographic data) is **feasible with meaningful coverage** using the two downloaded datasets as a base, supplemented by additional LGA-level open data from data.gov.au. Coverage is best for Victoria and adequate for other states via OSM. The absence of a national CA club register with active program information is the primary data gap.

---

## Source-by-Source Assessment

### 1. Play Cricket Public Program Finder

**URL:** https://play.cricket.com.au/program-finder  
**Purpose:** Cricket Australia's national program and club finder for community cricket.

**Accessibility:**
- The page is publicly accessible without login.
- Content is rendered dynamically by JavaScript (React/SPA); the static HTML contains only the page shell with filter labels (Location, Ways to Play, Open for registration, List/Map View). No club names, suburbs, postcodes, or coordinates appear in the initial page source.
- The sitemap (https://play.cricket.com.au/sitemap/pages.xml) lists ~130 pages. There is a single `/program-finder` entry. No individual club or program detail pages are listed (suggesting results are dynamically loaded via an undocumented API endpoint).
- The `/club` page returns 404.

**robots.txt (play.cricket.com.au/robots.txt):**
```
User-agent: *
Disallow:

Sitemap: https://play.cricket.com.au/sitemap
```
robots.txt permits crawling of all paths. However, robots.txt permissiveness does not constitute permission for bulk data extraction or redistribution.

**Terms of Service:** play.cricket.com.au/terms-and-conditions returns 404. No ToS was accessible at the time of investigation.

**Fields available (inferred from UI):** Program/club name, location (suburb or postcode for search), program type (Woolworths Cricket Blast, Smash Series, Junior Club Cricket, Senior Club Cricket, Women and Girls, For All Abilities), registration status, map pin location.

**Licence:** No licence stated for data. Cricket Australia holds copyright over its website content.

**Usability assessment:** The data is operationally the most relevant (active programs, current registration status), but is not available for bulk export without explicit CA permission or an official data partnership. Contact Cricket Australia's data team for a formal data access arrangement. **Do not scrape.**

**Verification status:** Accessible but uninspected (dynamic content; no bulk export available)

---

### 2. Cricket Australia  -  cricket.com.au

**URL:** https://www.cricket.com.au  
**robots.txt:** `User-agent: * / Disallow:` (all paths crawlable)

**Club finder:** No standalone club finder was found on cricket.com.au. The URL cricket.com.au/find-a-club returns 404. The cricket.com.au/play URL also returns 404.

**Terms/Privacy:** Privacy policy (last updated August 2019) focuses on personal information and does not address automated access or data redistribution. A separate Terms & Conditions page is referenced but was not accessible during this investigation.

**Verification status:** Accessible; no club directory found.

---

### 3. State Association Club Directories

Investigation covered all eight state/territory associations. Summary:

| Association | URL | Club Directory? | Defers to |
|---|---|---|---|
| Cricket NSW | cricketnsw.com.au | None found | play.cricket.com.au |
| Cricket Victoria | cricketvictoria.com.au | None found (regional contacts map only) | play.cricket.com.au / PlayHQ |
| Queensland Cricket | qldcricket.com.au | None found | play.cricket.com.au |
| SACA (SA) | saca.com.au | None found (club support resources only) | play.cricket.com.au |
| WA Cricket | wacricket.com.au | None found (links to play.cricket.com.au) | play.cricket.com.au |
| NT Cricket | ntcricket.com.au | Partial  -  club names by region, with links to Facebook/club websites. No addresses. | play.cricket.com.au program finder |
| Cricket ACT | cricketact.com.au | None found | play.cricket.com.au |
| Cricket Tasmania | crickettas.com.au | None found | play.cricket.com.au |

**Common pattern:** State associations use CA's Play Cricket / PlayHQ platform as the authoritative club and registration management system. Their own websites do not duplicate this as a public directory.

**Verification status:** All accessible; no downloadable club directory at any state association.

---

### 4. OpenStreetMap (Overpass API)

**Licence:** Open Data Commons Open Database Licence (ODbL v1.0)  
**Attribution required:** "Â© OpenStreetMap contributors"  -  see https://www.openstreetmap.org/copyright  
**Share-alike:** Derivative databases must also be released under ODbL.

**Query used:**
```
[out:json][timeout:120];
area["name"="Australia"]["admin_level"="2"]->.a;
(
  nwr["sport"="cricket"](area.a);
);
out center;
```

**API endpoint used:** https://maps.mail.ru/osm/tools/overpass/api/interpreter  
(Main Overpass API server at overpass-api.de was at capacity; this mirror returned the same ODbL-licensed OSM data.)

**Query date:** 2026-12-18  
**Local file:** `data/raw/clubs/osm_cricket_australia.json`

#### Dataset Profile

| Field | Value |
|---|---|
| Source | OpenStreetMap via Overpass API |
| URL | https://overpass-api.de/api/interpreter |
| Licence | ODbL v1.0 |
| Local filename | `osm_cricket_australia.json` |
| Reference date | 2026-12-18 (live OSM snapshot) |
| Geographic granularity | Point (node), polygon centroid (way/relation center) |
| Total elements | 6,602 |
| Element types | node: 136, way: 6,460, relation: 6 |

**Fields available in OSM elements:**
- `type`: node / way / relation
- `id`: OSM element ID (stable unique key)
- `lat`, `lon` (nodes) or `center.lat`, `center.lon` (ways/relations): 100% populated
- `tags.sport`: "cricket" (all elements, by query design)
- `tags.leisure`: 98.3% populated (pitch, practice_pitch, sports_centre, park, batting_cage, stadium, etc.)
- `tags.name`: 16.3% populated (1,075 of 6,602)
- `tags.addr:suburb`: 0.4% populated (26 elements)
- `tags.addr:postcode`: 0.4% populated (24 elements)
- `tags.surface`: 33.3% populated (2,196 elements: grass, artificial turf, etc.)
- `tags.lit`: 20.3% populated (lighting yes/no)
- `tags.access`: 4.6% populated (public, private, etc.)
- `tags.club`: 0.9% (61 elements with cricket club name as tag)

**Geographic distribution (approximate):**

| State | Elements | % of total |
|---|---|---|
| VIC | 2,307 | 34.9% |
| NSW | 1,895 | 28.7% |
| QLD | 897 | 13.6% |
| SA | 609 | 9.2% |
| WA | 543 | 8.2% |
| TAS | 176 | 2.7% |
| ACT | 127 | 1.9% |
| NT | 41 | 0.6% |
| Other/offshore | 7 | 0.1% |

**Coordinate range:** Lat -43.33 to -10.43, Lon 105.68 to 167.96 (includes Christmas Island, Cocos Islands, and Norfolk Island which sit at extreme lon values)

**Data quality notes:**
- 83.7% of elements have no `name` tag. These represent physical cricket pitches/ovals mapped from aerial imagery or government data imports, not necessarily named clubs.
- Address fields (addr:suburb, addr:postcode) are sparsely populated (< 1%). Geographic joins to suburb/postcode boundaries must use spatial methods (point-in-polygon), not name matching.
- The vast majority of elements (96.8%) are of type `way` (polygon boundaries). The `out center` clause returns a centroid coordinate for each polygon, so all 6,602 elements have usable point coordinates.
- VIC and NSW are over-represented relative to their share of Australian population; this may reflect higher OSM contributor activity in those states rather than a genuine difference in facility density.
- Many entries are cricket pitches within multi-sport parks (e.g., ovals that also host Australian Rules Football). They represent physical playing surfaces, not clubs or organisations.
- No information on program offerings, club registration status, or age groups is available from OSM.

**Suitable join keys:** Latitude/longitude (spatial join to postcode boundaries, SA2 boundaries, or other geographic units).

**Potential analytical applications:**
- Geographic distribution of cricket facilities nationwide
- Distance/travel time from residential areas to nearest cricket facility
- Accessibility analysis (facilities per capita by SA2 or LGA)
- Identifying geographic deserts (areas > X km from a cricket facility)
- Comparing facility density with demographic data (age, income, SEIFA)

**Limitations:**
- Coverage is a function of volunteer OSM mapping effort, not exhaustive ground-truth
- No data on club activity, program type, or registration
- Cannot distinguish active clubs from disused pitches
- No temporal data on when facilities were added or last verified
- Address fields too sparse for non-spatial joins

**Verification status:** Downloaded and inspected

---

### 5. Data.gov.au and Open Government Portals

**Portal URL:** https://data.gov.au  
**Portal licence:** Â© Commonwealth of Australia, CC BY 4.0 (for portal website content; individual dataset licences vary)

**Search results for "cricket" (via CKAN API):** 51 datasets total. Key findings:

**Nationally relevant (no national cricket club register exists):**
- No dataset provides a national cricket club register with addresses or coordinates.
- The search returns annual reports of Sydney Cricket and Sports Ground Trust (5 items), individual LGA cricket oval datasets, historical publications, and unrelated ANIC insect collection data (cave crickets).

**Useful LGA-level cricket facility datasets:**

| Dataset | Publisher | Licence | Coverage |
|---|---|---|---|
| Surf Coast Shire Cricket Ovals | Surf Coast Shire Council (VIC) | CC BY 3.0 AU | Local |
| Cricket Ovals  -  City of Greater Geelong | City of Greater Geelong (VIC) | CC BY 3.0 AU | Local |
| Melton Cricket Wickets | Melton City Council (VIC) | CC BY 2.5 AU | Local |
| Park Land Sporting Facilities (inc. cricket) | City of Adelaide | CC BY 3.0 AU | Local |
| Joondalup Facilities / Assets (inc. cricket pitches) | City of Joondalup (WA) | Not specified | Local |
| Ballarat Sports Grounds | City of Ballarat (VIC) | CC BY 3.0 AU | Local |
| Cornelian Bay Oval | City of Hobart | Other | Local |

**State-level sport facility datasets (broader, include cricket as one sport):**

| Dataset | Publisher | Licence | Coverage |
|---|---|---|---|
| Sport and Recreational Facilities list | Dept. of Jobs, Skills, Industry and Regions (VIC) | CC BY 3.0 AU | Victoria-wide; downloaded |
| Victoria Sport and Recreation Facility Locations 2015-2016 | Dept. of Health and Human Services (VIC) | CC BY 4.0 | Victoria; hosted via AURIN |
| Tasmania Sport & Recreation Facility Locations  -  2015 | Dept. of Primary Industries, Parks, Water and Env (TAS) | CC BY 3.0 AU | Tasmania |
| Brisbane Sport and Recreation Facility Locations (Point) 2015 | Brisbane City Council | CC BY 4.0 | Brisbane only |
| Sport and Recreational Facilities list (Victoria) | City of Casey (VIC) | Other (Open) | LGA level |

**AusPlay (Australian Sports Commission):**
- National sport participation survey. Covers cricket participation rates at national and state/territory level.
- Not a facility location dataset but useful for participation trend analysis.
- Licence conditions not confirmed in this investigation; check https://www.ausport.gov.au/ausplay.
- Not downloaded (no bulk facility location data).

**Verification status (data.gov.au):** Accessible (CKAN API functional). No national cricket club location dataset found. State and LGA datasets available with open licences.

---

### 6. Victoria Sport and Recreational Facilities List (Downloaded)

This dataset is the most significant state-level open dataset found and was downloaded for analysis.

**Source:** Department of Jobs, Skills, Industry and Regions (Victoria)  
**URL:** https://discover.data.vic.gov.au/dataset/e6db797e-3801-4cfa-bf02-82350d0f722d  
**Direct download:** https://discover.data.vic.gov.au/dataset/e6db797e-3801-4cfa-bf02-82350d0f722d/resource/bfff5fff-9c74-4671-8396-43f793613b70/download/srv_ifmd_all-facilities.xlsx

#### Dataset Profile

| Field | Value |
|---|---|
| Source | Dept. of Jobs, Skills, Industry and Regions, Victoria |
| URL | https://discover.data.vic.gov.au/dataset/e6db797e-3801-4cfa-bf02-82350d0f722d |
| Licence | Creative Commons Attribution 3.0 Australia |
| Local filename | `vic_sport_recreation_facilities.xlsx` |
| Reference date | Resource created 2020-08-28; metadata modified 2025-06-26 (via data.gov.au harvest) |
| Geographic granularity | Point (latitude/longitude per facility) |
| Total rows (all sports) | 9,590 |
| Cricket rows | 1,624 |
| Unique cricket facilities | 1,450 (facility names; some facilities have multiple sport rows) |

**Columns (31):**
`Facility ID`, `LGA Name`, `Facility Name`, `Facility_AutoNumber`, `Street #`, `Street Name`, `Street Type`, `Suburb/Town`, `Pcode`, `Melway Ref`, `VicRoads Ref`, `Latitude`, `Longitude`, `Facility Ownership`, `Facility Purpose`, `Facility Category`, `CFA Safer Place?`, `Access_`, `FaciltySportPlayedID`, `Facility ID` (duplicate), `Sports Played`, `Number of Field/Courts`, `Field/Surface Type`, `Age of Facility`, `Condition of Facility`, `Facility Upgrade Age`, `Changerooms`, `Facility Features`, `Spectator numbers for seating/shelter`, `FullAddress`, `MelwaysVicRoadsRef`

**Cricket subset  -  field completeness:**
- Latitude: 99.7% populated (1,619/1,624; 5 missing)
- Suburb/Town: 100% (all rows)
- Postcode: 97.8% (1,588/1,624; 36 missing)
- LGA Name: populated for most rows
- Facility Ownership: partially populated
- Surface Type: very well populated (see below)

**Cricket surface types:**

| Surface | Count |
|---|---|
| Synthetic Pitch | 997 |
| Turf Pitch | 471 |
| Concrete Pitch | 39 |
| Artificial Turf | 5 |
| Mixed/other | 12 |
| Indoor (wooden flooring etc.) | ~39 (Cricket Indoor rows) |

**Cricket sub-types:**
- Cricket (outdoor): 1,585 rows
- Cricket (Indoor): 39 rows

**Missingness and duplicates:**
- 5 rows missing latitude (0.3%)
- 36 rows missing postcode (2.2%)
- Rows are one row per facility-per-sport (a facility with multiple sports appears multiple times). The 1,624 cricket rows represent 1,450 unique facility names; duplication appears to reflect facilities with both "Cricket" and "Cricket (Indoor)" or other variants.
- Facility ID appears to be a stable key but contains some blanks and apparent duplicates where the same facility has multiple sport records.

**Suitable join keys:**
- Latitude/Longitude: spatial join to SA2, LGA, or postcode boundaries
- Pcode: postcode-level aggregation or join
- LGA Name: direct LGA-level aggregation
- Suburb/Town: suburb-level aggregation (match to ABS suburb concordance)

**Potential analytical applications:**
- VIC-only geographic accessibility analysis (facility locations vs. population)
- Surface type analysis (synthetic vs. turf pitch distribution by region)
- Facility condition and age analysis
- LGA-level facility count vs. participation data
- Joining to ABS SEIFA to assess whether lower-socioeconomic areas have fewer turf pitches

**Limitations:**
- Victoria only  -  no equivalent open dataset found for other states
- Reference date uncertain; dataset appears to be from circa 2016-2020 (original DJSIR collection)
- Facility Ownership column is sparsely populated; cannot reliably distinguish public from private facilities
- Does not indicate current club registration or program offerings (e.g., Cricket Blast availability)
- Not linked to CA's PlayHQ/MyCricket registration data

**Verification status:** Downloaded and inspected

---

## Feasibility Assessment: Geographic Accessibility Analysis

**Question:** Is a geographic analysis of participation access (club locations vs. population) feasible with legitimate public data?

**Answer: Yes, with caveats.**

**What is feasible nationally:**
- Using OSM data (6,602 elements, 100% with coordinates, national coverage), a facility-to-population accessibility analysis can be performed for all states using spatial joins to ABS geographic boundaries (SA2, LGA, or postcode).
- The key limitation is that OSM identifies physical playing surfaces, not necessarily active clubs. Approximately 83.7% of OSM entries lack a name tag, and there is no programmatic way to distinguish active from inactive sites.

**What is feasible for Victoria specifically:**
- The VIC Sport and Recreation Facilities dataset (1,624 cricket rows, 1,450 unique facilities, 99.7% with coordinates) provides higher-quality, more complete data for Victoria than OSM alone. It includes facility names, postcodes, LGA, surface type, and condition.
- Combining the VIC dataset with ABS population data (SEIFA, age structure by SA2) would support a robust spatial accessibility analysis for Victoria.

**Gaps that limit national analysis:**
1. No equivalent open state-level facility dataset found for NSW, QLD, SA, WA, TAS, ACT, or NT.
2. No dataset identifies which facilities host active Cricket Australia programs (Woolworths Cricket Blast, junior club cricket, etc.). This is held by CA in PlayHQ but is not publicly exportable.
3. Travel-time accessibility (road network distance) would require additional routing data (OpenStreetMap road network via OSRM, or Google Maps API  -  the latter is not free at scale).

**Recommended approach:**
- Use OSM as the national facility layer (with acknowledgement of completeness limitations).
- Supplement with the VIC DJSIR dataset for Victoria.
- Join to ABS SA2 or LGA boundaries and 2021 Census population data (open access via ABS) to calculate facilities per capita and distance to nearest facility.
- Document the data gap regarding active program locations explicitly in any analytical output.
- For a future CA data partnership, the program finder API would enable the most operationally relevant analysis.

---

## Data Files Downloaded

| File | Location | Size | Licence |
|---|---|---|---|
| `osm_cricket_australia.json` | `data/raw/clubs/` | ~18 MB | ODbL v1.0 |
| `vic_sport_recreation_facilities.xlsx` | `data/raw/clubs/` | ~3.5 MB | CC BY 3.0 AU |

## Scripts

| File | Purpose |
|---|---|
| `scripts/inspect_clubs.py` | Load and inspect both datasets; print summary statistics and sample tables |

---

## Attribution Requirements

**OSM data:** Must display "Â© OpenStreetMap contributors" and link to https://www.openstreetmap.org/copyright. Any derivative database must also be released under ODbL.

**VIC Sport Facilities:** Must attribute "Department of Jobs, Skills, Industry and Regions, Victoria" under Creative Commons Attribution 3.0 Australia.

---

*End of Workstream 3 Verification Report*

