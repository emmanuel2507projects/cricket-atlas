"""
CricketAtlas Pipeline  -  Stage 01: Census Time Series
=====================================================
Reads raw census_timeseries.csv, validates schema and business rules,
adds derived columns, and writes data/processed/staging/census.parquet.

No data is fabricated. All transformations are explicitly documented.
"""

import sys
import pathlib
import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW_CSV = ROOT / "data/raw/census/census_timeseries.csv"
OUT_PARQUET = ROOT / "data/processed/staging/census.parquet"

EXPECTED_ROW_COUNT = 81
VALID_SOURCE_TYPES = {
    "OFFICIAL_CA",
    "OFFICIAL_CA_ANNUAL_REPORT",
    "SECONDARY_SOURCE",
    "STATE_ASSOC",
}
FEMALE_NARROW_METRICS = {"women_and_girls_clubs_and_blast"}
FEMALE_BROAD_METRICS = {"women_and_girls_broad", "women_and_girls", "female_participation"}
FEMALE_UNKNOWN_KEYWORDS = {"female", "women", "girls"}


def classify_women_girls_definition(metric: str) -> str:
    if metric in FEMALE_NARROW_METRICS:
        return "narrow"
    if metric in FEMALE_BROAD_METRICS:
        return "broad"
    m = metric.lower()
    if any(k in m for k in FEMALE_UNKNOWN_KEYWORDS):
        return "unknown"
    return "not_applicable"


SOURCE_QUALITY_MAP = {
    "OFFICIAL_CA": "primary",
    "OFFICIAL_CA_ANNUAL_REPORT": "annual_report",
    "SECONDARY_SOURCE": "secondary",
    "STATE_ASSOC": "state",
}

FAILURES = []


def check(condition: bool, message: str) -> None:
    if not condition:
        FAILURES.append(message)
        print(f"  [FAIL] {message}")
    else:
        print(f"  [PASS] {message}")


def main() -> int:
    print("=" * 60)
    print("01_census.py  -  CricketAtlas Census Pipeline")
    print("=" * 60)

    # --- Load ---
    print(f"\nLoading: {RAW_CSV}")
    df = pd.read_csv(RAW_CSV, dtype={"discrepancy_flag": str})
    print(f"Loaded {len(df)} rows, {len(df.columns)} columns")
    print(f"Columns: {list(df.columns)}")

    # --- Schema validation ---
    print("\n--- Schema Validation ---")
    expected_cols = [
        "season", "metric", "value", "source_url",
        "publication_date", "source_type", "definition_note", "discrepancy_flag",
    ]
    check(list(df.columns) == expected_cols, f"Columns match expected: {expected_cols}")
    check(len(df) == EXPECTED_ROW_COUNT, f"Row count == {EXPECTED_ROW_COUNT} (actual: {len(df)})")

    # Null checks on critical fields
    for col in ["season", "metric", "value", "source_type"]:
        null_count = df[col].isnull().sum()
        check(null_count == 0, f"No nulls in '{col}' (nulls found: {null_count})")

    # Value is numeric
    df["value"] = pd.to_numeric(df["value"], errors="coerce")
    non_numeric = df["value"].isnull().sum()
    check(non_numeric == 0, f"All 'value' fields are numeric (non-numeric: {non_numeric})")

    # Source type validity
    invalid_source = df[~df["source_type"].isin(VALID_SOURCE_TYPES)]
    check(
        len(invalid_source) == 0,
        f"All source_type values are valid (invalid: {len(invalid_source)}  -  "
        f"{invalid_source['source_type'].unique().tolist() if len(invalid_source) > 0 else '[]'})"
    )

    # Duplicate (season, metric) check: intentional discrepancy-tracking rows are allowed
    # (same season+metric, different sources, different values). Illegal = same season+metric+value.
    dupes_all = df[df.duplicated(subset=["season", "metric"], keep=False)].copy()
    dupes_exact = df[df.duplicated(subset=["season", "metric", "value"], keep=False)]
    check(
        len(dupes_exact) == 0,
        f"No exact (season, metric, value) duplicates (found: {len(dupes_exact)})"
    )
    if len(dupes_all) > 0:
        print(f"  [INFO] {len(dupes_all)} rows are intentional discrepancy-tracking pairs (same metric, different values/sources):")
        print(f"    {dupes_all[['season', 'metric', 'value', 'source_type']].to_string(index=False)}")

    # --- Business rule: women+girls broad series present ---
    print("\n--- Business Rule Checks ---")
    has_broad_2022_23 = ((df["season"] == "2022-23") & (df["metric"] == "women_and_girls_broad")).any()
    check(has_broad_2022_23, "2022-23 women_and_girls_broad row present (BLOCKER-001 resolution)")

    has_total_2025_26 = ((df["season"] == "2025-26") & (df["metric"] == "total_registered_participation")).any()
    check(has_total_2025_26, "2025-26 total_registered_participation row present (670183)")

    if has_total_2025_26:
        val = df.loc[(df["season"] == "2025-26") & (df["metric"] == "total_registered_participation"), "value"].values[0]
        check(val == 670183, f"2025-26 total value == 670183 (actual: {val})")

    # --- Derived columns ---
    print("\n--- Adding Derived Columns ---")
    df["season_start_year"] = df["season"].str[:4].astype(int)
    df["women_girls_definition_era"] = df["metric"].apply(classify_women_girls_definition)
    df["source_quality"] = df["source_type"].map(SOURCE_QUALITY_MAP).fillna("other")
    df["is_primary_total"] = (
        (df["metric"] == "total_registered_participation")
        & df["source_quality"].isin(["primary", "annual_report"])
    )
    df["cross_definition_comparison_suppressed"] = df["metric"].isin(
        {"women_and_girls_clubs_and_blast", "women_and_girls_broad"}
    )
    # Normalise discrepancy_flag to bool
    df["discrepancy_flag"] = df["discrepancy_flag"].str.strip().str.upper().map(
        {"TRUE": True, "FALSE": False}
    )

    # --- Summary ---
    print("\n--- Data Summary ---")
    print(f"  Rows              : {len(df)}")
    print(f"  Unique seasons    : {sorted(df['season'].unique())}")
    print(f"  Unique metrics    : {len(df['metric'].unique())}")
    all_metrics = sorted(df["metric"].unique())
    for m in all_metrics:
        print(f"    {m}")
    print(f"  Primary totals    : {df['is_primary_total'].sum()} rows")
    print(f"  Discrepancy flags : {df['discrepancy_flag'].sum()} rows")
    print(f"  Suppressed comparisons : {df['cross_definition_comparison_suppressed'].sum()} rows")

    women_rows = df[df["women_girls_definition_era"].isin(["narrow", "broad", "unknown"])]
    print(f"\n  Women+girls rows  : {len(women_rows)}")
    print(women_rows[["season", "metric", "value", "women_girls_definition_era"]].to_string(index=False))

    # --- Write parquet ---
    print(f"\n--- Writing Parquet ---")
    OUT_PARQUET.parent.mkdir(parents=True, exist_ok=True)
    df.to_parquet(OUT_PARQUET, index=False, engine="pyarrow")
    print(f"Written: {OUT_PARQUET}")
    print(f"File size: {OUT_PARQUET.stat().st_size:,} bytes")

    # --- Final result ---
    print("\n--- Validation Result ---")
    if FAILURES:
        print(f"FAILED: {len(FAILURES)} check(s) failed:")
        for f in FAILURES:
            print(f"  - {f}")
        return 1
    else:
        print(f"ALL CHECKS PASSED ({EXPECTED_ROW_COUNT} rows validated)")
        return 0


if __name__ == "__main__":
    sys.exit(main())
