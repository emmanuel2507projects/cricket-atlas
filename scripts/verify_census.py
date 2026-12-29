"""
verify_census.py â€” Cricket Australia National Census Time Series Validation Script
===================================================================================
Workstream 1: National Cricket Census Time Series
CricketAtlas portfolio project â€” Community Cricket Data & Insights Analyst role

PURPOSE
-------
Load and validate census_timeseries.csv. Checks for expected seasons, flags
missing values, produces a completeness table, and prints a summary.

USAGE
-----
    python verify_census.py
    # or with an explicit path:
    python verify_census.py --input path/to/census_timeseries.csv

DATA FILE
---------
Expected at: data/raw/census/census_timeseries.csv (relative to project root)
Absolute path: str(pathlib.Path(__file__).resolve().parent.parent)/data/raw/census/census_timeseries.csv

COLUMNS VALIDATED
-----------------
    season              - Australian cricket season string (e.g., "2019-20")
    metric              - participation category name (snake_case)
    value               - numeric value
    source_url          - URL of source article
    publication_date    - YYYY-MM-DD
    source_type         - OFFICIAL_CA / SECONDARY_SOURCE / STATE_ASSOC
    definition_note     - category definition and caveats
    discrepancy_flag    - TRUE/FALSE; TRUE means a conflicting value row exists

NOTES ON DATA ASSEMBLY
----------------------
This dataset was assembled manually from Cricket Australia press releases.
No downloadable bulk dataset exists. All figures were sourced from public
web pages; see ws1-census-verification.md for full source list and discrepancy
register.

Key definition change: the "women and girls" metric shifted definition
between 2022-23 and 2023-24 (see verification report). Trend analysis
across this boundary requires caution.

KNOWN GAPS
----------
- 2025-26 national total_registered_participation not yet published (expected
  full national census August 2026 based on historical cycle)
- 2024-25 woolworths_cricket_blast total not found in sources
- 2024-25 junior_club total not found in sources
- Indoor cricket absolute figures missing from 2022-23 onward
- Indigenous participation absolute figures missing for all seasons

VERIFICATION STATUS
-------------------
Published aggregate only. No raw microdata available.
"""

import argparse
import sys
from pathlib import Path

try:
    import pandas as pd
except ImportError:
    print("ERROR: pandas is not installed. Run: pip install pandas")
    sys.exit(1)


# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

DEFAULT_CSV = Path(
    "str(pathlib.Path(__file__).resolve().parent.parent)/data/raw/census/census_timeseries.csv"
)

# Seasons that should be present in the dataset (scope: 2019-20 through 2025-26)
EXPECTED_SEASONS = [
    "2019-20",
    "2020-21",
    "2021-22",
    "2022-23",
    "2023-24",
    "2024-25",
    "2025-26",
]

# Core metrics that should be present for most seasons
CORE_METRICS = [
    "total_registered_participation",
    "woolworths_cricket_blast",
    "junior_club",
    "female_participation",
    "kids_5_to_12",
    "school_competitions_organised",
    "indoor_cricket",
]

# Required CSV columns
REQUIRED_COLUMNS = [
    "season",
    "metric",
    "value",
    "source_url",
    "publication_date",
    "source_type",
    "definition_note",
    "discrepancy_flag",
]

# Valid source types
VALID_SOURCE_TYPES = {"OFFICIAL_CA", "SECONDARY_SOURCE", "STATE_ASSOC"}


# ---------------------------------------------------------------------------
# Helper functions
# ---------------------------------------------------------------------------


def load_csv(path: Path) -> pd.DataFrame:
    """Load the census CSV, raising a clear error if not found."""
    if not path.exists():
        raise FileNotFoundError(
            f"CSV not found at: {path}\n"
            "Run the data collection process or check the path."
        )
    df = pd.read_csv(path, dtype=str)
    # Convert value to numeric; keep non-numeric as NaN
    df["value"] = pd.to_numeric(df["value"], errors="coerce")
    return df


def check_required_columns(df: pd.DataFrame) -> list[str]:
    """Return a list of missing column names."""
    return [col for col in REQUIRED_COLUMNS if col not in df.columns]


def check_expected_seasons(df: pd.DataFrame) -> dict:
    """
    Check which expected seasons are present and which are missing.
    Returns a dict: {'present': [...], 'missing': [...]}.
    """
    found = set(df["season"].unique())
    present = [s for s in EXPECTED_SEASONS if s in found]
    missing = [s for s in EXPECTED_SEASONS if s not in found]
    extra = sorted(found - set(EXPECTED_SEASONS))
    return {"present": present, "missing": missing, "extra": extra}


def build_completeness_table(df: pd.DataFrame) -> pd.DataFrame:
    """
    Build a pivot table: rows = seasons, columns = core metrics.
    Cell value is the count of non-null rows for that (season, metric) pair.
    A value of 0 means missing; >0 means present (may be a discrepancy pair).
    """
    # Filter to core metrics only
    df_core = df[df["metric"].isin(CORE_METRICS)].copy()
    # Count non-null values per (season, metric)
    df_core["has_value"] = df_core["value"].notna().astype(int)
    table = df_core.pivot_table(
        index="season",
        columns="metric",
        values="has_value",
        aggfunc="sum",
        fill_value=0,
    )
    # Reindex to expected seasons in order
    table = table.reindex(EXPECTED_SEASONS, fill_value=0)
    # Add completeness score (% of core metrics present)
    n_metrics = len(CORE_METRICS)
    table["completeness_pct"] = (
        (table[CORE_METRICS].gt(0).sum(axis=1) / n_metrics * 100)
        .round(1)
        .astype(str)
        + "%"
    )
    return table


def check_discrepancies(df: pd.DataFrame) -> pd.DataFrame:
    """Return rows where discrepancy_flag is TRUE."""
    flag_col = df["discrepancy_flag"].str.strip().str.upper()
    return df[flag_col == "TRUE"].copy()


def check_source_types(df: pd.DataFrame) -> list[str]:
    """Return any source_type values not in VALID_SOURCE_TYPES."""
    found = set(df["source_type"].dropna().str.strip())
    invalid = sorted(found - VALID_SOURCE_TYPES)
    return invalid


def check_missing_urls(df: pd.DataFrame) -> pd.DataFrame:
    """Return rows with an empty or null source_url."""
    return df[df["source_url"].isna() | (df["source_url"].str.strip() == "")].copy()


def check_date_format(df: pd.DataFrame) -> pd.DataFrame:
    """Return rows where publication_date cannot be parsed as YYYY-MM-DD."""
    dates = pd.to_datetime(df["publication_date"], format="%Y-%m-%d", errors="coerce")
    return df[dates.isna()].copy()


def total_by_season(df: pd.DataFrame) -> pd.DataFrame:
    """
    Extract the best total_registered_participation for each season.
    For seasons with discrepancy rows, pick the OFFICIAL_CA row if available,
    otherwise SECONDARY_SOURCE, otherwise STATE_ASSOC.
    Returns a small DataFrame with season and the best total.
    """
    metric_rows = df[df["metric"] == "total_registered_participation"].copy()
    if metric_rows.empty:
        return pd.DataFrame(columns=["season", "total_registered_participation", "source_type"])

    # Priority: OFFICIAL_CA > SECONDARY_SOURCE > STATE_ASSOC
    priority = {"OFFICIAL_CA": 1, "SECONDARY_SOURCE": 2, "STATE_ASSOC": 3}
    metric_rows["priority"] = metric_rows["source_type"].map(priority).fillna(99)
    metric_rows = metric_rows.sort_values(["season", "priority"])
    best = metric_rows.groupby("season").first().reset_index()
    return best[["season", "value", "source_type"]].rename(
        columns={"value": "total_registered_participation"}
    )


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------


def main():
    parser = argparse.ArgumentParser(
        description="Validate the Cricket Australia census time-series CSV."
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=DEFAULT_CSV,
        help=f"Path to census_timeseries.csv (default: {DEFAULT_CSV})",
    )
    args = parser.parse_args()

    print("=" * 70)
    print("CRICKET AUSTRALIA CENSUS TIME SERIES â€” VALIDATION REPORT")
    print("=" * 70)
    print(f"Input file: {args.input}\n")

    # 1. Load
    try:
        df = load_csv(args.input)
    except FileNotFoundError as e:
        print(f"FATAL: {e}")
        sys.exit(1)

    print(f"Loaded {len(df):,} rows, {df.shape[1]} columns.\n")

    # 2. Column check
    missing_cols = check_required_columns(df)
    if missing_cols:
        print(f"WARNING: Missing required columns: {missing_cols}")
    else:
        print("OK: All required columns present.")

    # 3. Season coverage
    season_check = check_expected_seasons(df)
    print(f"\nSEASON COVERAGE ({len(season_check['present'])}/{len(EXPECTED_SEASONS)} expected):")
    for s in EXPECTED_SEASONS:
        status = "PRESENT" if s in season_check["present"] else "MISSING"
        marker = "  " if status == "PRESENT" else "!!"
        print(f"  {marker} {s}: {status}")
    if season_check["extra"]:
        print(f"  Additional seasons in file: {season_check['extra']}")

    # 4. Total participation time series
    totals = total_by_season(df)
    print("\nHEADLINE TOTAL REGISTERED PARTICIPATION BY SEASON:")
    for _, row in totals.iterrows():
        val_str = f"{int(row['total_registered_participation']):,}" if pd.notna(row['total_registered_participation']) else "MISSING"
        print(f"  {row['season']}: {val_str:>10}  [{row['source_type']}]")

    # Check 2025-26 specifically
    seasons_with_total = set(totals["season"].tolist())
    if "2025-26" not in seasons_with_total:
        print(
            "\n  NOTE: 2025-26 national total_registered_participation is MISSING.\n"
            "        Full 2025-26 census expected August 2026. Check cricket.com.au."
        )

    # 5. Completeness table
    comp_table = build_completeness_table(df)
    print("\nCORE METRICS COMPLETENESS TABLE (count of non-null rows per cell):")
    print("  0 = missing, 1+ = present (2+ may indicate discrepancy pair)\n")
    # Format column names for display
    display_cols = [m[:18] for m in CORE_METRICS]
    header = "Season     | " + " | ".join(f"{c:<18}" for c in display_cols) + " | Complete%"
    print("  " + header)
    print("  " + "-" * len(header))
    for season in EXPECTED_SEASONS:
        if season in comp_table.index:
            row = comp_table.loc[season]
            vals = " | ".join(
                f"{'YES' if row.get(m, 0) > 0 else '---':<18}" for m in CORE_METRICS
            )
            pct = row.get("completeness_pct", "0.0%")
            print(f"  {season:<10} | {vals} | {pct}")
        else:
            vals = " | ".join(f"{'---':<18}" for _ in CORE_METRICS)
            print(f"  {season:<10} | {vals} | 0.0%")

    # 6. Discrepancy summary
    disc_rows = check_discrepancies(df)
    print(f"\nDISCREPANCY ROWS (discrepancy_flag=TRUE): {len(disc_rows)} rows")
    if not disc_rows.empty:
        # Group by (season, metric) to show pairs
        for (season, metric), grp in disc_rows.groupby(["season", "metric"]):
            values = grp["value"].tolist()
            sources = grp["source_type"].tolist()
            val_str = " vs ".join(str(v) for v in values)
            src_str = " vs ".join(sources)
            print(f"  {season} | {metric}: {val_str}  ({src_str})")

    # 7. Source type distribution
    print("\nSOURCE TYPE DISTRIBUTION:")
    for stype, count in df["source_type"].value_counts().items():
        pct = count / len(df) * 100
        print(f"  {stype}: {count} rows ({pct:.1f}%)")
    invalid_types = check_source_types(df)
    if invalid_types:
        print(f"  WARNING: Unexpected source types found: {invalid_types}")

    # 8. URL completeness
    missing_url_rows = check_missing_urls(df)
    if missing_url_rows.empty:
        print("\nOK: All rows have source URLs.")
    else:
        print(f"\nWARNING: {len(missing_url_rows)} rows missing source_url:")
        for _, row in missing_url_rows.iterrows():
            print(f"  {row['season']} | {row['metric']}")

    # 9. Date format
    bad_dates = check_date_format(df)
    if bad_dates.empty:
        print("OK: All publication_date values parse as YYYY-MM-DD.")
    else:
        print(f"WARNING: {len(bad_dates)} rows have unparseable dates:")
        for _, row in bad_dates.iterrows():
            print(f"  {row['season']} | {row['metric']} | date={row['publication_date']}")

    # 10. Summary assessment
    print("\n" + "=" * 70)
    print("SUMMARY")
    print("=" * 70)
    n_seasons_with_total = len(seasons_with_total)
    n_disc_pairs = disc_rows.groupby(["season", "metric"]).ngroups if not disc_rows.empty else 0
    official_pct = (
        (df["source_type"] == "OFFICIAL_CA").sum() / len(df) * 100
        if len(df) > 0
        else 0
    )
    print(f"  Total rows in file        : {len(df):,}")
    print(f"  Seasons with headline total: {n_seasons_with_total}/{len(EXPECTED_SEASONS)}")
    print(f"  Discrepancy (season,metric) pairs: {n_disc_pairs}")
    print(f"  Rows from OFFICIAL_CA sources: {official_pct:.1f}%")
    print(
        f"  Missing 2025-26 national total: {'YES â€” check cricket.com.au Aug 2026' if '2025-26' not in seasons_with_total else 'NO (present)'}"
    )
    print(
        "\n  KEY CAVEATS:"
    )
    print(
        "  1. Women+girls metric has definition discontinuity between 2022-23 and 2023-24."
    )
    print(
        "  2. 2024-25 Blast, junior club, and female absolute totals not in sources found."
    )
    print(
        "  3. 2025-26 full national census may now be on cricket.com.au â€” check directly."
    )
    print(
        "  4. Some figures from secondary sources (CricExec, ANI wire) â€” verify originals."
    )
    print("\nValidation complete.")


if __name__ == "__main__":
    main()
