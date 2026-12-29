# CricketAtlas

**Understanding Australian community cricket through data.**

[![CI](https://github.com/emmanuel2507projects/cricket-atlas/actions/workflows/ci.yml/badge.svg)](https://github.com/emmanuel2507projects/cricket-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

<img src="public/images/homepage-hero.webp" alt="CricketAtlas — community cricket at golden hour" width="100%">

---

**Live site:** [cricketatlas.pages.dev](https://cricketatlas.pages.dev/)

CricketAtlas addresses a single research question: **where could cricket grow next?**

It combines seven public datasets into a reproducible Python data pipeline that scores 516 Victorian communities on their readiness for cricket participation growth. The resulting Victorian Opportunity Atlas, National Participation Monitor, and Cricket Participation Explorer are published as a client-side React application.

This is an independent research project. CricketAtlas is not affiliated with Cricket Australia or any cricket governing body.

---

## The Victorian Opportunity Atlas

The flagship module. Each of Victoria's 516 eligible Statistical Areas Level 2 (SA2) receives a composite opportunity score derived from three publicly available indicators:

- **Youth population density** — proportion of residents aged approximately 5-17, from the 2021 ABS Census
- **Facility gap** — inverse of the canonical cricket facility count per 1,000 youth residents, after entity resolution across two infrastructure datasets
- **Socioeconomic accessibility** — SEIFA Index of Relative Socioeconomic Disadvantage (IRSD), 2021

Weights: 40% youth density, 40% facility gap, 20% IRSD. All scores are provisional and labelled as such.

<!-- Screenshots: replace the lines below with actual captures before the public push.
     See docs/screenshots/README.md for guidance. -->

**Opportunity Atlas — map view**

> *[Add screenshot: docs/screenshots/atlas-overview.png]*

**SA2 detail panel — score breakdown**

> *[Add screenshot: docs/screenshots/atlas-detail.png]*

### Scoring validation

The score is tested against eight weight configurations, three normalisation methods, and an alternative SEIFA index. Key validation results `[VERIFIED FACT]`:

- Rank correlation between baseline and all eight tested weight alternatives: typically > 0.80
- Rank correlation between IEO-based and IRSD-based models: 0.969
- 83 SA2s consistently appear in the top 20% across 75% or more of tested weight configurations — these are the most robust high-priority communities regardless of methodological choice
- 8 SA2s flag simultaneously high on all three independent indicators (youth density, facility gap, low IRSD)

Full methodology and sensitivity results: [`docs/methodology/opportunity-scoring.md`](docs/methodology/opportunity-scoring.md)

---

## National Participation Monitor

Seven seasons of registered Cricket Australia participation data, from 2019-20 to 2025-26.

**Participation series** (epistemic labels preserved from source quality assessment):

| Season | Registered participants | Source quality | YoY change |
|---|---|---|---|
| 2019-20 | 709,957 | Primary | — |
| 2020-21 | 539,424 | Primary | -24.0% (COVID) |
| 2021-22 | 598,931 | Primary | +11.0% |
| 2022-23 | 627,693 | Primary | +4.8% |
| 2023-24 | 661,161 | Secondary `[ASSUMPTION]` | +5.3% |
| 2024-25 | 669,642 | Secondary `[ASSUMPTION]` | +1.3% |
| 2025-26 | 670,183 | CA annual report `[ASSUMPTION]` | +0.1% |

> *[Add screenshot: docs/screenshots/participation-chart.png]*

**Key findings:**

- Participation has not recovered to its 2019-20 peak of 709,957. The 2025-26 figure of approximately 670,183 sits 5.6% below that level, six seasons later. `[VERIFIED FACT for primary seasons; ASSUMPTION for 2023-24 onwards]`
- Post-COVID recovery CAGR (2021-22 to 2025-26): +2.85% per year. `[DERIVED — includes secondary sources]`
- Growth decelerated to near-zero (+0.1%) in 2025-26. `[ASSUMPTION — primary URL unconfirmed]`
- Cricket Blast grew from approximately 59,350 (2019-20) to 90,000 (2025-26), a 52% increase. `[VERIFIED FACT for 2019-20; ASSUMPTION for 2025-26]`
- Junior Club Cricket moved in the opposite direction: 114,400 (2021-22) to 104,913 (2023-24). `[VERIFIED FACT (2021-22); ASSUMPTION (2023-24)]`

**Analytical boundary:** The 2023-24 and 2024-25 figures are sourced from secondary news reporting pending primary CA verification. The 2025-26 figure comes from the CA FY26 Annual Report as cited by several news sources; the primary cricket.com.au census article URL has not been confirmed. All findings derived from these figures carry `[ASSUMPTION]` status.

Full analysis: [`docs/research/national-participation.md`](docs/research/national_participation_analysis.md)

---

## Research questions

| Question | Module | Status |
|---|---|---|
| Where are the highest-opportunity communities for cricket growth across Victoria? | Opportunity Atlas | Live |
| Has registered participation recovered from COVID-19, and at what rate? | Participation Monitor | Live |
| What does AusPlay survey data show about cricket participation trends, and how does the July 2023 methodology change affect comparisons? | Participation Explorer | Live |
| What is the geographic distribution of cricket infrastructure relative to youth population and socioeconomic context? | Opportunity Atlas | Live |
| How sensitive is the opportunity score to weight and normalisation choices? | Methodology documentation | Complete |

---

## Architecture

```
Raw data (7 public sources)
        │
        ▼
  Python pipeline (10 steps)
  pandas · GeoPandas · DuckDB · Pandera
        │
        ├── Parquet staging files (local only)
        │
        ├── cricket_atlas.duckdb  (committed)
        │
        └── JSON / CSV exports  (committed)
                │
                ▼
      React TypeScript frontend
      Vite · Tailwind CSS · ECharts · MapLibre GL JS
                │
                ▼
         Cloudflare Pages
      cricketatlas.pages.dev
```

For a detailed description of each pipeline step and data model: [`docs/methodology/data-pipeline.md`](docs/methodology/data-pipeline.md)

---

## Modules

| # | Module | Description | Status |
|---|---|---|---|
| 1 | **National Participation Monitor** | Seven seasons of registered participation, COVID recovery, demographic breakdown, 2027 target progress | Live |
| 2 | **Cricket Participation Explorer** | AusPlay survey analysis with the July 2023 methodology break explicitly marked | Live |
| 3 | **Victorian Opportunity Atlas** | Composite opportunity score across 516 Victorian SA2 communities | Live — flagship |
| 4 | **Behind the Data** | Sources, definitions, scoring methodology, analytical limitations | Live |
| 5 | **Data Quality Observatory** | Pipeline validation outputs | Planned |
| 6 | **Participation Strategy Lab** | Growth scenario modelling | Planned |

---

## Data sources

| Dataset | Licence | Local path |
|---|---|---|
| AusPlay national and state tables | CC BY 3.0 AU | `data/raw/ausplay/` |
| ABS Population by Age SA2 | CC BY 4.0 | `data/raw/abs/` |
| ABS SEIFA 2021 SA2 | CC BY 4.0 | `data/raw/abs/` |
| ABS SA2 Boundaries 2021 | CC BY 4.0 | `data/raw/abs/boundaries/` (download separately) |
| OpenStreetMap cricket facilities | ODbL 1.0 | `data/raw/clubs/`, `data/raw/infrastructure/` |
| DataVic Sport Facilities Victoria | CC BY 4.0 | `data/raw/infrastructure/` |
| Cricket Australia annual census | Public report (aggregate figures) | `data/raw/census/` |

**OpenStreetMap attribution:** Data from OpenStreetMap contributors, licensed under ODbL 1.0. https://www.openstreetmap.org/copyright

The processed facility and opportunity atlas datasets are derived from OpenStreetMap data and are therefore subject to ODbL 1.0 share-alike requirements. See [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md) for the full data licensing breakdown.

---

## Reproducing the analysis

### Prerequisites

- Python 3.11
- Node.js 22 (see `.nvmrc`)

### Python pipeline

The pipeline downloads no external data. All source files must be in `data/raw/` before running.

The ABS SA2 boundary shapefile (68 MB) is excluded from this repository and must be downloaded separately. See [`data/raw/abs/boundaries/README.md`](data/raw/abs/boundaries/README.md).

State association annual report PDFs are reference documents, not pipeline inputs. They are not redistributed here. See [`data/raw/state_reports/README.md`](data/raw/state_reports/README.md).

```bash
pip install -r requirements.txt
python scripts/run_pipeline.py
```

Pipeline outputs land in `data/processed/`. The frontend reads from the JSON files in `data/processed/exports/` and `public/data/processed/`.

### Frontend

```bash
npm install
npm run dev        # development server at localhost:5173
npm run build      # production build to dist/
npm run preview    # preview the production build locally
```

The processed data files are committed to `public/data/processed/` and are included in the build. The frontend does not require the Python pipeline to have been run locally.

### Running tests

```bash
# Frontend unit tests
npm test

# Pipeline tests
pytest tests/pipeline/ -v
```

Pipeline tests that read parquet staging files skip automatically when those files are absent (staging files are excluded from this repository). Tests that run against committed files — the DuckDB database, exported JSON, and processed GeoJSON — run unconditionally.

---

## Repository structure

```
cricket-atlas/
├── data/
│   ├── raw/                    Source data files
│   │   ├── abs/                ABS population, SEIFA, boundaries (shapefile via README)
│   │   ├── ausplay/            AusPlay national and state Excel tables
│   │   ├── census/             Cricket Australia registration timeseries
│   │   ├── clubs/              OSM and DataVic club/facility data
│   │   ├── infrastructure/     OSM and DataVic infrastructure cross-comparison
│   │   └── state_reports/      Participation summary CSV; PDFs via README
│   └── processed/
│       ├── analytical/         cricket_atlas.duckdb — 7 tables
│       ├── boundaries/         sa2_vic_4326.geojson — 516 Victorian SA2s, WGS 84
│       ├── exports/            JSON data files served to the frontend
│       └── powerbi_exports/    Relational CSVs for Power BI
├── docs/
│   ├── methodology/            Scoring model, pipeline design, KPI dictionary
│   ├── research/               Analytical findings and workstream reports
│   └── data-sources/           Dataset provenance and verification
├── public/
│   ├── data/processed/         Build copies of frontend data files
│   └── images/                 AI-generated illustrative photographs
├── scripts/
│   ├── pipeline/               Steps 01-10: census → ausplay → facilities →
│   │                           population → seifa → boundaries → sa2 join →
│   │                           opportunity score → duckdb → exports
│   └── analysis/               EDA and analytical scripts
├── src/                        React TypeScript frontend
│   ├── components/
│   ├── hooks/
│   ├── modules/atlas/          Victorian Opportunity Atlas module
│   └── pages/
├── tests/
│   ├── pipeline/               pytest suite (47 tests)
│   └── participationCalculations.test.ts
├── .github/workflows/ci.yml    CI: frontend build + unit tests + pipeline tests
├── CITATION.cff
├── LICENSE                     MIT (code)
└── LICENSE-CONTENT.md          Content and data licensing details
```

---

## Analytical constraints

- AusPlay survey estimates and registered participation counts are distinct measures and are never combined or treated as equivalent.
- The AusPlay methodology changed in July 2023. Pre- and post-2023 series are not directly comparable. CricketAtlas marks this boundary explicitly.
- Cricket Australia's women+girls participation definition changed between 2022-23 and 2023-24. The trend is split at this boundary.
- Geographic analysis maps physical cricket infrastructure. It does not confirm active clubs, running programmes, or access by transport.
- No individual-level retention, acquisition or conversion rates are calculated — only aggregate trend analysis.
- The opportunity score is composite and provisional. It identifies communities where multiple indicators align; it does not determine which specific intervention is appropriate.

---

## License

Code (`src/`, `scripts/`, `tests/`): [MIT](LICENSE)

Content and data: see [LICENSE-CONTENT.md](LICENSE-CONTENT.md). Processed datasets derived from OpenStreetMap data are licensed under ODbL 1.0.

Photographs (`public/images/`): AI-generated illustrative images; all rights reserved.

---

## Citation

If you reference or build on this project:

```
Martin, E. (2026). CricketAtlas: Understanding Australian community cricket through data
(Version 1.0.0) [Software]. https://cricketatlas.pages.dev
```

See [`CITATION.cff`](CITATION.cff) for machine-readable citation metadata.

---

*Production commit at time of public release: `0e6cad9`*
