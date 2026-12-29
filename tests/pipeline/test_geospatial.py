"""
Tests for geospatial pipeline outputs: boundaries, facilities, SA2 join.
Run: pytest tests/pipeline/test_geospatial.py -v
"""

import pytest
import pandas as pd
import pathlib
import json

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
STAGING = ROOT / "data" / "processed" / "staging"
BOUNDARIES_DIR = ROOT / "data" / "processed" / "boundaries"

POPULATION_PARQUET = STAGING / "population_sa2.parquet"
SEIFA_PARQUET = STAGING / "seifa_sa2.parquet"
BOUNDARIES_META = STAGING / "sa2_boundaries_meta.parquet"
FACILITIES_PARQUET = STAGING / "facilities.parquet"
FACILITIES_SA2_PARQUET = STAGING / "facilities_with_sa2.parquet"
FACILITY_COUNTS_PARQUET = STAGING / "facility_counts_sa2.parquet"
GEOJSON_PATH = BOUNDARIES_DIR / "sa2_vic_4326.geojson"
OPPORTUNITY_PARQUET = STAGING / "opportunity_scores.parquet"


@pytest.fixture(scope="module")
def population():
    if not POPULATION_PARQUET.exists():
        pytest.skip("population_sa2.parquet not yet generated")
    return pd.read_parquet(POPULATION_PARQUET)


@pytest.fixture(scope="module")
def seifa():
    if not SEIFA_PARQUET.exists():
        pytest.skip("seifa_sa2.parquet not yet generated")
    return pd.read_parquet(SEIFA_PARQUET)


@pytest.fixture(scope="module")
def boundaries_meta():
    if not BOUNDARIES_META.exists():
        pytest.skip("sa2_boundaries_meta.parquet not yet generated")
    return pd.read_parquet(BOUNDARIES_META)


@pytest.fixture(scope="module")
def facilities():
    if not FACILITIES_PARQUET.exists():
        pytest.skip("facilities.parquet not yet generated")
    return pd.read_parquet(FACILITIES_PARQUET)


@pytest.fixture(scope="module")
def facilities_sa2():
    if not FACILITIES_SA2_PARQUET.exists():
        pytest.skip("facilities_with_sa2.parquet not yet generated")
    return pd.read_parquet(FACILITIES_SA2_PARQUET)


@pytest.fixture(scope="module")
def opportunity():
    if not OPPORTUNITY_PARQUET.exists():
        pytest.skip("opportunity_scores.parquet not yet generated")
    return pd.read_parquet(OPPORTUNITY_PARQUET)


# --- Population tests ---

def test_population_vic_row_count(population):
    # Victoria has ~530-550 SA2s in 2021; ERP may have slightly different count
    assert 480 <= len(population) <= 600, \
        f"Expected 480-600 Victorian SA2 rows, got {len(population)}"


def test_population_sa2_code_format(population):
    assert "sa2_code" in population.columns, "Missing sa2_code column"
    invalid = population[population["sa2_code"].astype(str).str.len() != 9]
    assert len(invalid) == 0, \
        f"{len(invalid)} rows with sa2_code not 9 characters"


def test_population_youth_proxy_positive(population):
    if "pop_5_17_approx" in population.columns:
        negative = (population["pop_5_17_approx"] < 0).sum()
        assert negative == 0, f"{negative} negative pop_5_17_approx values"


def test_population_total_vic_plausible(population):
    if "total_persons" in population.columns:
        total = population["total_persons"].sum()
        # Victoria population ~6.6M (2024 ERP)
        assert 5_500_000 <= total <= 8_000_000, \
            f"VIC total population {total:,} outside plausible range"


# --- SEIFA tests ---

def test_seifa_national_row_count(seifa):
    # 2021 ABS has 2,473 SA2s nationally
    assert 2_000 <= len(seifa) <= 2_600, \
        f"Expected 2000-2600 SA2 rows in SEIFA, got {len(seifa)}"


def test_seifa_sa2_code_format(seifa):
    assert "sa2_code" in seifa.columns, "Missing sa2_code column"
    invalid = seifa[seifa["sa2_code"].astype(str).str.len() != 9]
    assert len(invalid) == 0, \
        f"{len(invalid)} rows with sa2_code not 9 characters"


def test_seifa_ieo_score_range(seifa):
    if "ieo_score" in seifa.columns:
        scores = seifa["ieo_score"].dropna()
        assert scores.min() >= 400, f"Min IEO score {scores.min()} below 400"
        assert scores.max() <= 1300, f"Max IEO score {scores.max()} above 1300"


def test_seifa_decile_range(seifa):
    for col in ("irsd_decile", "ieo_decile"):
        if col in seifa.columns:
            vals = seifa[col].dropna()
            assert vals.min() >= 1, f"{col} min < 1"
            assert vals.max() <= 10, f"{col} max > 10"


# --- Boundaries tests ---

def test_geojson_exists():
    assert GEOJSON_PATH.exists(), f"GeoJSON not found: {GEOJSON_PATH}"


def test_geojson_feature_count():
    with open(GEOJSON_PATH) as f:
        gj = json.load(f)
    n_features = len(gj.get("features", []))
    assert 480 <= n_features <= 600, \
        f"Expected 480-600 Victorian SA2 features, got {n_features}"


def test_geojson_wgs84_coordinates():
    with open(GEOJSON_PATH) as f:
        gj = json.load(f)
    for feature in gj["features"][:10]:
        # Check first point in first feature is within Victoria bounding box
        coords = feature["geometry"].get("coordinates", [])
        if coords:
            # Walk to first coordinate pair
            pt = coords
            while isinstance(pt[0], list):
                pt = pt[0]
            lon, lat = pt[0], pt[1]
            assert -39.5 <= lat <= -33.5, f"Lat {lat} outside Victoria range"
            assert 140.5 <= lon <= 150.2, f"Lon {lon} outside Victoria range"


def test_geojson_has_sa2_code_property():
    with open(GEOJSON_PATH) as f:
        gj = json.load(f)
    first = gj["features"][0]
    props = first.get("properties", {})
    assert "sa2_code" in props, \
        f"GeoJSON features missing sa2_code property. Available: {list(props.keys())}"


# --- Facilities tests ---

def test_facilities_row_count(facilities):
    # DataVic: 1624 + OSM: at most 2430, minus out-of-bounds
    # Combined minimum should be > 1000
    assert len(facilities) >= 1_000, \
        f"Expected >= 1000 combined facilities, got {len(facilities)}"


def test_facilities_has_required_columns(facilities):
    required = {"facility_id", "source", "facility_name", "latitude", "longitude"}
    missing = required - set(facilities.columns)
    assert not missing, f"Missing facility columns: {missing}"


def test_facilities_coordinates_in_vic(facilities):
    lat_col = next((c for c in facilities.columns if c.lower() in ('latitude', 'lat')), None)
    lon_col = next((c for c in facilities.columns if c.lower() in ('longitude', 'lon', 'lng')), None)
    if lat_col and lon_col:
        valid_mask = (
            facilities[lat_col].between(-39.5, -33.5) &
            facilities[lon_col].between(140.5, 150.2)
        )
        pct_valid = valid_mask.sum() / len(facilities)
        assert pct_valid >= 0.95, \
            f"Only {pct_valid:.1%} of facilities have VIC-range coordinates"


def test_facilities_source_values(facilities):
    valid_sources = {"datavic", "osm"}
    actual = set(facilities["source"].unique())
    unexpected = actual - valid_sources
    assert not unexpected, f"Unexpected source values: {unexpected}"


def test_facilities_datavic_count(facilities):
    datavic_count = (facilities["source"] == "datavic").sum()
    # Should be close to the original 1,624 DataVic records
    assert 1_400 <= datavic_count <= 1_700, \
        f"Expected ~1624 DataVic facilities, got {datavic_count}"


# --- SA2 join tests ---

def test_facilities_sa2_join_match_rate(facilities_sa2):
    if "sa2_code" not in facilities_sa2.columns:
        pytest.skip("sa2_code column not found in facilities_with_sa2.parquet")
    n_matched = facilities_sa2["sa2_code"].notna().sum()
    total = len(facilities_sa2)
    match_rate = n_matched / total
    # 85% threshold: unmatched includes genuinely out-of-VIC facilities (NSW, ACT)
    # captured by OSM extract, and some VIC facilities near simplified boundary edges.
    assert match_rate >= 0.85, \
        f"SA2 match rate {match_rate:.1%} below 85% threshold"


# --- Opportunity score tests ---

def test_opportunity_score_range(opportunity):
    if "opportunity_score" not in opportunity.columns:
        pytest.skip("opportunity_score column not found")
    scores = opportunity["opportunity_score"].dropna()
    assert scores.min() >= 0, "Opportunity scores below 0"
    assert scores.max() <= 100, "Opportunity scores above 100"


def test_opportunity_provisional_flag(opportunity):
    if "provisional_weights" in opportunity.columns:
        non_provisional = (~opportunity["provisional_weights"]).sum()
        assert non_provisional == 0, \
            f"{non_provisional} opportunity score rows not flagged as provisional"


def test_opportunity_decile_range(opportunity):
    if "opportunity_decile" in opportunity.columns:
        deciles = opportunity["opportunity_decile"].dropna()
        assert deciles.min() >= 1, "Deciles below 1"
        assert deciles.max() <= 10, "Deciles above 10"

