"""
CricketAtlas Pipeline â€” Master Execution Script
================================================
Executes the full data engineering pipeline in order.
Each step must succeed before the next begins.

Steps:
  01  Census timeseries staging
  02  AusPlay survey estimates staging
  03  Facilities staging (DataVic + OSM)
  04  ABS population by SA2 staging
  05  SEIFA 2021 by SA2 staging
  06  SA2 boundary processing (reproject + simplify + GeoJSON)
  07  Facility to SA2 spatial join
  08  Opportunity score computation (PROVISIONAL)
  09  DuckDB analytical database creation + Power BI exports
  10  Website JSON exports

Usage:
  cd C:\\Users\\emman\\OneDrive\\Documents\\Cricket_Atlas
  python -I scripts/run_pipeline.py

  To run from a specific step:
  python -I scripts/run_pipeline.py --from-step 7

Requirements: pandas, geopandas, duckdb, pyarrow, openpyxl, shapely, pyproj
"""

import sys
import subprocess
import pathlib
import argparse
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]

STEPS = [
    (1,  "scripts/pipeline/01_census.py",          "Census timeseries staging"),
    (2,  "scripts/pipeline/02_ausplay.py",          "AusPlay survey estimates staging"),
    (3,  "scripts/pipeline/03_facilities.py",       "Facilities staging"),
    (4,  "scripts/pipeline/04_population.py",       "ABS population staging"),
    (5,  "scripts/pipeline/05_seifa.py",            "SEIFA 2021 staging"),
    (6,  "scripts/pipeline/06_boundaries.py",       "SA2 boundary processing"),
    (7,  "scripts/pipeline/07_facility_sa2_join.py","Facility SA2 spatial join"),
    (8,  "scripts/pipeline/08_opportunity_score.py","Opportunity score computation"),
    (9,  "scripts/pipeline/09_duckdb.py",           "DuckDB database + Power BI exports"),
    (10, "scripts/pipeline/10_exports.py",          "Website JSON exports"),
]


def run_step(step_num: int, script: str, description: str) -> bool:
    script_path = ROOT / script
    if not script_path.exists():
        print(f"\n[STEP {step_num:02d}] SKIPPED â€” script not found: {script}")
        return False

    print(f"\n{'='*60}")
    print(f"[STEP {step_num:02d}] {description}")
    print(f"{'='*60}")
    start = time.time()

    result = subprocess.run(
        [sys.executable, "-I", str(script_path)],
        cwd=str(ROOT),
        capture_output=False,
    )
    elapsed = time.time() - start

    if result.returncode == 0:
        print(f"\n[STEP {step_num:02d}] PASSED  ({elapsed:.1f}s)")
        return True
    else:
        print(f"\n[STEP {step_num:02d}] FAILED  (exit code {result.returncode}, {elapsed:.1f}s)")
        return False


def main():
    parser = argparse.ArgumentParser(description="CricketAtlas Pipeline")
    parser.add_argument(
        "--from-step", type=int, default=1,
        help="Start from this step number (default: 1)"
    )
    parser.add_argument(
        "--only-step", type=int, default=None,
        help="Run only this step number"
    )
    args = parser.parse_args()

    print("CricketAtlas Data Engineering Pipeline")
    print("=" * 60)
    print(f"Root: {ROOT}")
    print(f"Python: {sys.executable}")
    print()

    steps_to_run = [
        (n, s, d) for n, s, d in STEPS
        if (args.only_step is None and n >= args.from_step)
        or (args.only_step is not None and n == args.only_step)
    ]

    if not steps_to_run:
        print("No steps to run.")
        sys.exit(0)

    failed_steps = []
    for step_num, script, description in steps_to_run:
        ok = run_step(step_num, script, description)
        if not ok:
            failed_steps.append(step_num)
            print(f"\nPipeline halted at step {step_num}. Fix errors above and re-run.")
            sys.exit(1)

    print(f"\n{'='*60}")
    print("PIPELINE COMPLETE")
    print(f"{'='*60}")
    print(f"All {len(steps_to_run)} steps passed.")
    print("\nOutputs:")
    print(f"  Staging parquets:  {ROOT / 'data' / 'processed' / 'staging'}")
    print(f"  Boundaries GeoJSON:{ROOT / 'data' / 'processed' / 'boundaries'}")
    print(f"  DuckDB database:   {ROOT / 'data' / 'processed' / 'analytical' / 'cricket_atlas.duckdb'}")
    print(f"  Power BI exports:  {ROOT / 'data' / 'processed' / 'powerbi_exports'}")
    print(f"  Website exports:   {ROOT / 'data' / 'processed' / 'exports'}")


if __name__ == "__main__":
    main()
