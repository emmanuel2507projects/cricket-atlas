"""
Pipeline Step 10: Website JSON Exports
=======================================
Generates website-ready JSON files from the DuckDB analytical database.
All exports are optimised for browser delivery (minified, structured
for direct use by the React frontend).

Outputs (all in data/processed/exports/):
  national_participation.json        Module 1  -  timeseries chart data
  ausplay_estimates.json             Module 1  -  survey estimates
  vic_opportunity_atlas.json         Module 3  -  SA2 opportunity scores (no geometry)
  vic_facilities.json                Module 3  -  facility locations
  data_quality_report.json           Module 4  -  validation and provenance summary
  metadata.json                      Pipeline run metadata

Usage:
  python -I scripts/pipeline/10_exports.py
"""

import sys
import pathlib
import json
import datetime

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

import duckdb
import pandas as pd

ANALYTICAL = ROOT / "data" / "processed" / "analytical"
EXPORTS = ROOT / "data" / "processed" / "exports"
EXPORTS.mkdir(parents=True, exist_ok=True)

DB_PATH = ANALYTICAL / "cricket_atlas.duckdb"


def write_json(data: object, path: pathlib.Path, label: str) -> None:
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"), default=str)
    size_kb = path.stat().st_size // 1024
    print(f"  {label}: {path.name}  ({size_kb} KB)")


def main():
    print("=== Step 10: Website JSON Exports ===\n")

    if not DB_PATH.exists():
        print(f"ERROR: Database not found at {DB_PATH}")
        print("Run step 09 first.")
        sys.exit(1)

    con = duckdb.connect(str(DB_PATH), read_only=True)
    run_ts = datetime.datetime.utcnow().isoformat() + "Z"

    # ----------------------------------------------------------------
    # 1. National Participation Timeseries (Module 1)
    # ----------------------------------------------------------------
    print("Exporting national participation timeseries...")

    totals = con.execute("""
        SELECT
            rp.season,
            ds.season_start_year,
            rp.value,
            rp.source_quality,
            rp.source_type,
            rp.discrepancy_flag,
            ds.is_covid_affected,
            ds.season_context,
            rp.definition_note
        FROM fact_registered_participation rp
        LEFT JOIN dim_season ds ON rp.season = ds.season
        WHERE rp.metric = 'total_registered_participation'
        ORDER BY rp.season
    """).df()

    # Women and girls  -  broad series only (suppress narrow/broad mixing)
    women = con.execute("""
        SELECT
            season,
            metric,
            value,
            women_girls_definition_era,
            source_quality,
            definition_note,
            cross_definition_comparison_suppressed
        FROM fact_registered_participation
        WHERE metric IN ('women_and_girls_broad', 'women_and_girls', 'female_participation',
                         'women_and_girls_clubs_and_blast')
        ORDER BY season, metric
    """).df()

    # Key programme metrics (Blast, junior, etc.)
    programmes = con.execute("""
        SELECT
            season,
            metric,
            value,
            source_quality,
            definition_note
        FROM fact_registered_participation
        WHERE metric IN (
            'woolworths_cricket_blast', 'junior_club_cricket',
            'blast', 'junior_12u', 'junior_cricket_1', 'junior_cricket_2',
            'kids_5_to_12_total', 'nsw_blast', 'nsw_junior_cricket'
        )
        ORDER BY season, metric
    """).df()

    national_payload = {
        "_meta": {
            "description": "National registered cricket participation timeseries",
            "source": "Cricket Australia census (various press releases and annual reports)",
            "generated_at": run_ts,
            "analytical_caution": (
                "Data quality varies by season. pre-2024 totals are from secondary sources "
                "or CA press releases. Women+girls broad/narrow definitions must not be compared. "
                "2025-26 total (670183) from CA FY26 Annual Report  -  primary cricket.com.au "
                "census article URL not yet confirmed."
            ),
        },
        "total_participation": totals.to_dict(orient="records"),
        "women_and_girls": women.to_dict(orient="records"),
        "programmes": programmes.to_dict(orient="records"),
    }
    write_json(national_payload, EXPORTS / "national_participation.json", "Module 1 participation")

    # ----------------------------------------------------------------
    # 2. AusPlay Estimates (Module 1)
    # ----------------------------------------------------------------
    print("Exporting AusPlay estimates...")

    ausplay = con.execute("""
        SELECT
            period_label,
            period_start,
            period_end,
            methodology_era,
            file_type,
            geography,
            table_description,
            base_population,
            metric_type,
            demographic_label,
            value,
            units_in_source,
            comparable_cross_era
        FROM fact_ausplay_estimates
        ORDER BY period_start, geography, metric_type, demographic_label
    """).df()

    ausplay_payload = {
        "_meta": {
            "description": "AusPlay cricket participation survey estimates",
            "source": "Sport Australia AusPlay survey, 9 Excel files",
            "methodology_break": (
                "CRITICAL: July 2023 methodology change from telephone CATI to online panel. "
                "Pre-2023 and post-2023 estimates CANNOT be directly compared. "
                "comparable_cross_era=false on all records."
            ),
            "generated_at": run_ts,
        },
        "estimates": ausplay.to_dict(orient="records"),
    }
    write_json(ausplay_payload, EXPORTS / "ausplay_estimates.json", "Module 1 AusPlay")

    # ----------------------------------------------------------------
    # 3. Victorian Opportunity Atlas (Module 3)  -  SA2 scores, no geometry
    # ----------------------------------------------------------------
    print("Exporting Victorian SA2 opportunity metrics...")

    opp = con.execute("""
        SELECT
            m.sa2_code,
            m.sa2_name,
            m.pop_5_17_approx,
            m.pop_5_12_approx,
            m.total_persons,
            m.facility_count_total,
            m.irsd_score,
            m.irsd_decile,
            m.ieo_score,
            m.ieo_decile,
            m.youth_share,
            m.opportunity_score,
            m.opportunity_decile,
            m.provisional_weights,
            m.weight_version,
            m.weight_note
        FROM fact_sa2_opportunity_metrics m
        ORDER BY m.opportunity_score DESC
    """).df()

    opp_payload = {
        "_meta": {
            "description": "Victorian SA2 community cricket opportunity scores",
            "provisional_warning": (
                "PROVISIONAL: Opportunity scores use unvalidated 40/40/20 weights "
                "(youth density / inverse facility ratio / SEIFA IEO). "
                "Phase 3 research must validate index selection and weights before publication."
            ),
            "proxy_measures": [
                "pop_5_17_approx: 5-year ERP age bands approximated  -  not exact youth count",
                "facility_count: raw count without population or area normalisation",
                "ieo_inverted: assumes low IEO â†’ less access, proxy for participation barriers",
            ],
            "generated_at": run_ts,
        },
        "sa2_scores": opp.to_dict(orient="records"),
    }
    write_json(opp_payload, EXPORTS / "vic_opportunity_atlas.json", "Module 3 opportunity")

    # ----------------------------------------------------------------
    # 4. Facilities (Module 3)
    # ----------------------------------------------------------------
    print("Exporting facility data...")

    facilities = con.execute("""
        SELECT
            facility_id,
            source,
            facility_name,
            latitude,
            longitude,
            lga_name,
            sa2_code,
            asset_category,
            is_duplicate_candidate,
            source_note
        FROM fact_facility_audit
        WHERE latitude IS NOT NULL AND longitude IS NOT NULL
        ORDER BY source, facility_name
    """).df()

    facilities_payload = {
        "_meta": {
            "description": "Victorian cricket facility locations (DataVic + OpenStreetMap)",
            "sources": {
                "datavic": "DataVic Victorian Infrastructure Asset Database, filtered to sport=cricket",
                "osm": "OpenStreetMap Victoria extract, sport=cricket and leisure=pitch features",
            },
            "deduplication_note": (
                "is_duplicate_candidate=true flags facilities within 50m of a facility "
                "from the other source. Exact deduplication requires manual review."
            ),
            "generated_at": run_ts,
        },
        "facilities": facilities.to_dict(orient="records"),
    }
    write_json(facilities_payload, EXPORTS / "vic_facilities.json", "Module 3 facilities")

    # ----------------------------------------------------------------
    # 5. Data Quality Report (Module 4)
    # ----------------------------------------------------------------
    print("Exporting data quality report...")

    # Census completeness
    census_completeness = con.execute("""
        SELECT
            COUNT(*) as total_rows,
            SUM(CASE WHEN discrepancy_flag THEN 1 ELSE 0 END) as flagged_discrepancies,
            SUM(CASE WHEN source_quality = 'primary' THEN 1 ELSE 0 END) as primary_source_rows,
            SUM(CASE WHEN source_quality = 'secondary' THEN 1 ELSE 0 END) as secondary_source_rows,
            SUM(CASE WHEN source_quality = 'annual_report' THEN 1 ELSE 0 END) as annual_report_rows,
            COUNT(DISTINCT season) as unique_seasons,
            COUNT(DISTINCT metric) as unique_metrics
        FROM fact_registered_participation
    """).fetchone()

    # SA2 coverage
    sa2_coverage = con.execute("""
        SELECT
            COUNT(*) as total_vic_sa2s,
            SUM(CASE WHEN pop_5_17_approx IS NOT NULL THEN 1 ELSE 0 END) as sa2s_with_population,
            SUM(CASE WHEN ieo_score IS NOT NULL THEN 1 ELSE 0 END) as sa2s_with_seifa,
            ROUND(AVG(facility_count_total), 2) as avg_facilities_per_sa2,
            SUM(CASE WHEN facility_count_total = 0 THEN 1 ELSE 0 END) as sa2s_no_facilities
        FROM fact_sa2_opportunity_metrics
    """).fetchone()

    # AusPlay coverage
    ausplay_coverage = con.execute("""
        SELECT methodology_era, geography, COUNT(*) as metric_rows
        FROM fact_ausplay_estimates
        GROUP BY methodology_era, geography
        ORDER BY methodology_era, geography
    """).fetchall()

    # Facility quality
    facility_quality = con.execute("""
        SELECT
            source,
            COUNT(*) as total_facilities,
            SUM(CASE WHEN is_duplicate_candidate THEN 1 ELSE 0 END) as duplicate_candidates,
            SUM(CASE WHEN sa2_code IS NULL THEN 1 ELSE 0 END) as unmatched_to_sa2
        FROM fact_facility_audit
        GROUP BY source
    """).fetchall()

    dq_payload = {
        "_meta": {
            "description": "CricketAtlas data quality and provenance report",
            "generated_at": run_ts,
        },
        "census_quality": {
            "total_rows": census_completeness[0],
            "flagged_discrepancies": census_completeness[1],
            "primary_source_rows": census_completeness[2],
            "secondary_source_rows": census_completeness[3],
            "annual_report_rows": census_completeness[4],
            "unique_seasons": census_completeness[5],
            "unique_metrics": census_completeness[6],
            "known_issues": [
                {
                    "id": "BLOCKER-001-RESOLVED",
                    "description": "Women+girls participation definition change",
                    "resolution": (
                        "Determined to be scope expansion, not methodology change. "
                        "2022-23 contemporaneous press release: 50,377 (clubs+Blast). "
                        "FY24 Annual Report restated baseline: 78,679 (all formats). "
                        "Two separate metric series maintained; cross-series comparison suppressed."
                    ),
                },
                {
                    "id": "BLOCKER-002-OPEN",
                    "description": "2025-26 total (670,183) source URL not yet confirmed",
                    "resolution": (
                        "Value sourced from The Indian Sun article (28 Oct 2026) reporting "
                        "CA FY26 Annual Report. Primary cricket.com.au census article URL "
                        "not yet located. Publish when confirmed."
                    ),
                },
            ],
        },
        "sa2_coverage": {
            "total_vic_sa2s": sa2_coverage[0],
            "sa2s_with_population": sa2_coverage[1],
            "sa2s_with_seifa": sa2_coverage[2],
            "avg_facilities_per_sa2": float(sa2_coverage[3]) if sa2_coverage[3] else 0,
            "sa2s_no_facilities": sa2_coverage[4],
        },
        "ausplay_coverage": [
            {"methodology_era": row[0], "geography": row[1], "metric_rows": row[2]}
            for row in ausplay_coverage
        ],
        "facility_quality": [
            {
                "source": row[0],
                "total_facilities": row[1],
                "duplicate_candidates": row[2],
                "unmatched_to_sa2": row[3],
            }
            for row in facility_quality
        ],
        "ausplay_methodology_break": {
            "break_date": "2023-07-01",
            "pre_break_method": "Telephone CATI survey",
            "post_break_method": "Online panel survey",
            "comparison_valid": False,
            "note": (
                "Pre-2023 and post-2023 AusPlay estimates reflect different survey methodologies "
                "and CANNOT be directly compared. The apparent decline from 648,800 (2022-23 CATI) "
                "to 541,743 (2023-24 online panel) reflects methodology change, not participation drop."
            ),
        },
    }
    write_json(dq_payload, EXPORTS / "data_quality_report.json", "Module 4 data quality")

    # ----------------------------------------------------------------
    # 6. Pipeline metadata
    # ----------------------------------------------------------------
    print("Exporting pipeline metadata...")

    table_counts = con.execute("""
        SELECT 'fact_registered_participation' AS t, COUNT(*) AS n FROM fact_registered_participation
        UNION ALL SELECT 'fact_ausplay_estimates', COUNT(*) FROM fact_ausplay_estimates
        UNION ALL SELECT 'dim_sa2', COUNT(*) FROM dim_sa2
        UNION ALL SELECT 'fact_facility_audit', COUNT(*) FROM fact_facility_audit
        UNION ALL SELECT 'fact_sa2_opportunity_metrics', COUNT(*) FROM fact_sa2_opportunity_metrics
        UNION ALL SELECT 'bridge_sa2_facility', COUNT(*) FROM bridge_sa2_facility
    """).fetchall()

    metadata_payload = {
        "pipeline_version": "0.1.0",
        "generated_at": run_ts,
        "phase": "Phase 2  -  Data Engineering",
        "analytical_tables": {row[0]: row[1] for row in table_counts},
        "export_files": [
            "national_participation.json",
            "ausplay_estimates.json",
            "vic_opportunity_atlas.json",
            "vic_facilities.json",
            "data_quality_report.json",
        ],
        "important_caveats": [
            "Opportunity scores are PROVISIONAL  -  weights not validated",
            "AusPlay pre/post 2023 series cannot be compared",
            "Women+girls broad/narrow series cannot be compared",
            "2025-26 total source URL requires confirmation before publication",
        ],
    }
    write_json(metadata_payload, EXPORTS / "metadata.json", "Pipeline metadata")

    con.close()

    print("\nAll exports complete.")
    print(f"Output directory: {EXPORTS}")
    print("\n=== Step 10 complete ===")


if __name__ == "__main__":
    main()
