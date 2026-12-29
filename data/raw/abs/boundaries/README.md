# ABS SA2 Boundaries — Download Instructions

The raw ABS ASGS SA2 boundary shapefiles are excluded from this repository. The largest file (SA2_2021_AUST_GDA2020.shp) is 68 MB, which exceeds the practical limit for git-tracked source files.

**Licence:** Creative Commons Attribution 4.0 International (CC BY 4.0)
**Source:** Australian Bureau of Statistics

## Download

1. Go to [ABS Digital Boundary Files](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs-edition-3/jul2021-jun2026/access-and-downloads/digital-boundary-files)
2. Download **SA2 2021 ASGS Edition 3** — GDA2020 Shapefile zip

**Expected filename:** `SA2_2021_AUST_SHP_GDA2020.zip`

## Setup

Extract the zip and place the contents at:

```
data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/
  SA2_2021_AUST_GDA2020.shp
  SA2_2021_AUST_GDA2020.dbf
  SA2_2021_AUST_GDA2020.prj
  SA2_2021_AUST_GDA2020.shx
```

The pipeline reads the shapefile in step `scripts/pipeline/06_boundaries.py`.

## Note

The processed output `data/processed/boundaries/sa2_vic_4326.geojson` (Victoria only, reprojected to WGS 84) is committed to this repository. If you only need to run the frontend, the shapefile is not required.

## Attribution

Australian Bureau of Statistics. *Statistical Area Level 2, 2021 ASGS Edition 3*. CC BY 4.0. https://www.abs.gov.au
