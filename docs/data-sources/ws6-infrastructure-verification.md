# Workstream 6 - Cricket Infrastructure and Accessibility: Data Verification

**Date:** 2026-12-18
**Workstream:** WS6 - Infrastructure and Accessibility Analysis
**Purpose:** Assess whether geographic data on Victorian cricket facilities is sufficient to analyse participation access.
**Status:** Research complete - data downloaded, inspected, cross-compared.

---

## Executive Summary

A Victorian cricket infrastructure accessibility analysis is **partially feasible** using currently available open data. Two sources have been successfully downloaded and inspected:

1. **DataVic - DJSIR Sport and Recreational Facilities list** (XLSX, downloaded and inspected): 1,624 cricket-specific rows covering 1,485 distinct venues across 82 Victorian LGAs, with 99.7% coordinate completeness. This is the richest administrative dataset available. Its critical limitation is that the underlying data was published in August 2020 and has not been refreshed, making it five-plus years stale as of December 2026.

2. **OpenStreetMap - Victoria sport=cricket** (JSON, downloaded and inspected): 2,430 elements (30 nodes + 2,400 ways), all with coordinates, covering individual cricket pitches rather than facilities. OSM is current but structurally sparse - 85% of elements are unnamed, 99.3% lack address data, and the data does not distinguish active clubs from disused or seasonal grounds.

**Neither source cleanly identifies currently active cricket clubs** as distinct from physical facilities. Neither can be used without supplementary club or competition data to confirm that a ground is in active competitive use. A partial accessibility analysis is feasible using the DataVic coordinates and LGA fields; a full active-participation accessibility analysis requires cross-referencing with Cricket Victoria club registration data.

**Feasibility verdict: Partially feasible**
- Geographic distribution of cricket facilities by LGA: **Yes**, DataVic provides this.
- Accessibility analysis (distance to facilities, population coverage): **Yes**, with coordinate data available.
- Identification of active clubs vs dormant grounds: **No** - requires Cricket Victoria operational data.
- Currency of the facility data: **No** - DataVic data is from 2020; OSM is current but sparse.
- Distinguishing grounds / clubs / training facilities: **Partial** - DataVic has surface types and "Cricket (Indoor)" for nets; clubs vs grounds not distinguished.

---

## Dataset Profiles

---

### Dataset 1: DataVic - Sport and Recreational Facilities list (DJSIR)

| Field | Value |
|---|---|
| **Source** | Department of Jobs, Skills, Industry and Regions (DJSIR), Victoria |
| **Exact URL** | https://discover.data.vic.gov.au/dataset/sport-and-recreational-facilities-list |
| **Resource URL** | https://discover.data.vic.gov.au/dataset/e6db797e-3801-4cfa-bf02-82350d0f722d/resource/bfff5fff-9c74-4671-8396-43f793613b70/download/srv_ifmd_all-facilities.xlsx |
| **Licence** | Creative Commons Attribution 4.0 International (CC BY 4.0) |
| **Local filename** | `data/raw/infrastructure/datavic_sport_facilities.xlsx` |
| **Reference date** | Data published 28 August 2020; metadata updated 17 December 2024 (data not refreshed) |
| **Format** | XLSX (single file, 3.5 MB, one primary sheet: `wholeIFMD`) |
| **Geographic granularity** | Point coordinates (latitude/longitude); suburb; postcode; LGA Name |
| **Verification status** | Downloaded and inspected |

#### Actual columns / fields (31 columns in `wholeIFMD` sheet)

`Facility ID`, `LGA Name`, `Facility Name`, `Facility_AutoNumber`, `Street #`, `Street Name`, `Street Type`, `Suburb/Town`, `Pcode`, `Melway Ref`, `VicRoads Ref`, `Latitude`, `Longitude`, `Facility Ownership`, `Facility Purpose`, `Facility Category`, `CFA Safer Place?`, `Access_`, `FaciltySportPlayedID`, `Facility ID` (duplicate), `Sports Played`, `Number of Field/Courts`, `Field/Surface Type`, `Age of Facility`, `Condition of Facility`, `Facility Upgrade Age`, `Changerooms`, `Facility Features`, `Spectator numbers for seating/shelter`, `FullAddress`, `MelwaysVicRoadsRef`

#### Row count

| Metric | Count |
|---|---|
| Total rows in `wholeIFMD` sheet | 9,590 |
| Rows where `Sports Played` contains "Cricket" | 1,585 |
| Rows where `Sports Played` = "Cricket (Indoor)" | 39 |
| Total cricket-specific rows | **1,624** |
| Distinct `Facility ID` values with cricket | **1,485** |
| Distinct LGAs with cricket facilities | **82** |

The dataset is structured in long format: one row per facility-sport combination. A single facility appears on multiple rows if it hosts multiple sports. The 1,624 cricket rows correspond to 1,485 distinct facility IDs (some facilities have both outdoor cricket and indoor cricket listed).

#### Cricket record completeness

| Field | Present | Missing / Invalid |
|---|---|---|
| Latitude | 1,619 / 1,624 | 5 missing |
| Longitude | 1,619 / 1,624 | 5 missing |
| Valid Victoria coordinates (-39.5 to -33.5 lat) | 1,618 | 1 swapped (Woorinen Recreation Reserve, Swan Hill - lat/lon transposed) |
| LGA Name | 1,623 / 1,624 | 1 missing |
| Facility Ownership | 1,347 / 1,624 | 277 blank |
| Facility Category | 1,210 / 1,624 | 414 blank |
| Field/Surface Type | 1,533 / 1,624 | 91 blank |
| Age of Facility | 1,157 / 1,624 | 466 blank (plus 1 "Same as above") |
| Condition of Facility | 1,210 / 1,624 | 413 blank (plus 1 "Same as above") |

#### Cricket sport type variations

| Sport value | Count |
|---|---|
| Cricket | 1,585 |
| Cricket (Indoor) | 39 |

**Note:** "Cricket (Indoor)" likely covers indoor cricket centres and net facilities, but the distinction is not documented. It does not cleanly map to "training facility" vs "match ground."

#### Cricket surface types

| Surface | Count |
|---|---|
| Synthetic Pitch | 997 |
| Turf Pitch | 471 |
| (blank) | 91 |
| Concrete Pitch | 39 |
| Artificial Turf | 5 |
| Mixed (multiple types listed) | 11 |
| Other | 10 |

#### Top 15 LGAs by cricket record count

| LGA | Cricket records |
|---|---|
| Geelong City Council | 66 |
| Casey City Council | 53 |
| Boroondara City Council | 43 |
| Knox City Council | 41 |
| Yarra Ranges Shire Council | 41 |
| Bayside City Council | 40 |
| Bendigo City Council | 39 |
| Hume City Council | 37 |
| Monash City Council | 35 |
| Mornington Peninsula Shire Council | 35 |
| Banyule City Council | 34 |
| Hobsons Bay City Council | 34 |
| Kingston City Council | 33 |
| Brimbank City Council | 31 |
| Wellington Shire Council | 30 |

#### Facility ownership (cricket records)

| Ownership | Count |
|---|---|
| Local Government Owned | 893 |
| State Government Owned | 353 |
| (blank) | 277 |
| Privately Owned | 39 |
| State School Owned | 27 |
| Federal Government Owned | 18 |
| Private School Owned | 15 |
| University Owned | 2 |

#### Potential analytical applications

- LGA-level facility density analysis (facilities per population/area)
- Accessibility analysis: distance from population centres to nearest cricket facility
- Surface type analysis: synthetic vs turf pitch distribution by region
- Facility condition and age: infrastructure investment priority mapping
- Ownership analysis: government vs private facility provision patterns
- Changeroom availability: gendered facility access as a participation barrier

#### Potential join keys

- `LGA Name` → join to ABS ASGS LGA boundaries (note: name rather than code, so fuzzy matching may be needed)
- `Pcode` → join to population data by postcode
- `Latitude` / `Longitude` → spatial join to any geographic boundary layer
- `Facility ID` → join to any DJSIR supplementary data (if released)

#### Limitations

1. **Data is from 2020.** The underlying data file was published in August 2020. The metadata record was updated in December 2024, but no new data was released. As of December 2026 this represents a 6-year lag. Many facilities will have changed status (opened, closed, upgraded, demolished).
2. **No club activity data.** The dataset records physical facilities, not operational clubs. A ground listed as having cricket does not confirm an active club plays there. Dormant grounds from 2020 may still be listed.
3. **Clubs and grounds are not distinguished.** The dataset lists "facilities" which are physical sites. A facility named "Vermont South Club" may be a club building; "Alpine Park Wandiligong" is a reserve. There is no field to distinguish ground type from club building from net facility.
4. **LGA names are inconsistent.** Some LGA Name values have trailing spaces ("Monash City Council " with trailing space). Deduplication and name normalisation is required before joining to other LGA-coded data.
5. **Duplicate Facility ID column.** The header row contains "Facility ID" twice (columns 1 and 20). The first is the primary facility ID; the second appears to be a foreign key to the sport-played sub-record. Processing code must handle this correctly.
6. **Sparse metadata for many records.** Facility Ownership (277 blank), Condition (413 blank), Age (466 blank), and Category (414 blank) for cricket records. The dataset is incomplete for a significant proportion of facilities.
7. **No active/inactive flag.** There is no field indicating whether a facility is currently operational. Condition ratings (1 Very Poor to 5 Very Good) are partial and from 2020.
8. **One coordinate inversion.** Woorinen Recreation Reserve (Swan Hill Rural City Council) has latitude and longitude values transposed.

---

### Dataset 2: OpenStreetMap - Victoria cricket facilities (sport=cricket)

| Field | Value |
|---|---|
| **Source** | OpenStreetMap contributors |
| **Query** | Overpass API: `sport=cricket` within Victoria bounding box (-39.2, 140.9, -34.0, 149.9) |
| **Exact query URL** | `https://overpass-api.de/api/interpreter?data=[out:json][timeout:60];(way["sport"="cricket"](-39.2,140.9,-34.0,149.9);node["sport"="cricket"](-39.2,140.9,-34.0,149.9););out center;` |
| **Licence** | Open Database Licence (ODbL) - requires attribution and share-alike |
| **Local filename** | `data/raw/infrastructure/osm_cricket_victoria.json` |
| **Reference date** | Retrieved 2026-12-18 (OSM data is continuously updated; this is a snapshot) |
| **Format** | JSON (Overpass API format, 2.1 MB) |
| **Geographic granularity** | Point coordinates for nodes; centroid coordinates (from `center` key) for ways; way geometries not included in this export |
| **Verification status** | Downloaded and inspected |

#### Element counts

| Metric | Count |
|---|---|
| Total elements | 2,430 |
| Nodes (node type) | 30 |
| Ways (way type) | 2,400 |
| Relations | 0 |

#### Tag coverage

| Tag key | Elements with this tag | Notes |
|---|---|---|
| sport | 2,430 / 2,430 | All = "cricket" |
| leisure | 2,386 / 2,430 | Dominant value: "pitch" (2,350) |
| surface | 830 / 2,430 | 34% coverage |
| lit | 561 / 2,430 | Lighting information |
| name | 365 / 2,430 | 15% named |
| source | 304 / 2,430 | Authorship/survey source |
| addr:street | 16 / 2,430 | - |
| addr:suburb | 13 / 2,430 | - |
| addr:housenumber | 12 / 2,430 | - |
| addr:postcode | 12 / 2,430 | - |
| club | 30 / 2,430 | Present on node elements |
| website | 11 / 2,430 | - |

#### Coordinate completeness

All 2,430 elements have coordinates (100%). Ways are exported with `center` coordinates (centroid of polygon). No elements lack a usable coordinate.

#### Leisure tag distribution

| leisure value | Count |
|---|---|
| pitch | 2,350 |
| (blank) | 44 |
| practice_pitch | 22 |
| sports_centre | 6 |
| park | 4 |
| sports_hall | 1 |
| stadium | 1 |
| Other | 2 |

The dominant element type is `leisure=pitch` - these are the actual playing surface polygons. The 22 `practice_pitch` elements are likely cricket net facilities (confirmed by this tag's OSM definition). The 30 node elements without `leisure=pitch` tags represent club buildings, entrances, or points of interest tagged with `sport=cricket`.

#### Surface type distribution

| surface value | Count |
|---|---|
| (blank - no surface tag) | 1,600 |
| grass | 755 |
| artificial_turf | 38 |
| concrete | 15 |
| paved | 9 |
| Other | 13 |

**Note:** 65.8% of elements have no surface tag. Grass-covered pitches are likely under-tagged; the 755 with `surface=grass` does not mean only 755 grass pitches exist.

#### Geographic extent

Latitude range: -38.753 to -34.014 (fully within Victoria)
Longitude range: 140.912 to 149.897 (fully within Victoria)

A small number of elements fall outside Victoria proper (near the NSW border), consistent with the bounding-box query methodology.

#### Address / administrative data coverage

- 2,413 / 2,430 elements (99.3%) have **no address fields at all**.
- Only 13 elements have `addr:suburb`, and 12 have `addr:postcode`.
- LGA membership cannot be determined directly from OSM element tags; it requires a spatial join against LGA boundary polygons.

#### Potential analytical applications

- Current snapshot of cricket pitch locations (more up-to-date than DataVic 2020 data)
- Spatial extent of pitches (way polygons available via separate Overpass query)
- Surface type distribution (partial - 34% coverage)
- Net/training facility identification via `practice_pitch` tag
- Supplementing DataVic to cover facilities added after 2020

#### Potential join keys

- Latitude/Longitude centroid → spatial join to ABS LGA boundary polygons (required to assign LGA)
- `addr:suburb` or `addr:postcode` → join to population data (only 13/12 elements, too sparse for direct use)
- OSM way/node IDs → no direct match to any other dataset; spatial join is the only linking method

#### Limitations

1. **No administrative hierarchy.** OSM elements cannot be assigned to an LGA without a spatial join against official LGA boundary data. This adds a processing step.
2. **85% of elements are unnamed.** Individual pitches at large grounds are almost always unnamed in OSM. The named 365/2,430 elements are mostly club buildings (nodes) or the most significant pitches at major grounds.
3. **No club or competition status data.** An OSM `leisure=pitch` with `sport=cricket` confirms that a mapped person at some point saw a cricket pitch at that location. It does not confirm an active club, an ongoing competition, or a managed facility. Disused pitches may remain in OSM indefinitely.
4. **Granularity mismatch with DataVic.** One "facility" in DataVic may contain multiple OSM pitches. For example, a recreation reserve with two ovals appears as one facility ID in DataVic but two ways in OSM. This complicates one-to-one matching.
5. **ODbL licence obligations.** Any derived dataset or published analysis using OSM data must carry attribution ("© OpenStreetMap contributors") and must be released under ODbL if it constitutes a derivative database. This is compatible with portfolio/analytical use but requires documentation.
6. **Data currency uncertainty.** Individual OSM elements may not have been updated since they were first mapped. There is no field indicating the last survey date for each element (the `source:date` tag is present on only 20/2,430 elements).
7. **Practice pitch vs training facility ambiguity.** The 22 `practice_pitch` elements are labelled as such in OSM, but the distinction between a practice pitch and a net facility is not standardised in OSM tagging. Some outdoor net facilities may be tagged as `leisure=pitch` rather than `practice_pitch`.

---

### Dataset 3: DataVic - Sport and Recreation Playing Surfaces (City of Casey)

| Field | Value |
|---|---|
| **Source** | City of Casey |
| **Exact URL** | https://discover.data.vic.gov.au/dataset/2dec5264-fd01-43ab-867d-030b7e3f8058 |
| **Licence** | CC BY 3.0 (Australia) |
| **Local filename** | Not downloaded |
| **Reference date** | Unknown; dataset was scheduled for removal on 5 January 2026 |
| **Verification status** | Accessible but uninspected |

This dataset is tagged with "cricket", "cricket net", and other sports. It covers basketball courts, netball courts, skate parks, tennis courts, cricket nets, and similar recreation surfaces in the City of Casey local government area only. It has been superseded by "Recreation Activity Areas Ply T1EAM" and was scheduled for removal in January 2026. As of December 2026 it may no longer be accessible via its original API export URL (a 404 was returned during this investigation).

**Assessment:** Single LGA only (Casey). Limited utility for a state-wide analysis. No attempt made to download; the dataset was superseded and is likely unavailable.

---

### Dataset 4: City of Melbourne - Landmarks and Places of Interest

| Field | Value |
|---|---|
| **Source** | City of Melbourne (CoM Open Data Portal) |
| **Exact URL** | https://data.melbourne.vic.gov.au/explore/dataset/landmarks-and-places-of-interest-including-schools-theatres-health-services-spor/information/ |
| **API endpoint** | https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/landmarks-and-places-of-interest-including-schools-theatres-health-services-spor/records |
| **Licence** | CC BY 2.5 Australia (inferred from portal footer) |
| **Local filename** | Not downloaded |
| **Verification status** | Accessible but uninspected (API accessible, metadata only) |

This dataset has 242 total records and contains fields: `theme`, `sub_theme`, `feature_name`, `co_ordinates` (with lat/lon). The `sub_theme` field includes "Major Sports & Recreation Facility" and "Informal Outdoor Facility (Park/Garden/Reserve)". There is no dedicated `sport` field. Cricket facilities are not explicitly coded and cannot be filtered without inspecting all records against known cricket ground names.

**Assessment:** Too small and insufficiently structured for state-wide analysis. Covers Melbourne CBD/inner suburbs only (City of Melbourne LGA). Does not explicitly code sport type. Would require manual review to identify cricket facilities. Not useful as a primary data source for this workstream.

---

### Dataset 5: data.gov.au - National Sport Facilities

| Field | Value |
|---|---|
| **Source** | data.gov.au (Australian Government Open Data) |
| **Exact URLs** | https://data.gov.au/data/api/3/action/package_search?q=cricket+facilities |
| **Licence** | Various |
| **Local filename** | Not downloaded |
| **Verification status** | Restricted (HTTP 403 Forbidden returned on automated access) |

The data.gov.au CKAN API returned HTTP 403 Forbidden on all API requests during this investigation. It is not known whether this is a temporary access control, bot-blocking, or a permanent restriction on the CKAN API endpoint. No datasets were confirmed from this source.

The Australian Sports Commission was checked as a potential publisher of a national sport facility inventory. No dataset was identified via API access.

**Assessment:** Unavailable via automated access. Manual browser investigation of data.gov.au would be required to determine whether a national sport facilities database exists. This should be followed up manually.

---

### Dataset 6: OpenStreetMap - Nominatim validation sample

As a validation step, three known Victorian cricket venues were queried against the Nominatim geocoding service to confirm OSM captures major facilities:

| Venue | OSM lat | OSM lon | OSM type | OSM class |
|---|---|---|---|---|
| Melbourne Cricket Ground | -37.8199 | 144.9832 | stadium | leisure |
| Junction Oval Melbourne | -37.8560 | 144.9802 | pitch | leisure |
| Albert Cricket Ground Melbourne | -37.8455 | 144.9776 | pitch | leisure |

All three are present in OSM and correctly classified. This confirms the OSM data covers major Victorian venues. Coverage of smaller community ovals and rural reserves is captured in the 2,430-element export above.

---

## Cross-Source Comparison: DataVic vs OSM

### Proximity matching results

A proximity match was performed by computing the straight-line distance between each DataVic facility coordinate and every OSM element coordinate, and treating pairs within 100 metres as matching.

| Metric | Value |
|---|---|
| DataVic cricket facilities with valid Victoria coords | 1,618 |
| OSM elements with coordinates | 2,430 |
| DataVic facilities matched in OSM (within 100 m) | ~910 (56%) |
| OSM elements matched in DataVic (within 100 m) | ~809 (33%) |
| DataVic facilities NOT found in OSM | ~709 (44%) |
| OSM elements NOT found in DataVic | ~1,621 (67%) |

### Interpretation

The matching rates are as expected given the structural difference between the two sources:

**DataVic → OSM: 56% match.** Nearly half of the DataVic facilities (709) are not matched by any OSM element within 100 metres. This likely reflects:
- Rural and regional facilities that are present in DataVic (which is based on official council asset registers) but have not been mapped in OSM.
- Facilities where the DataVic coordinate represents a building entry point while the OSM polygon centroid is offset (the pitch surface itself may be more than 100m from the building).
- Facilities added after the main wave of Victorian OSM mapping.

**OSM → DataVic: 33% match.** Two-thirds of OSM elements (1,621) are not matched in DataVic. This likely reflects:
- Each DataVic "facility" may have multiple cricket pitches (ovals), each represented as a separate OSM way. A recreation reserve with two grounds appears once in DataVic but twice in OSM.
- OSM captures pitches at schools, universities, and private clubs that may not appear in the DataVic council-centric register.
- DataVic data is from 2020; OSM may have captured facilities opened or first mapped after 2020.

### Coverage assessment

| Feature | DataVic | OSM |
|---|---|---|
| Administrative metadata (LGA, ownership, age, condition) | Strong | Absent |
| Coordinate completeness | 99.7% | 100% |
| Currency | 2020 (stale) | Current (continuously updated) |
| Named facilities | 100% | 15% |
| Address / LGA field | Direct (LGA Name field) | Requires spatial join |
| Surface type | 94% coverage | 34% coverage |
| Training facilities (nets) | Partial (Cricket Indoor, 39 records) | 22 practice_pitch elements |
| Active vs dormant flag | None | None |
| Club/ground/training distinction | Partial (surface type, indoor flag) | Partial (pitch vs practice_pitch) |

### Can they be combined?

Yes. A combined dataset would:
- Use DataVic as the primary administrative layer (LGA, ownership, condition, age data)
- Use OSM as the current-state geometry layer (way polygons, more individual pitches)
- Link the two via spatial join (100 m proximity matching as demonstrated)
- Flag DataVic-only facilities (present in 2020 but unmapped in OSM) for manual verification
- Flag OSM-only pitches as likely facilities opened or mapped after 2020

A combined dataset would improve both coverage and currency, but would still not resolve the fundamental gap: neither source identifies whether a facility hosts an active, registered cricket club in current competition.

---

## Assessment: Distinguishing Clubs, Grounds, and Training Facilities

| Category | DataVic | OSM |
|---|---|---|
| **Cricket ground (match oval)** | Identified by `Sports Played = Cricket` + `Field/Surface Type` in {Turf Pitch, Synthetic Pitch, Grass, Concrete Pitch} | `leisure=pitch`, `sport=cricket`, `surface` in {grass, artificial_turf, concrete} |
| **Training facility (nets)** | Partially: `Sports Played = Cricket (Indoor)` (39 records); outdoor net facilities may be tagged simply as "Cricket" | `leisure=practice_pitch`, `sport=cricket` (22 records) |
| **Active junior program** | Cannot be determined from either dataset | Cannot be determined from either dataset |
| **Club (administrative entity)** | Not distinguished from physical facility; some facility names include "Club" | 30 node elements tagged `sport=cricket` are likely club buildings/entrances; `club` tag present on some |
| **Historic/dormant venue** | No active/inactive flag; condition "1. Very Poor" may indicate disuse (175 cricket records) | No active/inactive flag; disused pitches may persist indefinitely |

**Verdict:** The critical limitation is shared by both sources. No open data source identified in this investigation provides a list of:
1. Currently active, registered Victorian cricket clubs.
2. The ground(s) each club uses in a current season.
3. Junior-specific program activity by venue.

Obtaining this data would require either:
- Cricket Victoria's club database (not publicly available as an open dataset)
- Play.Cricket (Cricket Australia's competition management platform) if it exposes geographic or club data via a public API
- State competition fixture data, which may include ground names but typically not geographic coordinates

The DataVic dataset can support a physical accessibility analysis (how far is the nearest cricket oval from any given postcode), but it cannot answer whether that oval has an active club that accepts junior players.

---

## Feasibility Verdict

| Analysis type | Feasibility | Reason |
|---|---|---|
| Mapping cricket facility locations across Victoria | **Yes** | Both DataVic and OSM provide this |
| Count cricket facilities per LGA | **Yes** | DataVic has LGA Name; 82 LGAs covered |
| Spatial accessibility analysis (distance to nearest facility by postcode) | **Yes** | Coordinates available in both sources; ABS population data can be joined |
| Identify underserved LGAs by facility density vs population | **Yes** | Feasible with DataVic + ABS Census |
| Identify whether facilities have active clubs | **No** | Requires Cricket Victoria club data |
| Junior program accessibility specifically | **No** | Requires program/competition data |
| Assess infrastructure currency (since 2020) | **Partial** | OSM provides more current geometry; DataVic provides 2020 administrative baseline |
| Distinguish club buildings from grounds | **Partial** | OSM nodes vs ways pattern helps; DataVic does not distinguish |
| Identify training facilities (nets) | **Partial** | 39 DataVic records tagged Cricket (Indoor); 22 OSM practice_pitch elements |

### What would be needed to make it fully feasible

1. **Cricket Victoria club database:** A list of currently registered clubs with their home ground address or coordinate. This would allow the DataVic/OSM facility data to be filtered to active venues only. Cricket Victoria's website lists clubs by district but does not expose geographic data as an open dataset.

2. **Refresh of the DataVic DJSIR dataset:** The 2020 underlying data is the core limitation of that dataset. DJSIR should be contacted to request a data refresh or to understand the update schedule.

3. **LGA boundary spatial join layer:** To assign OSM elements to LGAs, the ABS Digital Boundaries - LGA 2023 (or current year) ESRI shapefile is required. This is freely available from the ABS. With it, all 2,430 OSM elements can be assigned to LGAs and counts produced.

4. **Supplementary LGA open data:** Some LGAs maintain their own sports facility registers (City of Casey, potentially others). A systematic audit of Victorian LGA open data portals would take approximately one day's effort and could identify additional sources for LGAs underrepresented in the DataVic data.

---

## Data Sources Not Investigated or Blocked

| Source | Status | Notes |
|---|---|---|
| data.gov.au API | Restricted (HTTP 403) | Manual browser access may reveal Australian Sports Commission national facilities data |
| City of Casey open data | Dataset removed / superseded | Scheduled removal January 2026; now unavailable |
| City of Melbourne open data | Accessible but uninspected | 242 records, no sport-type coding; not suitable as primary source |
| City of Monash sport facilities | URL returned 404 | 2022 Sport and Active Recreation Plan was referenced but PDF no longer at known URL |
| ausport.gov.au facility resources | HTTP 404 | Australian Sports Commission facility resources page not found |
| Cricket Victoria club database | Not publicly available | Would be the highest-value supplementary source |
| Play.Cricket API | Not investigated | May expose club or ground data; requires investigation |
| Geofabrik OSM extract (Victoria) | Not downloaded | Full OSM extract for Victoria available; would allow offline Overpass-equivalent analysis |

---

## Files Produced

| File | Location | Notes |
|---|---|---|
| DataVic XLSX (original) | `data/raw/infrastructure/datavic_sport_facilities.xlsx` | 3.5 MB, all sports |
| DataVic cricket CSV | `data/raw/infrastructure/datavic_cricket_records.csv` | 1,624 rows, cricket only |
| OSM JSON | `data/raw/infrastructure/osm_cricket_victoria.json` | 2.1 MB, 2,430 elements |
| Inspection script | `scripts/inspect_infrastructure.py` | Loads both datasets, produces LGA counts, runs proximity match |

---

## References and Citations

- DataVic DJSIR Sport and Recreational Facilities list: https://discover.data.vic.gov.au/dataset/sport-and-recreational-facilities-list (accessed 2026-12-18)
- OpenStreetMap: https://www.openstreetmap.org - data retrieved via Overpass API https://overpass-api.de (accessed 2026-12-18)
- DataVic CKAN API: https://discover.data.vic.gov.au/api/3/action/package_search
- City of Melbourne open data: https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/landmarks-and-places-of-interest-including-schools-theatres-health-services-spor/records (accessed 2026-12-18)
- Nominatim geocoding: https://nominatim.openstreetmap.org (used for MCG, Junction Oval, Albert Ground validation only)

**Epistemic status of this document:**
- Facts marked as **verified**: directly confirmed from downloaded and inspected datasets.
- The DataVic coordinate inversion for Woorinen Recreation Reserve is verified.
- The claim that the data has not been refreshed since 2020 is based on the XLSX resource metadata page; the metadata record was updated in December 2024 but the resource file download link's "Data last updated" field shows 28 August 2020.
- Coverage comparison (56% DataVic matched in OSM) is based on a 100 m proximity threshold and straight-line distance; a spatial join with LGA boundaries would yield more precise matching.
- The statement that neither source identifies active clubs is a **verified observation** based on inspection of all available fields in both datasets; no "active club" or "current registration" field was found in either.
