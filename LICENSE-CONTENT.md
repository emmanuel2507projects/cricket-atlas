# Content and Data Licensing

## Original analytical content

The original analytical documents in `docs/` and research outputs in `docs/research/` are
licensed under Creative Commons Attribution 4.0 International (CC BY 4.0).

    CricketAtlas — original analytical content
    Copyright (c) 2026 Emmanuel Martin
    CC BY 4.0: https://creativecommons.org/licenses/by/4.0/

This applies to documents that do not reproduce or substantially derive from third-party
copyrighted material.

---

## Processed data files

### Open Database Licence (ODbL 1.0)

The following processed data files contain records derived from OpenStreetMap data, which is
licensed under the Open Database Licence (ODbL 1.0). Under ODbL share-alike requirements,
Derivative Databases produced from ODbL-licensed data must also be made available under ODbL.

Files subject to ODbL 1.0:

    data/raw/clubs/osm_cricket_australia.json
    data/raw/infrastructure/osm_cricket_victoria.json
    data/processed/exports/vic_facilities_canonical.json
    data/processed/exports/vic_opportunity_atlas_v2.json
    data/processed/analytical/cricket_atlas.duckdb  (tables: facilities, sa2_metrics)
    data/processed/powerbi_exports/powerbi_facilities.csv
    data/processed/powerbi_exports/powerbi_sa2_metrics.csv

ODbL 1.0 full text: https://opendatacommons.org/licenses/odbl/1-0/

**OpenStreetMap attribution:**
Data from OpenStreetMap contributors, licensed under ODbL 1.0.
https://www.openstreetmap.org/copyright

The DataVic Sport Facilities Victoria dataset (CC BY 4.0) is combined with OpenStreetMap
records in the canonical facility dataset. Where ODbL and CC BY 4.0 data are merged into
a single Derivative Database, ODbL governs the combined output.

### Creative Commons Attribution 4.0 (CC BY 4.0)

Processed data files derived solely from ABS and AusPlay sources:

    data/processed/exports/ausplay_estimates.json
    data/processed/exports/national_participation.json
    data/processed/exports/data_quality_report.json
    data/processed/exports/metadata.json
    data/processed/boundaries/sa2_vic_4326.geojson
    data/processed/powerbi_exports/powerbi_ausplay_estimates.csv
    data/processed/powerbi_exports/powerbi_registered_participation.csv
    data/processed/powerbi_exports/powerbi_dim_sa2.csv
    data/processed/powerbi_exports/powerbi_dim_season.csv

---

## Third-party source data (raw)

| Dataset | Licence | Source |
|---|---|---|
| AusPlay national and state tables | CC BY 3.0 AU | Australian Sports Commission |
| ABS Population by Age SA2 | CC BY 4.0 | Australian Bureau of Statistics |
| ABS SEIFA 2021 SA2 | CC BY 4.0 | Australian Bureau of Statistics |
| ABS SA2 Boundaries 2021 | CC BY 4.0 | Australian Bureau of Statistics |
| OpenStreetMap cricket facilities | ODbL 1.0 | OpenStreetMap contributors |
| DataVic Sport Facilities Victoria | CC BY 4.0 | Victorian Government (data.vic.gov.au) |
| Cricket Australia annual census figures | Public report (aggregate figures) | Cricket Australia |
| State cricket association reports | Copyright — reference only, not redistributed | Respective state associations |

---

## Photographs

All photographs in `public/images/` are AI-generated and are illustrative only. CricketAtlas
holds the generation rights to these images. They are not photographs of real people or
real cricket venues. All rights reserved.
