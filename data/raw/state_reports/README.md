# State Cricket Association Annual Reports — Download Instructions

The state and territory cricket association annual reports are excluded from this repository. These are copyright documents published by the respective cricket associations and are not redistributable without permission.

## Included file

`state_participation_summary.csv` — a manually compiled summary of participation figures extracted from the annual reports listed below, with source citations.

## Annual report sources

| State/Territory | Organisation | Report period | Source |
|---|---|---|---|
| ACT | ACT Cricket | 2021-22 | actcricket.com.au |
| NSW | Cricket NSW | 2024-25 | cricketnsw.com.au |
| NT | NT Cricket | 2024-25 | ntcricket.com.au |
| QLD | Cricket Queensland | 2023-24 | cricketqueensland.com.au |
| SA | South Australian Cricket Association | 2024-25 | saca.com.au |
| TAS | Cricket Tasmania | 2024-25 | crickettas.com.au |
| VIC | Cricket Victoria | 2024-25 | cricketvictoria.com.au |
| WA | Western Australian Cricket Association | 2024-25 | waca.com.au |

Download reports from each association's official website.

## Usage in the pipeline

Annual report PDFs are reference documents used to extract the state-level participation figures in `state_participation_summary.csv`. The pipeline does not read PDF files directly.

For research provenance and data quality notes, see `docs/data-sources/ws4-state-reports-verification.md`.
