# CricketAtlas â€” Data Architecture
## CricketAtlas

**Document version:** 1.0  
**Created:** 2026-12-18  
**Phase:** 1 â€” Product Specification and Architecture  
**Status:** Draft â€” awaiting approval before Phase 2 begins  
**Author:** CricketAtlas portfolio project  

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Design Principles](#2-design-principles)
3. [Source Data Inventory](#3-source-data-inventory)
4. [Four-Layer Architecture](#4-four-layer-architecture)
5. [SQL DDL â€” Staging Layer (Layer 1)](#5-sql-ddl--staging-layer-layer-1)
6. [SQL DDL â€” Analytical Layer (Layer 2)](#6-sql-ddl--analytical-layer-layer-2)
7. [Transformation Specifications](#7-transformation-specifications)
8. [DuckDB Analytical Views and Key Queries](#8-duckdb-analytical-views-and-key-queries)
9. [Export File Specifications â€” Layer 3](#9-export-file-specifications--layer-3)
10. [CRS Handling](#10-crs-handling)
11. [Power BI Dual-Use Design](#11-power-bi-dual-use-design)

---

## 1. Architecture Overview

CricketAtlas processes 10 source datasets from 5 distinct data providers (Cricket Australia, the Australian Sports Commission, the Australian Bureau of Statistics, OpenStreetMap, and the Victorian Government) to produce pre-computed static output files consumed by a React/TypeScript frontend. A parallel output set of relational tables feeds a Power BI semantic model built in Phase 8.

The pipeline runs locally on Windows 11 using Python (pandas/polars, GeoPandas, Pandera) and DuckDB as the analytical engine. All data is free and open-licensed. No live queries are executed at frontend runtime; all aggregations are pre-computed during the pipeline run.

```
data/raw/            (Layer 0 â€” untouched source files)
     â”‚
     â–¼
data/staging/        (Layer 1 â€” standardised, schema-enforced, validated)
     â”‚
     â–¼
data/analytical/     (Layer 2 â€” DuckDB fact/dimension model, joined, enriched)
     â”‚
     â–¼
data/export/         (Layer 3 â€” pre-computed JSON/Parquet/CSV for frontend + Power BI)
```

The DuckDB database file (`data/analytical/cricketatlas.duckdb`) is the single source of truth for analytical queries. All Layer 1 staging tables are loaded into DuckDB; all Layer 2 tables are defined as DuckDB tables or views within that database.

---

## 2. Design Principles

| Principle | Implementation |
|---|---|
| **Raw files are immutable** | Layer 0 files are never modified. All transformation happens downstream. |
| **Analytical integrity first** | Series breaks, definition changes, and data quality flags are first-class schema fields â€” not documentation footnotes. |
| **Dual-use by design** | Layer 2 fact and dimension tables are designed to load directly into Power BI as the semantic model source. Column naming and data types follow Power BI conventions from the start. |
| **Separation of measures and context** | Participation counts (facts) are always stored separately from population denominators and geographic attributes (dimensions). Rates are computed at query time, never stored as the primary fact. |
| **Epistemic transparency** | Every fact row carries a `source_type` field distinguishing VERIFIED_FACT, SECONDARY_SOURCE, PROXY_MEASURE, and DERIVED values. This maps directly to the project's epistemic labelling requirement. |
| **Validation as first-class output** | The validation pipeline produces quality metrics that are themselves data products, consumed by Module 4 (Data Quality Observatory). |
| **No runtime joins on the frontend** | The frontend receives pre-aggregated, pre-joined data. No complex queries run at page load. This enables GitHub Pages static hosting. |

---

## 3. Source Data Inventory

| # | Dataset | Local Path | Records | Period | Licence | Key Quality Issues |
|---|---|---|---|---|---|---|
| 1 | CA Census time series | `data/raw/census/census_timeseries.csv` | 79 rows | 2019-20 to 2025-26 (partial) | Public release (no bulk download) | Women+girls definition break 2022-23 â†’ 2023-24; 2023-24 and 2024-25 totals from secondary sources; Blast total missing for 2024-25 |
| 2 | AusPlay National 2025/26 | `data/raw/ausplay/ausplay_national_2026-10.xlsx` | 305 rows (Table 17) | Jul 2025â€“Jun 2026 | CC BY 3.0 AU | Post-2023 methodology only; MoE Â±38,500 at national level |
| 3 | AusPlay by-sport 2025/26 | `data/raw/ausplay/ausplay_by_sport_2026-10.xlsx` | 305 rows | Jul 2025â€“Jun 2026 | CC BY 3.0 AU | National only; no state breakdown |
| 4 | AusPlay VIC 2025/26 | `data/raw/ausplay/ausplay_vic_2026-10.xlsx` | 305 rows | Jul 2025â€“Jun 2026 | CC BY 3.0 AU | Female MoE ~88%; no LGA |
| 5 | AusPlay NSW 2025/26 | `data/raw/ausplay/ausplay_nsw_2026-10.xlsx` | 305 rows | Jul 2025â€“Jun 2026 | CC BY 3.0 AU | Female MoE ~92%; no LGA |
| 6 | AusPlay National 2023/24 (baseline) | `data/raw/ausplay/ausplay_national_2023-07_2024-06.xlsx` | 305 rows | Jul 2023â€“Jun 2024 | CC BY 3.0 AU | First post-methodology-break period |
| 7 | AusPlay National pre-2023 | `data/raw/ausplay/ausplay_national_2022-07_2023-06.xlsx` | 286 rows | Jul 2022â€“Jun 2023 | CC BY 3.0 AU | CATI methodology; values in thousands; NOT comparable to post-2023 |
| 8 | AusPlay VIC pre-2023 | `data/raw/ausplay/ausplay_vic_2022-07_2023-06.xlsx` | ~100 rows/table | Jul 2022â€“Jun 2023 | CC BY 3.0 AU | CATI methodology; for context/break documentation only |
| 9 | AusPlay by-sport pre-2023 | `data/raw/ausplay/ausplay_by_sport_2022-07_2023-06.xlsx` | 286 rows | Jul 2022â€“Jun 2023 | CC BY 3.0 AU | CATI methodology |
| 10 | OSM cricket facilities (national) | `data/raw/clubs/osm_cricket_australia.json` | 6,602 elements | Snapshot 2026-12-17 | ODbL | 96.8% are physical pitches; 16.3% named; no program data |
| 11 | DataVic sport facilities | `data/raw/infrastructure/datavic_sport_facilities.xlsx` | 1,624 cricket rows | Published Aug 2020 | CC BY 4.0 AU | 6-year staleness; physical facilities only |
| 12 | OSM cricket facilities (VIC) | `data/raw/infrastructure/osm_cricket_victoria.json` | 2,430 elements | Snapshot 2026-12-18 | ODbL | 99.3% lack address fields; sparse attributes |
| 13 | ABS population by age SA2 | `data/raw/abs/population_by_age_sa2.xlsx` | 2,454 SA2s | June 2025 est. | CC BY 4.0 | 5-year age bands; ages 5-12 require approximation |
| 14 | ABS Census 2021 GCP VIC | `data/raw/abs/census_2021_gcp_vic.zip` | 524 SA2s (VIC) | Census Aug 2021 | CC BY 4.0 | Single-year age cols allow exact 5-12; 2021 reference |
| 15 | ABS SEIFA 2021 SA2 | `data/raw/abs/seifa_2021_sa2.xlsx` | 2,366 SA2s | 2021 | CC BY 4.0 | 0 missing values; 107 excluded areas |
| 16 | ABS SA2 boundary shapefile | `data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/` | 2,473 polygons | ASGS 2021 | CC BY 4.0 | EPSG:7844; 19 null-geometry rows |
| 17 | State participation summary | `data/raw/state_reports/state_participation_summary.csv` | 63 rows | Mixed 2021-22 to 2024-25 | Derived | Blast definitions inconsistent across states; ACT 3+ seasons stale |

---

## 4. Four-Layer Architecture

### Layer 0: Raw (Untouched Source Files)

**Location:** `data/raw/`  
**Rule:** Files in Layer 0 are **never modified**. The pipeline reads from them but writes nothing back.  
**Contents:** Exactly as downloaded from source providers. File checksums are logged at first pipeline run.

```
data/raw/
â”œâ”€â”€ census/
â”‚   â””â”€â”€ census_timeseries.csv
â”œâ”€â”€ ausplay/
â”‚   â”œâ”€â”€ ausplay_national_2026-10.xlsx
â”‚   â”œâ”€â”€ ausplay_by_sport_2026-10.xlsx
â”‚   â”œâ”€â”€ ausplay_vic_2026-10.xlsx
â”‚   â”œâ”€â”€ ausplay_nsw_2026-10.xlsx
â”‚   â”œâ”€â”€ ausplay_national_2023-07_2024-06.xlsx
â”‚   â”œâ”€â”€ ausplay_by_sport_2023-07_2024-06.xlsx
â”‚   â”œâ”€â”€ ausplay_national_2022-07_2023-06.xlsx
â”‚   â”œâ”€â”€ ausplay_by_sport_2022-07_2023-06.xlsx
â”‚   â””â”€â”€ ausplay_vic_2022-07_2023-06.xlsx
â”œâ”€â”€ clubs/
â”‚   â””â”€â”€ osm_cricket_australia.json
â”œâ”€â”€ infrastructure/
â”‚   â”œâ”€â”€ datavic_sport_facilities.xlsx
â”‚   â””â”€â”€ osm_cricket_victoria.json
â”œâ”€â”€ abs/
â”‚   â”œâ”€â”€ population_by_age_sa2.xlsx
â”‚   â”œâ”€â”€ census_2021_gcp_vic.zip
â”‚   â”œâ”€â”€ seifa_2021_sa2.xlsx
â”‚   â””â”€â”€ boundaries/
â”‚       â””â”€â”€ SA2_2021_AUST_GDA2020/
â””â”€â”€ state_reports/
    â”œâ”€â”€ state_participation_summary.csv
    â””â”€â”€ [state PDF files]
```

---

### Layer 1: Staging (Standardised, Validated, Schema-Enforced)

**Location:** `data/staging/` (CSV files) and within `data/analytical/cricketatlas.duckdb` (staging tables)  
**Purpose:** Parse raw files, normalise column names and data types, enforce schemas via Pandera, flag quality issues, and load into DuckDB.  
**Key operations:** Column renaming, data type casting, NA handling, deduplication, range checks, series-break flagging, CRS conversion for spatial data.

Each staging table is defined with a Pandera schema (see `planning/DATA_VALIDATION_PLAN.md`) before data is accepted into Layer 2.

---

### Layer 2: Analytical (DuckDB Fact/Dimension Model)

**Location:** `data/analytical/cricketatlas.duckdb`  
**Purpose:** Star schema fact and dimension tables. Joined, enriched, and aggregated within DuckDB. This is the analytical source of truth.  
**Key operations:** Dimension key assignment, spatial joins (SA2 code assignment to facility coordinates), computation of derived measures (YoY growth, CAGR, density), construction of composite opportunity scores.

The DuckDB database persists to disk. Pipeline scripts connect via `duckdb.connect('data/analytical/cricketatlas.duckdb')`.

---

### Layer 3: Export (Pre-Computed Static Output Files)

**Location:** `data/export/`  
**Purpose:** Pre-computed files consumed by the frontend at build time (not at runtime) and by Power BI as refreshable data sources.  
**Formats:** JSON (frontend maps/charts), Parquet (Power BI and large datasets), CSV (Power BI fallback, tabular exports).  
**Key principle:** No join logic runs in the browser. Every file at this layer is query-ready.

---

## 5. SQL DDL â€” Staging Layer (Layer 1)

Staging tables are loaded into DuckDB after Pandera validation passes. These tables mirror the raw data structure with normalised types and quality flags.

```sql
-- ============================================================
-- STAGING: Census time series
-- ============================================================
CREATE OR REPLACE TABLE stg_census_timeseries (
    season              VARCHAR(7)      NOT NULL,  -- e.g. '2023-24'
    metric              VARCHAR(100)    NOT NULL,  -- snake_case metric name
    value               DOUBLE,                    -- NULL if not found in sources
    source_url          VARCHAR(500),
    publication_date    DATE,
    source_type         VARCHAR(50)     NOT NULL,  -- OFFICIAL_CA | SECONDARY_SOURCE | STATE_ASSOC
    definition_note     TEXT,
    discrepancy_flag    BOOLEAN         NOT NULL DEFAULT FALSE,
    -- Added during staging
    series_break_flag   BOOLEAN         NOT NULL DEFAULT FALSE,  -- TRUE at women+girls 2022-23/2023-24
    source_quality      VARCHAR(20),               -- HIGH | MODERATE | LOW
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STAGING: AusPlay participation estimates (all periods, all geographies)
-- ============================================================
CREATE OR REPLACE TABLE stg_ausplay_estimates (
    period_label        VARCHAR(20)     NOT NULL,  -- e.g. '2025/26FY'
    period_start_date   DATE            NOT NULL,
    period_end_date     DATE            NOT NULL,
    geography_type      VARCHAR(20)     NOT NULL,  -- NATIONAL | STATE
    geography_code      VARCHAR(10),               -- NULL for national; ABS STE code for state
    geography_name      VARCHAR(50),               -- 'Australia' | 'Victoria' | 'New South Wales' etc.
    metric_type         VARCHAR(50)     NOT NULL,  -- TOTAL_ADULTS | ORGANISED_ADULTS | CHILDREN | VOLUNTEERS
    gender              VARCHAR(10)     NOT NULL,  -- ALL | MALE | FEMALE
    age_group           VARCHAR(20),               -- NULL for total; e.g. '15-17' | '25-34'
    participation_rate  DOUBLE,                    -- Decimal (0 to 1); NULL if suppressed
    estimated_count     DOUBLE,                    -- Whole number; NULL if suppressed
    moe_absolute        DOUBLE,                    -- 95% confidence interval absolute MoE
    methodology_era     VARCHAR(20)     NOT NULL,  -- PRE_2023_CATI | POST_2023_ONLINE
    -- Values in thousands for pre-2023 CATI files; normalised to whole numbers during staging
    values_in_thousands BOOLEAN         NOT NULL DEFAULT FALSE,
    suppressed          BOOLEAN         NOT NULL DEFAULT FALSE,
    _source_file        VARCHAR(200),
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STAGING: ABS population estimates by SA2 (5-year bands)
-- ============================================================
CREATE OR REPLACE TABLE stg_abs_population_sa2 (
    sa2_code            VARCHAR(9)      NOT NULL,  -- 9-digit zero-padded
    sa2_name            VARCHAR(200),
    state_code          VARCHAR(1),                -- ABS STE code
    state_name          VARCHAR(50),
    gender              VARCHAR(10)     NOT NULL,  -- MALE | FEMALE | PERSONS
    age_band_0_4        INTEGER,
    age_band_5_9        INTEGER,
    age_band_10_14      INTEGER,
    age_band_15_19      INTEGER,
    age_band_20_24      INTEGER,
    age_band_25_29      INTEGER,
    age_band_30_34      INTEGER,
    age_band_35_39      INTEGER,
    age_band_40_44      INTEGER,
    age_band_45_49      INTEGER,
    age_band_50_54      INTEGER,
    age_band_55_59      INTEGER,
    age_band_60_64      INTEGER,
    age_band_65_69      INTEGER,
    age_band_70_74      INTEGER,
    age_band_75_79      INTEGER,
    age_band_80_84      INTEGER,
    age_band_85_plus    INTEGER,
    total_all_ages      INTEGER,
    reference_year      INTEGER         NOT NULL DEFAULT 2025,
    _source_file        VARCHAR(200),
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STAGING: ABS Census 2021 GCP G04A â€” exact single-year ages, Victoria SA2
-- ============================================================
CREATE OR REPLACE TABLE stg_abs_census_gcp_g04a_vic (
    sa2_code_2021       VARCHAR(9)      NOT NULL,
    -- Male single-year ages 5-17 (the cricket-relevant range)
    age_5_male          INTEGER,
    age_6_male          INTEGER,
    age_7_male          INTEGER,
    age_8_male          INTEGER,
    age_9_male          INTEGER,
    age_10_male         INTEGER,
    age_11_male         INTEGER,
    age_12_male         INTEGER,
    age_13_male         INTEGER,
    age_14_male         INTEGER,
    age_15_male         INTEGER,
    age_16_male         INTEGER,
    age_17_male         INTEGER,
    -- Female single-year ages 5-17
    age_5_female        INTEGER,
    age_6_female        INTEGER,
    age_7_female        INTEGER,
    age_8_female        INTEGER,
    age_9_female        INTEGER,
    age_10_female       INTEGER,
    age_11_female       INTEGER,
    age_12_female       INTEGER,
    age_13_female       INTEGER,
    age_14_female       INTEGER,
    age_15_female       INTEGER,
    age_16_female       INTEGER,
    age_17_female       INTEGER,
    -- Persons totals (computed from Male + Female in source; stored for verification)
    age_5_12_persons    INTEGER,        -- Exact sum: ages 5 through 12
    age_5_17_persons    INTEGER,        -- Exact sum: ages 5 through 17
    reference_year      INTEGER         NOT NULL DEFAULT 2021,
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STAGING: ABS SEIFA 2021 SA2
-- ============================================================
CREATE OR REPLACE TABLE stg_abs_seifa_sa2 (
    sa2_code            VARCHAR(9)      NOT NULL,
    sa2_name            VARCHAR(200),
    irsd_score          DOUBLE,
    irsd_decile         INTEGER,
    irsad_score         DOUBLE,
    irsad_decile        INTEGER,
    ier_score           DOUBLE,
    ier_decile          INTEGER,
    ieo_score           DOUBLE,
    ieo_decile          INTEGER,
    usual_resident_pop  INTEGER,
    reference_year      INTEGER         NOT NULL DEFAULT 2021,
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STAGING: OSM cricket facilities (Victoria)
-- ============================================================
CREATE OR REPLACE TABLE stg_osm_facilities_vic (
    osm_id              BIGINT          NOT NULL,
    osm_type            VARCHAR(10)     NOT NULL,  -- 'node' | 'way'
    name                VARCHAR(500),
    leisure_tag         VARCHAR(50),               -- 'pitch' | 'practice_pitch' | 'sports_centre' etc.
    surface_tag         VARCHAR(50),               -- 'grass' | 'artificial_turf' | 'concrete' etc.
    lit_tag             VARCHAR(10),
    club_tag            VARCHAR(200),
    website_tag         VARCHAR(500),
    lat                 DOUBLE          NOT NULL,  -- WGS84 latitude (EPSG:4326)
    lon                 DOUBLE          NOT NULL,  -- WGS84 longitude (EPSG:4326)
    -- CRS note: OSM coordinates are WGS84. SA2 boundary is EPSG:7844 (GDA2020).
    -- The spatial join (Python/GeoPandas) assigns sa2_code after CRS alignment.
    sa2_code            VARCHAR(9),                -- Assigned via spatial join in Python; NULL until join runs
    source_snapshot_date DATE           NOT NULL,
    licence             VARCHAR(10)     NOT NULL DEFAULT 'ODbL',
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STAGING: DataVic sport facilities (Victoria, cricket rows only)
-- ============================================================
CREATE OR REPLACE TABLE stg_datavic_facilities_vic (
    facility_id         VARCHAR(50)     NOT NULL,
    lga_name            VARCHAR(100),
    facility_name       VARCHAR(500),
    street_address      VARCHAR(500),
    suburb              VARCHAR(100),
    postcode            VARCHAR(4),
    lat                 DOUBLE,                    -- WGS84 (as published)
    lon                 DOUBLE,
    facility_ownership  VARCHAR(100),
    facility_category   VARCHAR(100),
    sports_played       VARCHAR(200),              -- 'Cricket' | 'Cricket (Indoor)'
    surface_type        VARCHAR(100),
    age_of_facility     VARCHAR(50),
    condition_of_facility VARCHAR(50),
    changerooms         VARCHAR(50),
    coord_valid         BOOLEAN         NOT NULL DEFAULT TRUE,  -- FALSE for Woorinen coord inversion
    sa2_code            VARCHAR(9),                -- Assigned via spatial join in Python
    reference_date      DATE            NOT NULL DEFAULT '2020-08-28',
    staleness_years     INTEGER         NOT NULL DEFAULT 6,
    licence             VARCHAR(20)     NOT NULL DEFAULT 'CC BY 4.0',
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STAGING: State participation summary
-- ============================================================
CREATE OR REPLACE TABLE stg_state_participation_summary (
    state_code          VARCHAR(5)      NOT NULL,
    state_name          VARCHAR(50),
    season              VARCHAR(7)      NOT NULL,
    metric              VARCHAR(100)    NOT NULL,
    value               DOUBLE,
    comparability_flag  VARCHAR(50),               -- COMPARABLE | BLAST_DEFINITION_VARIES | STALE_DATA | DIFFERENT_DEFINITION
    comparability_note  TEXT,
    source_type         VARCHAR(50),
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);
```

---

## 6. SQL DDL â€” Analytical Layer (Layer 2)

The analytical layer implements a star schema with conformed dimensions and subject-area fact tables. These tables feed both the frontend exports and the Power BI semantic model.

```sql
-- ============================================================
-- DIMENSION: Date / Season
-- ============================================================
CREATE OR REPLACE TABLE dim_date (
    date_key            INTEGER         PRIMARY KEY,  -- YYYYMMDD integer key
    full_date           DATE            NOT NULL,
    calendar_year       INTEGER         NOT NULL,
    calendar_month      INTEGER         NOT NULL,     -- 1-12
    calendar_quarter    INTEGER         NOT NULL,     -- 1-4
    financial_year      VARCHAR(7)      NOT NULL,     -- e.g. '2024-25' (AUS FY: Jul-Jun)
    cricket_season      VARCHAR(7),                   -- e.g. '2024-25' (Oct-Apr)
    is_cricket_season   BOOLEAN         NOT NULL,     -- TRUE for Oct through Apr months
    ausplay_period      VARCHAR(10),                  -- e.g. '2025/26FY'
    calendar_year_label VARCHAR(10)     NOT NULL,     -- e.g. '2024-25' for display
    is_methodology_break BOOLEAN        NOT NULL DEFAULT FALSE  -- TRUE for dates >= 2023-07-01 in AusPlay context
);

-- ============================================================
-- DIMENSION: Geography (SA2-based)
-- ============================================================
CREATE OR REPLACE TABLE dim_geography (
    geography_key       INTEGER         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    sa2_code            VARCHAR(9)      NOT NULL UNIQUE,
    sa2_name            VARCHAR(200)    NOT NULL,
    sa3_code            VARCHAR(5),
    sa3_name            VARCHAR(200),
    sa4_code            VARCHAR(3),
    sa4_name            VARCHAR(200),
    gcc_code            VARCHAR(5),
    gcc_name            VARCHAR(200),
    state_code          VARCHAR(1)      NOT NULL,     -- ABS STE code: 1=NSW, 2=VIC, etc.
    state_name          VARCHAR(50)     NOT NULL,
    state_abbrev        VARCHAR(5)      NOT NULL,     -- NSW | VIC | QLD | SA | WA | TAS | NT | ACT
    area_sqkm           DOUBLE,
    -- Geometry is managed in GeoPandas, not stored in DuckDB (DuckDB Spatial extension not required)
    -- The centroid lat/lon is stored for export convenience
    centroid_lat        DOUBLE,
    centroid_lon        DOUBLE,
    is_residential      BOOLEAN         NOT NULL DEFAULT TRUE,  -- FALSE for Migratory/Offshore/No usual address
    asgs_edition        INTEGER         NOT NULL DEFAULT 3,     -- ASGS Edition 3 (2021)
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DIMENSION: Demographic (age group and gender)
-- ============================================================
CREATE OR REPLACE TABLE dim_demographic (
    demographic_key     INTEGER         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    age_group           VARCHAR(20)     NOT NULL,     -- e.g. '5-12' | '5-17' | '15-17' | '18-24' etc.
    age_group_lower     INTEGER,                      -- Lower bound of age group
    age_group_upper     INTEGER,                      -- Upper bound (NULL for open-ended e.g. 65+)
    gender              VARCHAR(10)     NOT NULL,     -- ALL | MALE | FEMALE
    age_group_source    VARCHAR(20)     NOT NULL,     -- ABS_5YR | AUSPLAY_BAND | CRICKET_PROGRAM
    is_youth            BOOLEAN         NOT NULL,     -- TRUE if any part of range is 5-17
    is_cricket_blast_eligible BOOLEAN   NOT NULL      -- TRUE for 5-12
);

-- ============================================================
-- FACT: Census participation (CA registered counts)
-- ============================================================
CREATE OR REPLACE TABLE fact_census_participation (
    census_key          INTEGER         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    season              VARCHAR(7)      NOT NULL,     -- e.g. '2023-24'
    state_code          VARCHAR(5),                   -- NULL for national rows
    format              VARCHAR(50)     NOT NULL,     -- TOTAL | BLAST | JUNIOR_CLUB | SENIOR | SCHOOL | INDOOR | WOMEN_GIRLS | KIDS_5_12 | SOUTH_ASIAN
    gender              VARCHAR(10)     NOT NULL,     -- ALL | FEMALE
    count               DOUBLE,                       -- NULL if not found in sources
    source_type         VARCHAR(30)     NOT NULL,     -- OFFICIAL_CA | SECONDARY_SOURCE | STATE_ASSOC | DERIVED
    source_url          VARCHAR(500),
    discrepancy_flag    BOOLEAN         NOT NULL DEFAULT FALSE,
    series_break_flag   BOOLEAN         NOT NULL DEFAULT FALSE,
    -- Women+girls break: TRUE for the 2022-23 'clubs+blast only' row (50,377)
    -- and for the 2023-24 'all formats' row (93,091) where these are on separate metric tracks
    womens_definition   VARCHAR(100),                 -- NULL | 'clubs_blast_only_narrow' | 'all_formats_broad'
    source_note         TEXT,
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FACT: AusPlay participation estimates
-- ============================================================
CREATE OR REPLACE TABLE fact_ausplay_estimates (
    ausplay_key         INTEGER         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    period_label        VARCHAR(20)     NOT NULL,     -- '2025/26FY' | '2024/25FY' | '2023/24FY' | '2022/23FY_CATI'
    period_start_date   DATE            NOT NULL,
    period_end_date     DATE            NOT NULL,
    geography_type      VARCHAR(20)     NOT NULL,     -- NATIONAL | STATE
    geography_code      VARCHAR(10),                  -- NULL for national; ABS STE code for state
    geography_name      VARCHAR(50),
    metric_type         VARCHAR(50)     NOT NULL,     -- TOTAL_ADULTS | ORGANISED_ADULTS | CHILDREN | VOLUNTEERS | VOLUNTEER_COACHES | VOLUNTEER_OFFICIALS | VOLUNTEER_ADMIN
    gender              VARCHAR(10)     NOT NULL,     -- ALL | MALE | FEMALE
    age_group           VARCHAR(20),                  -- NULL for total; e.g. '15-17' | '65+'
    participation_rate  DOUBLE,                       -- Decimal proportion (e.g. 0.0243)
    estimated_count     DOUBLE,                       -- Whole number estimate
    moe_absolute        DOUBLE,                       -- 95% CI absolute MoE (NULL for pre-2023 or state female sub-groups)
    methodology_era     VARCHAR(20)     NOT NULL,     -- PRE_2023_CATI | POST_2023_ONLINE
    is_comparable_to_post2023 BOOLEAN   NOT NULL DEFAULT FALSE,
    -- FALSE for all PRE_2023_CATI rows â€” reinforces the break prohibition
    suppressed          BOOLEAN         NOT NULL DEFAULT FALSE,
    _source_file        VARCHAR(200),
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FACT: SA2 population (from ABS â€” both sources)
-- ============================================================
CREATE OR REPLACE TABLE fact_sa2_population (
    population_key      INTEGER         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    sa2_code            VARCHAR(9)      NOT NULL,
    age_group           VARCHAR(20)     NOT NULL,     -- '5-12_exact' | '5-12_approx' | '5-17_exact' | '0-4' | '5-9' | '10-14' | '5+' | 'all_ages'
    gender              VARCHAR(10)     NOT NULL,     -- PERSONS | MALE | FEMALE
    estimated_population INTEGER        NOT NULL,
    census_year         INTEGER         NOT NULL,     -- 2021 (Census) or 2025 (ERP estimates)
    data_source         VARCHAR(30)     NOT NULL,     -- ABS_CENSUS_2021 | ABS_ERP_2025
    approximation_method VARCHAR(100),               -- NULL for exact Census counts; 'uniform_band_fraction' for ERP estimates
    is_exact            BOOLEAN         NOT NULL,     -- TRUE for Census single-year sums; FALSE for ERP band approximations
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FACT: SA2 SEIFA socioeconomic indices
-- ============================================================
CREATE OR REPLACE TABLE fact_sa2_seifa (
    seifa_key           INTEGER         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    sa2_code            VARCHAR(9)      NOT NULL UNIQUE,
    -- IRSD: Index of Relative Socio-economic Disadvantage
    irsd_score          DOUBLE,
    irsd_decile         INTEGER,        -- 1 = most disadvantaged; 10 = least disadvantaged
    -- IRSAD: Index of Relative Socio-economic Advantage and Disadvantage
    irsad_score         DOUBLE,
    irsad_decile        INTEGER,
    -- IER: Index of Economic Resources
    ier_score           DOUBLE,
    ier_decile          INTEGER,
    -- IEO: Index of Education and Occupation
    ieo_score           DOUBLE,
    ieo_decile          INTEGER,
    usual_resident_pop  INTEGER,
    reference_year      INTEGER         NOT NULL DEFAULT 2021,
    -- Critical caveat: SEIFA is an area-level measure.
    -- Individual-level socioeconomic status may vary substantially within an SA2.
    area_level_only_flag BOOLEAN        NOT NULL DEFAULT TRUE,
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FACT: Facility locations (combined OSM + DataVic)
-- ============================================================
CREATE OR REPLACE TABLE fact_facility_location (
    facility_key        INTEGER         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    facility_id         VARCHAR(100)    NOT NULL UNIQUE,  -- 'OSM_<id>' | 'DV_<facility_id>'
    source              VARCHAR(10)     NOT NULL,     -- OSM | DATAVIC | OSM_DATAVIC (matched to both)
    name                VARCHAR(500),
    lat                 DOUBLE          NOT NULL,     -- WGS84 (EPSG:4326)
    lon                 DOUBLE          NOT NULL,
    geometry_wkt        TEXT,                         -- WKT point geometry for GIS tools
    sa2_code            VARCHAR(9),                   -- Assigned via spatial join (Python/GeoPandas); NULL if outside boundary
    lga_name            VARCHAR(100),
    facility_type       VARCHAR(50),                  -- MATCH_GROUND | TRAINING_NETS | SPORTS_CENTRE | UNKNOWN
    surface_type        VARCHAR(50),
    lit                 BOOLEAN,
    ownership           VARCHAR(100),                 -- NULL for OSM records
    condition_rating    INTEGER,                      -- 1-5; NULL for OSM records; from 2020 DataVic assessment
    reference_date      DATE,                         -- Source snapshot date
    is_current_estimate BOOLEAN         NOT NULL,     -- TRUE for OSM (current); FALSE for DataVic (2020)
    -- Epistemic label: OSM and DataVic confirm physical facility presence at a point in time.
    -- Neither confirms an active, registered cricket club or running program at this location.
    active_club_confirmed BOOLEAN       NOT NULL DEFAULT FALSE,
    licence             VARCHAR(20)     NOT NULL,
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AGGREGATE: SA2 opportunity score (Module 3 â€” Victorian Opportunity Atlas)
-- ============================================================
CREATE OR REPLACE TABLE agg_sa2_opportunity (
    opportunity_key     INTEGER         PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    sa2_code            VARCHAR(9)      NOT NULL UNIQUE,
    sa2_name            VARCHAR(200),
    state_code          VARCHAR(1),
    -- Population denominators
    youth_population_5_12   INTEGER,    -- Exact from Census 2021 G04A
    youth_population_5_17   INTEGER,    -- Exact from Census 2021 G04A
    population_reference_year INTEGER   NOT NULL DEFAULT 2021,
    -- Facility counts
    facility_count_osm       INTEGER    NOT NULL DEFAULT 0,
    facility_count_datavic   INTEGER    NOT NULL DEFAULT 0,
    facility_count_combined  INTEGER    NOT NULL DEFAULT 0,  -- Union of matched + unmatched
    -- Density metrics (PROXY MEASURES â€” physical facilities only, not active programs)
    facilities_per_1000_youth_5_12  DOUBLE,  -- NULL if youth_population_5_12 = 0
    facilities_per_1000_youth_5_17  DOUBLE,
    -- Socioeconomic context
    ieo_score           DOUBLE,
    ieo_decile          INTEGER,        -- 1 = lowest education/occupation; 10 = highest
    irsd_score          DOUBLE,
    irsd_decile         INTEGER,        -- 1 = most disadvantaged
    -- Opportunity score (composite, see Section 8 for formula)
    opportunity_score   DOUBLE,         -- Scaled 0-100; higher = greater unmet potential
    score_component_density_percentile DOUBLE,  -- Inverted facility density (higher = fewer facilities)
    score_component_youth_volume_percentile DOUBLE,  -- Youth population volume
    score_component_seifa_percentile DOUBLE,    -- Lower SEIFA = greater potential unmet need
    -- Epistemic caveats
    caveats             TEXT,           -- JSON array of applicable caveat codes
    -- e.g. ["FACILITY_DATA_PHYSICAL_ONLY", "SEIFA_AREA_LEVEL_ONLY",
    --       "DATAVIC_2020_STALE", "OSM_ACTIVE_CLUB_UNVERIFIED"]
    computation_date    DATE            NOT NULL,
    _loaded_at          TIMESTAMP       NOT NULL DEFAULT NOW()
);
```

---

## 7. Transformation Specifications

### 7.1 Census Time Series (`stg_census_timeseries` â†’ `fact_census_participation`)

**Input:** `data/raw/census/census_timeseries.csv` (79 rows)

**Key transformations:**

1. **Pivot from long to wide then back to fact format.** The source CSV is in long format (one row per season-metric pair). Retain this structure in staging. In the analytical layer, enrich with `series_break_flag` and `womens_definition`.

2. **Women+girls series break handling.** The metric `female_participation` has two incompatible definitions:
   - Seasons 2019-20 to 2022-23: "clubs and Blast only" (narrow) â€” values: 76,400 / NULL / 71,300 / 50,377
   - Seasons 2023-24 onward: "all registered formats" (broad) â€” values: 93,091 and beyond
   - **Action:** Store both definitions as separate rows in `fact_census_participation` with distinct `womens_definition` values. Never compute a continuous YoY growth rate across this boundary. The `series_break_flag` = TRUE is set on the 2022-23 narrow row and the 2023-24 broad row to signal the break to downstream queries.

3. **Secondary source flagging.** Rows sourced from CricExec or ANI wire (2023-24, 2024-25) carry `source_type = 'SECONDARY_SOURCE'`. Any KPI derived from these values propagates the SECONDARY_SOURCE label in export metadata.

4. **Discrepancy handling.** Where multiple values exist for the same season-metric (e.g., Blast 2019-20: 59,300 vs 59,400), both rows are retained with `discrepancy_flag = TRUE`. The contemporaneous primary source figure is flagged as the preferred value via an additional `is_preferred_value` boolean.

5. **Missing value convention.** NULL stored for missing metrics, not zero. Zero means zero participation; NULL means the metric was not found in sources.

---

### 7.2 AusPlay Estimates (`stg_ausplay_estimates` â†’ `fact_ausplay_estimates`)

**Inputs:** 9 AusPlay Excel files

**Key transformations:**

1. **Pre-2023 unit normalisation.** CATI-era files express values in thousands. During staging, multiply by 1,000 and round to integer to produce whole-number counts. Store `values_in_thousands = TRUE` on staging rows; staging script converts before loading into analytical layer.

2. **Methodology era assignment.** Any row extracted from files covering periods before July 2023 receives `methodology_era = 'PRE_2023_CATI'` and `is_comparable_to_post2023 = FALSE`. This cannot be overridden downstream.

3. **Post-2023 three-period series assembly.** Rows from the three post-2023 files (2023/24FY, 2024/25FY, 2025/26FY) form the comparable trend series. The YoY table (Table 36 in the national 2026-10 file) is the canonical source for multi-period trends; individual file data is used for period-specific detail.

4. **MoE assignment.** The MoE lookup table (Table 8 in by-sport files) is loaded as a reference table. MoEs are assigned to fact rows by interpolating from the lookup table based on `estimated_count` and `geography_type`. State-level female subcategory estimates for VIC and NSW are flagged with high relative MoE (>25%) in the `suppressed` field.

5. **Volunteer role decomposition.** Volunteer counts (coaching 76,138 / officiating 40,107 / administrative 47,300 / other 35,564) are stored as separate rows in `fact_ausplay_estimates` with appropriate `metric_type` values (`VOLUNTEER_COACHES`, `VOLUNTEER_OFFICIALS`, etc.).

---

### 7.3 ABS Population Data â†’ `fact_sa2_population`

**Inputs:** `population_by_age_sa2.xlsx` (ERP 2025) and `census_2021_gcp_vic.zip` (Census 2021 G04A)

**Key transformations:**

1. **Exact 5-12 computation (Census source).** For Victoria, sum `Age_yr_5_P` through `Age_yr_12_P` from G04A. This is the preferred denominator for Module 3. Store as `age_group = '5-12_exact'`, `is_exact = TRUE`.

2. **Approximated 5-12 computation (ERP source).** `pop_5_9 + pop_10_14 * (3/5)`. Store as `age_group = '5-12_approx'`, `is_exact = FALSE`, `approximation_method = 'uniform_band_fraction'`.

3. **5-17 exact computation.** From Census G04A, sum all single-year columns 5 through 17. Store as `age_group = '5-17_exact'`.

4. **Exclusion of non-residential SA2s.** The 11 Victorian SA2s with zero youth population (non-residential/industrial) are retained but flagged. The 2 unmatched SA2s from the boundary join (Migratory/Offshore and No usual address) are excluded from rate calculations.

---

### 7.4 Spatial Processing â€” Facility Location â†’ `fact_facility_location`

This transformation requires GeoPandas and runs in a dedicated Python script (`scripts/process_facilities.py`).

**Step 1: CRS Alignment.** 
- OSM coordinates are WGS84 (EPSG:4326).
- ABS boundary shapefile is EPSG:7844 (GDA2020).
- Both datasets are loaded into GeoPandas and the OSM/DataVic points are reprojected: `gdf_osm.to_crs(epsg=7844)`.
- The difference between WGS84 and GDA2020 is negligible for most of Australia (<1 m) but geopandas requires CRS alignment for spatial operations to be computed correctly.

**Step 2: SA2 Code Assignment via Spatial Join.**
```python
gdf_facilities_reprojected = gdf_facilities.to_crs(epsg=7844)
gdf_sa2 = gpd.read_file('data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/SA2_2021_AUST_GDA2020.shp')
gdf_sa2 = gdf_sa2[gdf_sa2.geometry.notna()]  # Remove 19 null-geometry rows
joined = gpd.sjoin(gdf_facilities_reprojected, gdf_sa2[['SA2_CODE21','SA2_NAME21','geometry']],
                   how='left', predicate='within')
```

**Step 3: DataVic Coordinate Validation.**
- The Woorinen Recreation Reserve record has lat/lon transposed. During staging, `coord_valid = FALSE` is set and coordinates are corrected (lat/lon swapped) before spatial processing.
- The 5 DataVic records with missing coordinates are excluded from spatial processing but retained in the table with `sa2_code = NULL`.

**Step 4: Proximity Cross-Match.**
- DataVic and OSM records within 100 m of each other are identified and cross-linked.
- Records matched in both sources receive `source = 'OSM_DATAVIC'`.
- OSM-only records receive `source = 'OSM'`; DataVic-only records receive `source = 'DATAVIC'`.
- `is_current_estimate = TRUE` for OSM-sourced geometries; `FALSE` for DataVic-only records.

---

### 7.5 Opportunity Score Computation â†’ `agg_sa2_opportunity`

This is a derived analytical table, computed by joining `fact_facility_location`, `fact_sa2_population`, `fact_sa2_seifa`, and `dim_geography`.

**Formula (all three components scaled 0-100 and equally weighted):**

```
density_component    = INVERTED percentile rank of (facilities_per_1000_youth_5_12) across Victorian SA2s
                       â€” higher score = fewer facilities relative to youth population = greater opportunity gap

youth_volume_component = percentile rank of (youth_population_5_12) across Victorian SA2s
                         â€” higher score = more youth who could benefit from infrastructure investment

seifa_component      = INVERTED percentile rank of (ieo_decile) across Victorian SA2s
                       â€” higher score = lower education/occupation index = greater unmet potential

opportunity_score    = (density_component + youth_volume_component + seifa_component) / 3
```

**Caveats stored with every row:**
- `FACILITY_DATA_PHYSICAL_ONLY` â€” neither OSM nor DataVic confirms active programs
- `SEIFA_AREA_LEVEL_ONLY` â€” SEIFA measures area characteristics, not individual participants
- `DATAVIC_2020_STALE` â€” DataVic data is from 2020; actual current facility stock may differ
- `OSM_ACTIVE_CLUB_UNVERIFIED` â€” OSM records confirm a cricket pitch was mapped; active club status unverified
- `CENSUS_2021_DENOMINATOR` â€” population denominator is from 2021 Census; growth areas may be undercounted

---

## 8. DuckDB Analytical Views and Key Queries

```sql
-- ============================================================
-- VIEW: National census participation trend (clean series)
-- Excludes discrepancy rows; uses preferred values only
-- ============================================================
CREATE OR REPLACE VIEW v_census_trend_national AS
SELECT
    cp.season,
    cp.format,
    cp.gender,
    cp.count,
    cp.source_type,
    cp.discrepancy_flag,
    cp.series_break_flag,
    cp.womens_definition,
    cp.source_note,
    -- YoY growth (NULL if previous season missing or if series_break_flag is set)
    CASE
        WHEN cp.series_break_flag THEN NULL
        ELSE (cp.count - LAG(cp.count) OVER (
                PARTITION BY cp.format, cp.gender, cp.womens_definition
                ORDER BY cp.season
              )) / NULLIF(LAG(cp.count) OVER (
                PARTITION BY cp.format, cp.gender, cp.womens_definition
                ORDER BY cp.season
              ), 0)
    END AS yoy_growth_rate
FROM fact_census_participation cp
WHERE cp.discrepancy_flag = FALSE
  AND (cp.format = 'TOTAL' OR cp.gender = 'ALL' OR cp.format IN ('BLAST','JUNIOR_CLUB','SCHOOL','INDOOR','WOMEN_GIRLS','KIDS_5_12','SOUTH_ASIAN'))
ORDER BY cp.format, cp.gender, cp.season;

-- ============================================================
-- VIEW: 2027 target progress tracker
-- Baseline: 669,642 (2024-25); Target: 850,000 (2027)
-- ============================================================
CREATE OR REPLACE VIEW v_target_progress_2027 AS
WITH latest_actual AS (
    SELECT count AS latest_count, season AS latest_season
    FROM fact_census_participation
    WHERE format = 'TOTAL' AND gender = 'ALL' AND discrepancy_flag = FALSE
    ORDER BY season DESC
    LIMIT 1
),
target AS (
    SELECT 850000 AS target_2027, 669642 AS baseline_2024_25
),
seasons_remaining AS (
    -- 2024-25 is current baseline; 2027 target is for 2026-27 season (2 seasons remain)
    SELECT 2 AS seasons_to_target
)
SELECT
    la.latest_count,
    la.latest_season,
    t.baseline_2024_25,
    t.target_2027,
    t.target_2027 - la.latest_count AS absolute_gap,
    (t.target_2027 - la.latest_count) / NULLIF(la.latest_count, 0) AS pct_gap,
    -- CAGR required to reach target from latest actual in remaining seasons
    POWER(t.target_2027 / NULLIF(la.latest_count, 0), 1.0 / sr.seasons_to_target) - 1 AS cagr_required,
    -- Progress from baseline
    (la.latest_count - t.baseline_2024_25) / NULLIF(t.target_2027 - t.baseline_2024_25, 0) AS progress_pct
FROM latest_actual la
CROSS JOIN target t
CROSS JOIN seasons_remaining sr;

-- ============================================================
-- VIEW: AusPlay post-2023 trend (comparable series only)
-- ============================================================
CREATE OR REPLACE VIEW v_ausplay_trend_post2023 AS
SELECT
    ae.period_label,
    ae.period_start_date,
    ae.geography_type,
    ae.geography_name,
    ae.metric_type,
    ae.gender,
    ae.age_group,
    ae.participation_rate,
    ae.estimated_count,
    ae.moe_absolute,
    -- YoY within the post-2023 series
    ae.estimated_count - LAG(ae.estimated_count) OVER (
        PARTITION BY ae.geography_type, ae.geography_name, ae.metric_type, ae.gender, ae.age_group
        ORDER BY ae.period_start_date
    ) AS yoy_abs_change,
    ae.methodology_era
FROM fact_ausplay_estimates ae
WHERE ae.methodology_era = 'POST_2023_ONLINE'
  AND ae.suppressed = FALSE
ORDER BY ae.metric_type, ae.geography_name, ae.period_start_date;

-- ============================================================
-- VIEW: Victorian SA2 opportunity atlas summary
-- ============================================================
CREATE OR REPLACE VIEW v_vic_opportunity_atlas AS
SELECT
    opp.sa2_code,
    opp.sa2_name,
    dg.state_name,
    dg.centroid_lat,
    dg.centroid_lon,
    opp.youth_population_5_12,
    opp.facility_count_combined,
    opp.facilities_per_1000_youth_5_12,
    opp.ieo_decile,
    opp.irsd_decile,
    opp.opportunity_score,
    opp.score_component_density_percentile,
    opp.score_component_youth_volume_percentile,
    opp.score_component_seifa_percentile,
    opp.caveats,
    opp.computation_date
FROM agg_sa2_opportunity opp
JOIN dim_geography dg ON dg.sa2_code = opp.sa2_code
WHERE dg.state_code = '2'  -- Victoria only
  AND dg.is_residential = TRUE
ORDER BY opp.opportunity_score DESC;

-- ============================================================
-- VIEW: Pipeline data quality summary (Module 4 inputs)
-- ============================================================
CREATE OR REPLACE VIEW v_data_quality_summary AS
SELECT
    'fact_census_participation' AS table_name,
    COUNT(*) AS total_rows,
    SUM(CASE WHEN count IS NULL THEN 1 ELSE 0 END) AS null_count_rows,
    SUM(CASE WHEN discrepancy_flag = TRUE THEN 1 ELSE 0 END) AS discrepancy_rows,
    SUM(CASE WHEN series_break_flag = TRUE THEN 1 ELSE 0 END) AS series_break_rows,
    SUM(CASE WHEN source_type = 'OFFICIAL_CA' THEN 1 ELSE 0 END) AS official_source_rows,
    SUM(CASE WHEN source_type = 'SECONDARY_SOURCE' THEN 1 ELSE 0 END) AS secondary_source_rows,
    NOW() AS computed_at
FROM fact_census_participation
UNION ALL
SELECT
    'fact_ausplay_estimates',
    COUNT(*),
    SUM(CASE WHEN estimated_count IS NULL THEN 1 ELSE 0 END),
    0,
    0,
    SUM(CASE WHEN methodology_era = 'POST_2023_ONLINE' THEN 1 ELSE 0 END),
    SUM(CASE WHEN suppressed = TRUE THEN 1 ELSE 0 END),
    NOW()
FROM fact_ausplay_estimates
UNION ALL
SELECT
    'fact_facility_location',
    COUNT(*),
    SUM(CASE WHEN sa2_code IS NULL THEN 1 ELSE 0 END),
    0,
    0,
    SUM(CASE WHEN source = 'OSM' THEN 1 ELSE 0 END),
    SUM(CASE WHEN source = 'DATAVIC' THEN 1 ELSE 0 END),
    NOW()
FROM fact_facility_location;
```

---

## 9. Export File Specifications â€” Layer 3

All files are written to `data/export/`. The pipeline script `scripts/export_data.py` reads from the DuckDB analytical layer and produces these files.

### Module 1: National Participation Monitor

| File | Format | Columns | Purpose | Consuming Module |
|---|---|---|---|---|
| `export/m1_census_trend_national.json` | JSON | season, format, gender, count, source_type, series_break_flag, womens_definition, yoy_growth_rate | Line charts and YoY table in Module 1 | M1 |
| `export/m1_target_progress_2027.json` | JSON | latest_count, latest_season, baseline, target_2027, absolute_gap, pct_gap, cagr_required, progress_pct | Progress tracker KPI tiles | M1 |
| `export/m1_format_decomposition.json` | JSON | season, format, count, source_type | Format breakdown stacked bar/area chart | M1 |
| `export/m1_demographic_trends.json` | JSON | season, metric, value, definition_era, series_break_flag | Women+girls, kids 5-12, South Asian panels | M1 |
| `export/m1_state_comparison.json` | JSON | state_code, state_name, season, metric, value, comparability_flag | State comparison (growth rates, with flags) | M1 |

### Module 2: Cricket Participation Explorer (AusPlay)

| File | Format | Columns | Purpose | Consuming Module |
|---|---|---|---|---|
| `export/m2_ausplay_national_trend.json` | JSON | period_label, metric_type, gender, age_group, participation_rate, estimated_count, moe_absolute, methodology_era | AusPlay time-series chart | M2 |
| `export/m2_ausplay_methodology_break.json` | JSON | pre_2023_estimate, post_2023_baseline, methodology_note | Break documentation card | M2 |
| `export/m2_ausplay_organised_split.json` | JSON | period_label, total_adults, organised_adults, informal_adults, pct_organised | Organised vs informal donut/bar | M2 |
| `export/m2_ausplay_age_profile.json` | JSON | period_label, age_group, participation_rate, estimated_count, gender | Age group bar chart | M2 |
| `export/m2_ausplay_volunteers.json` | JSON | period_label, role_type, estimated_count, moe_note | Volunteer breakdown chart | M2 |
| `export/m2_ausplay_state_comparison.json` | JSON | period_label, state_name, metric_type, estimated_count, participation_rate | NSW vs VIC vs National | M2 |

### Module 3: Victorian Opportunity Atlas

| File | Format | Columns | Purpose | Consuming Module |
|---|---|---|---|---|
| `export/m3_sa2_opportunity_atlas.geojson` | GeoJSON | sa2_code, sa2_name, centroid_lat, centroid_lon, youth_population_5_12, facility_count_combined, facilities_per_1000_youth_5_12, ieo_decile, irsd_decile, opportunity_score, caveats | Interactive choropleth map | M3 |
| `export/m3_facility_locations.geojson` | GeoJSON | facility_key, source, name, lat, lon, facility_type, sa2_code, is_current_estimate | Facility point layer on map | M3 |
| `export/m3_sa2_summary_table.parquet` | Parquet | All columns from agg_sa2_opportunity + sa2_name | Downloadable data table / Power BI | M3, Power BI |
| `export/m3_opportunity_scatter.json` | JSON | sa2_code, facilities_per_1000_youth, ieo_decile, youth_population_5_12, opportunity_score | SEIFA vs density scatter chart | M3 |

### Module 4: Data Quality Observatory

| File | Format | Columns | Purpose | Consuming Module |
|---|---|---|---|---|
| `export/m4_validation_results.json` | JSON | run_id, table_name, check_name, status, row_count, fail_count, fail_pct, severity, notes | Pipeline run quality dashboard | M4 |
| `export/m4_source_quality_scores.json` | JSON | source_id, source_name, completeness_score, timeliness_score, consistency_score, overall_quality | Per-source quality tiles | M4 |
| `export/m4_series_breaks.json` | JSON | series_id, break_type, break_date, description, affected_metrics, action_taken | Series break documentation | M4 |
| `export/m4_discrepancy_register.json` | JSON | discrepancy_id, season, metric, value_a, value_b, source_a, source_b, resolution | Known discrepancy register | M4 |

### Power BI Supplementary Exports

| File | Format | Columns | Purpose | Consuming Module |
|---|---|---|---|---|
| `export/powerbi/dim_date.parquet` | Parquet | All dim_date columns | Power BI date dimension | Power BI |
| `export/powerbi/dim_geography.parquet` | Parquet | All dim_geography columns | Power BI geography dimension | Power BI |
| `export/powerbi/fact_census_participation.parquet` | Parquet | All fact_census_participation columns | Power BI participation fact | Power BI |
| `export/powerbi/fact_ausplay_estimates.parquet` | Parquet | All fact_ausplay_estimates columns | Power BI AusPlay fact | Power BI |
| `export/powerbi/agg_sa2_opportunity.parquet` | Parquet | All agg_sa2_opportunity columns | Power BI opportunity aggregate | Power BI |

---

## 10. CRS Handling

**Problem:** The ABS SA2 boundary shapefile uses EPSG:7844 (GDA2020 geographic coordinates). OpenStreetMap data uses EPSG:4326 (WGS84). These are distinct CRS definitions and geopandas requires alignment before spatial operations.

**Practical impact:** The difference between WGS84 and GDA2020 for Australian coordinates is approximately 1.5â€“2 cm in position. This is negligible for community-level geographic analysis. However, geopandas will refuse to perform spatial joins between geodataframes with mismatched CRS definitions.

**Resolution procedure (in `scripts/process_facilities.py`):**

```python
import geopandas as gpd

# Load SA2 boundary (EPSG:7844)
gdf_sa2 = gpd.read_file(
    'data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/SA2_2021_AUST_GDA2020.shp'
)
# Remove 19 null-geometry SA2s
gdf_sa2 = gdf_sa2[gdf_sa2.geometry.notna()].copy()

# Load OSM facilities as WGS84 points
gdf_osm = gpd.GeoDataFrame(
    osm_df,
    geometry=gpd.points_from_xy(osm_df['lon'], osm_df['lat']),
    crs='EPSG:4326'
)
# Reproject to match SA2 boundary CRS
gdf_osm_reprojected = gdf_osm.to_crs(epsg=7844)

# Load DataVic facilities similarly
gdf_datavic = gpd.GeoDataFrame(
    datavic_df[datavic_df['coord_valid'] == True],
    geometry=gpd.points_from_xy(datavic_df['lon'], datavic_df['lat']),
    crs='EPSG:4326'
)
gdf_datavic_reprojected = gdf_datavic.to_crs(epsg=7844)

# Spatial join to assign SA2 codes
gdf_osm_joined = gpd.sjoin(
    gdf_osm_reprojected,
    gdf_sa2[['SA2_CODE21', 'SA2_NAME21', 'geometry']],
    how='left',
    predicate='within'
)

# For export to frontend (MapLibre GL JS, WGS84 expected): reproject back
gdf_export = gdf_osm_joined.to_crs(epsg=4326)
```

**Frontend map display:** MapLibre GL JS and GeoJSON both expect WGS84 (EPSG:4326). All GeoJSON files in Layer 3 (`export/`) use EPSG:4326. The reprojection to EPSG:7844 is an internal pipeline step only.

---

## 11. Power BI Dual-Use Design

The Layer 2 tables are designed for direct import into the Power BI semantic model (Phase 8). The following design decisions support this:

### Table mapping to Power BI semantic model

| DuckDB Table | Power BI Role | Relationship |
|---|---|---|
| `dim_date` | Date dimension | `dim_date[date_key]` â†’ FK in time-stamped facts |
| `dim_geography` | Geography dimension | `dim_geography[sa2_code]` â†’ FK in SA2-grained facts |
| `dim_demographic` | Demographic dimension | `dim_demographic[demographic_key]` â†’ FK in population and AusPlay facts |
| `fact_census_participation` | Participation fact | M:1 to `dim_date` via `season`; no geography key (national grain) |
| `fact_ausplay_estimates` | Survey estimates fact | M:1 to `dim_date` via `period_label`; geography denormalised into fact |
| `fact_sa2_population` | Population fact | M:1 to `dim_geography` via `sa2_code` |
| `fact_sa2_seifa` | SEIFA attributes | M:1 to `dim_geography` via `sa2_code`; can be used as extended dimension |
| `fact_facility_location` | Infrastructure fact | M:1 to `dim_geography` via `sa2_code` |
| `agg_sa2_opportunity` | Opportunity pre-aggregate | M:1 to `dim_geography`; used in Module 3 map report |

### Power BI-specific column conventions

- All integer keys use `_key` suffix (e.g., `geography_key`, `census_key`)
- Boolean columns named with `is_` or `has_` prefix for clarity in DAX
- `series_break_flag` and `is_comparable_to_post2023` are boolean columns that drive DAX CALCULATE filters to prevent accidental cross-series aggregation
- `source_type` as a slicer dimension enables dashboard users to filter to OFFICIAL_CA sources only

### DAX measures to be defined in Phase 8

The following measures are specified here but built in Phase 8:

| Measure name | Table | Formula intent |
|---|---|---|
| `[Total Registered (Latest Season)]` | fact_census_participation | MAX season WHERE format=TOTAL AND discrepancy_flag=FALSE |
| `[YoY Growth %]` | fact_census_participation | Current season vs prior season, same format/gender, no break |
| `[2027 Target Gap]` | fact_census_participation | 850,000 âˆ’ [Total Registered (Latest Season)] |
| `[CAGR to 2027]` | fact_census_participation | Compound annual growth rate from latest to target |
| `[AusPlay Cricket Rate (National)]` | fact_ausplay_estimates | Latest post-2023 participation rate |
| `[Facilities per 1000 Youth]` | agg_sa2_opportunity | Filtered to selected SA2 or geography level |
| `[Opportunity Score]` | agg_sa2_opportunity | Pre-computed; used directly |

---

*Architecture document version 1.0. This document governs all Phase 2 pipeline development. Any deviation from the specified schema requires a documented change with version increment.*

