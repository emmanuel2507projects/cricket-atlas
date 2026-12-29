"""
Tests for the DuckDB analytical database.
Run: pytest tests/pipeline/test_duckdb.py -v
"""

import pytest
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
DB_PATH = ROOT / "data" / "processed" / "analytical" / "cricket_atlas.duckdb"


@pytest.fixture(scope="module")
def con():
    if not DB_PATH.exists():
        pytest.skip("cricket_atlas.duckdb not yet generated â€” run pipeline step 09 first")
    import duckdb
    conn = duckdb.connect(str(DB_PATH), read_only=True)
    yield conn
    conn.close()


# --- Table existence ---

def test_all_tables_exist(con):
    tables = {row[0] for row in con.execute("SHOW TABLES").fetchall()}
    required = {
        "fact_registered_participation",
        "fact_ausplay_estimates",
        "dim_sa2",
        "fact_facility_audit",
        "fact_sa2_opportunity_metrics",
        "bridge_sa2_facility",
        "dim_season",
    }
    missing = required - tables
    assert not missing, f"Missing DuckDB tables: {missing}"


# --- Row count sanity ---

def test_fact_registered_participation_rows(con):
    n = con.execute("SELECT COUNT(*) FROM fact_registered_participation").fetchone()[0]
    assert n == 81, f"Expected 81 rows in fact_registered_participation, got {n}"


def test_dim_sa2_vic_range(con):
    n = con.execute("SELECT COUNT(*) FROM dim_sa2").fetchone()[0]
    assert 480 <= n <= 600, f"Expected 480-600 Victorian SA2s in dim_sa2, got {n}"


def test_fact_facility_audit_minimum(con):
    n = con.execute("SELECT COUNT(*) FROM fact_facility_audit").fetchone()[0]
    assert n >= 1_000, f"Expected >= 1000 facility records, got {n}"


# --- Business rule validation ---

def test_total_2025_26_in_db(con):
    result = con.execute("""
        SELECT value FROM fact_registered_participation
        WHERE season = '2025-26' AND metric = 'total_registered_participation'
    """).fetchone()
    assert result is not None, "2025-26 total not found in DB"
    assert result[0] == 670183, f"Expected 670183, got {result[0]}"


def test_women_girls_broad_in_db(con):
    result = con.execute("""
        SELECT value FROM fact_registered_participation
        WHERE season = '2022-23' AND metric = 'women_and_girls_broad'
    """).fetchone()
    assert result is not None, "2022-23 women_and_girls_broad not found in DB"
    assert result[0] == 78679, f"Expected 78679, got {result[0]}"


def test_ausplay_methodology_era_coverage(con):
    rows = con.execute("""
        SELECT DISTINCT methodology_era
        FROM fact_ausplay_estimates
        ORDER BY methodology_era
    """).fetchall()
    eras = {r[0] for r in rows}
    assert "pre_2023_cati" in eras, "pre_2023_cati era missing from AusPlay estimates"
    assert "post_2023_online" in eras, "post_2023_online era missing from AusPlay estimates"


def test_opportunity_scores_all_provisional(con):
    n_non_provisional = con.execute("""
        SELECT COUNT(*) FROM fact_sa2_opportunity_metrics
        WHERE provisional_weights = FALSE
    """).fetchone()[0]
    assert n_non_provisional == 0, \
        f"{n_non_provisional} non-provisional opportunity score rows â€” all must be flagged provisional"


def test_cross_definition_comparison_suppressed(con):
    n_not_suppressed = con.execute("""
        SELECT COUNT(*) FROM fact_registered_participation
        WHERE metric IN ('women_and_girls_clubs_and_blast', 'women_and_girls_broad')
          AND cross_definition_comparison_suppressed = FALSE
    """).fetchone()[0]
    assert n_not_suppressed == 0, \
        f"{n_not_suppressed} women+girls rows not flagged as cross-definition suppressed"


def test_dim_season_no_gaps(con):
    """Seasons should be consecutive (no missing years between first and last)."""
    seasons = [r[0] for r in con.execute(
        "SELECT season FROM dim_season ORDER BY season_start_year"
    ).fetchall()]
    if len(seasons) >= 2:
        start_years = [int(s[:4]) for s in seasons]
        expected_range = set(range(min(start_years), max(start_years) + 1))
        actual = set(start_years)
        gaps = expected_range - actual
        assert not gaps, f"Missing seasons for start years: {sorted(gaps)}"


# --- Referential integrity ---

def test_bridge_sa2_facility_references_dim_sa2(con):
    n_orphans = con.execute("""
        SELECT COUNT(*) FROM bridge_sa2_facility b
        LEFT JOIN dim_sa2 d ON b.sa2_code = d.sa2_code
        WHERE d.sa2_code IS NULL
    """).fetchone()[0]
    assert n_orphans == 0, \
        f"{n_orphans} bridge_sa2_facility rows reference SA2 codes not in dim_sa2"


# --- Power BI exports ---

def test_powerbi_exports_exist():
    powerbi_dir = ROOT / "data" / "processed" / "powerbi_exports"
    if not powerbi_dir.exists():
        pytest.skip("powerbi_exports directory not yet created")
    expected_files = [
        "powerbi_registered_participation.csv",
        "powerbi_ausplay_estimates.csv",
        "powerbi_sa2_metrics.csv",
        "powerbi_facilities.csv",
        "powerbi_dim_sa2.csv",
        "powerbi_dim_season.csv",
    ]
    missing = [f for f in expected_files if not (powerbi_dir / f).exists()]
    assert not missing, f"Missing Power BI export files: {missing}"


def test_powerbi_exports_non_empty():
    import pandas as pd
    powerbi_dir = ROOT / "data" / "processed" / "powerbi_exports"
    if not powerbi_dir.exists():
        pytest.skip("powerbi_exports directory not yet created")
    for f in powerbi_dir.glob("*.csv"):
        df = pd.read_csv(f)
        assert len(df) > 0, f"Power BI export {f.name} is empty"

