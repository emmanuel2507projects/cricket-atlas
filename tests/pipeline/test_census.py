"""
Tests for census pipeline output.
Run: pytest tests/pipeline/test_census.py -v
"""

import pytest
import pandas as pd
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
CENSUS_PARQUET = ROOT / "data" / "processed" / "staging" / "census.parquet"


@pytest.fixture(scope="module")
def census():
    if not CENSUS_PARQUET.exists():
        pytest.skip("census.parquet not yet generated â€” run pipeline step 01 first")
    return pd.read_parquet(CENSUS_PARQUET)


# --- Schema tests ---

def test_census_has_required_columns(census):
    required = {
        "season", "metric", "value", "source_url", "publication_date",
        "source_type", "definition_note", "discrepancy_flag",
        "source_quality", "is_primary_total", "season_start_year",
        "women_girls_definition_era", "cross_definition_comparison_suppressed",
    }
    missing = required - set(census.columns)
    assert not missing, f"Missing columns: {missing}"


def test_census_row_count(census):
    # 79 original rows + 2 new rows (2025-26 total + 2022-23 women_and_girls_broad)
    assert len(census) == 81, f"Expected 81 rows, got {len(census)}"


def test_census_no_null_season_metric_value(census):
    for col in ("season", "metric", "value"):
        nulls = census[col].isna().sum()
        assert nulls == 0, f"Column '{col}' has {nulls} null values"


def test_census_value_is_numeric(census):
    assert pd.api.types.is_numeric_dtype(census["value"]), \
        "value column must be numeric"


def test_census_no_duplicate_season_metric(census):
    # The census CSV intentionally tracks source discrepancies by including two rows for the
    # same (season, metric) with different values from different sources (all marked
    # discrepancy_flag=True). Those are permitted. Only unflagged duplicates are disallowed.
    unflagged_dupes = census[
        census.duplicated(subset=["season", "metric"], keep=False) &
        ~census["discrepancy_flag"]
    ]
    assert len(unflagged_dupes) == 0, \
        f"{len(unflagged_dupes)} non-discrepancy-flagged duplicate (season, metric) rows found"


def test_census_source_type_valid(census):
    valid_types = {
        "OFFICIAL_CA", "SECONDARY_SOURCE", "OFFICIAL_CA_ANNUAL_REPORT",
        "STATE_ASSOC", "CRICKET_AUS_CEO",
    }
    invalid = census[~census["source_type"].isin(valid_types)]["source_type"].unique()
    assert len(invalid) == 0, f"Invalid source_type values: {invalid}"


def test_census_season_format(census):
    import re
    pattern = re.compile(r"^\d{4}-\d{2}$")
    invalid = census[~census["season"].str.match(pattern)]["season"].unique()
    assert len(invalid) == 0, f"Invalid season format: {invalid}"


# --- Business rules ---

def test_census_total_2025_26_present(census):
    """BR-001: 2025-26 total (670183) must be present."""
    row = census[
        (census["season"] == "2025-26") &
        (census["metric"] == "total_registered_participation")
    ]
    assert len(row) == 1, "2025-26 total_registered_participation row is missing"
    assert row.iloc[0]["value"] == 670183, \
        f"Expected 670183, got {row.iloc[0]['value']}"


def test_census_women_girls_broad_2022_23_present(census):
    """BR-002: 2022-23 women_and_girls_broad (78679) must be present."""
    row = census[
        (census["season"] == "2022-23") &
        (census["metric"] == "women_and_girls_broad")
    ]
    assert len(row) == 1, "2022-23 women_and_girls_broad row is missing"
    assert row.iloc[0]["value"] == 78679, \
        f"Expected 78679, got {row.iloc[0]['value']}"


def test_census_women_girls_narrow_suppressed(census):
    """BR-003: Narrow and broad series must have cross_definition_comparison_suppressed=True."""
    narrow_broad = census[
        census["metric"].isin(["women_and_girls_clubs_and_blast", "women_and_girls_broad"])
    ]
    not_suppressed = narrow_broad[~narrow_broad["cross_definition_comparison_suppressed"]]
    assert len(not_suppressed) == 0, \
        f"{len(not_suppressed)} women+girls rows not flagged as suppressed"


def test_census_no_cross_definition_comparison(census):
    """BR-004: narrow and broad women+girls series must have different definition eras."""
    narrow = census[census["metric"] == "women_and_girls_clubs_and_blast"]["women_girls_definition_era"].unique()
    broad = census[census["metric"] == "women_and_girls_broad"]["women_girls_definition_era"].unique()
    if len(narrow) and len(broad):
        assert narrow[0] != broad[0], \
            "Narrow and broad series should have different women_girls_definition_era values"


def test_census_primary_totals_plausible(census):
    """BR-005: Primary total participation values must be in plausible range (400k-800k)."""
    totals = census[
        (census["metric"] == "total_registered_participation") &
        (census["source_quality"].isin(["primary", "annual_report"]))
    ]
    assert len(totals) >= 1, "No primary/annual_report total_registered_participation rows found"
    for _, row in totals.iterrows():
        assert 400_000 <= row["value"] <= 800_000, \
            f"Implausible total {row['value']} for season {row['season']}"


def test_census_covid_season_lower(census):
    """BR-006: 2020-21 total should be lower than 2019-20 and 2021-22."""
    def get_total(season):
        rows = census[
            (census["season"] == season) &
            (census["metric"] == "total_registered_participation")
        ]
        return rows["value"].iloc[0] if len(rows) else None

    pre = get_total("2019-20")
    covid = get_total("2020-21")
    post = get_total("2021-22")
    if pre and covid and post:
        assert covid < pre, f"COVID season {covid} should be < pre-COVID {pre}"
        assert covid < post, f"COVID season {covid} should be < post-COVID {post}"

