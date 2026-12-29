"""
Pipeline Step 07: Facility to SA2 Spatial Join
===============================================
Joins cricket facilities (DataVic + OSM) to Victorian SA2 boundaries
using a point-in-polygon spatial join. Outputs:
  - facilities_with_sa2.parquet  : facility records with their SA2 assignment
  - facility_counts_sa2.parquet  : SA2-level facility count aggregation

Requires:
  data/processed/staging/facilities.parquet
  data/processed/boundaries/sa2_vic_4326.geojson

Usage:
  python -I scripts/pipeline/07_facility_sa2_join.py
"""

import sys
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

import pandas as pd
import geopandas as gpd
from shapely.geometry import Point

STAGING = ROOT / "data" / "processed" / "staging"
BOUNDARIES = ROOT / "data" / "processed" / "boundaries"

FACILITIES_IN = STAGING / "facilities.parquet"
BOUNDARIES_IN = BOUNDARIES / "sa2_vic_4326.geojson"
FACILITIES_OUT = STAGING / "facilities_with_sa2.parquet"
FACILITY_COUNTS_OUT = STAGING / "facility_counts_sa2.parquet"


def main():
    print("=== Step 07: Facility SA2 Spatial Join ===\n")

    # --- Load inputs ---
    print("Loading facilities...")
    facilities_df = pd.read_parquet(FACILITIES_IN)
    print(f"  Facilities loaded: {len(facilities_df):,} rows")
    print(f"  Columns: {list(facilities_df.columns)}")

    # Identify lat/lon columns (handle minor naming variations)
    lat_col = next((c for c in facilities_df.columns if c.lower() in ('latitude', 'lat')), None)
    lon_col = next((c for c in facilities_df.columns if c.lower() in ('longitude', 'lon', 'lng')), None)
    if lat_col is None or lon_col is None:
        raise ValueError(
            f"Cannot find lat/lon columns in facilities.parquet. "
            f"Available: {list(facilities_df.columns)}"
        )
    print(f"  Using coordinate columns: lat='{lat_col}', lon='{lon_col}'")

    # Drop rows with missing coordinates
    n_before = len(facilities_df)
    facilities_df = facilities_df.dropna(subset=[lat_col, lon_col])
    n_dropped = n_before - len(facilities_df)
    if n_dropped:
        print(f"  Dropped {n_dropped} rows with missing coordinates.")

    # Create GeoDataFrame
    facilities_gdf = gpd.GeoDataFrame(
        facilities_df,
        geometry=[Point(lon, lat) for lon, lat in zip(facilities_df[lon_col], facilities_df[lat_col])],
        crs="EPSG:4326",
    )

    print("\nLoading SA2 boundaries...")
    sa2_gdf = gpd.read_file(BOUNDARIES_IN)
    print(f"  SA2 boundaries loaded: {len(sa2_gdf):,} features")
    print(f"  Columns: {list(sa2_gdf.columns)}")
    print(f"  CRS: {sa2_gdf.crs}")

    # Identify SA2 code column
    sa2_code_col = next(
        (c for c in sa2_gdf.columns if 'sa2_code' in c.lower() or 'sa2code' in c.lower()),
        None
    )
    if sa2_code_col is None:
        raise ValueError(
            f"Cannot find sa2_code column in boundaries GeoJSON. "
            f"Available: {list(sa2_gdf.columns)}"
        )
    # Normalise column names for the join
    sa2_gdf = sa2_gdf.rename(columns={sa2_code_col: 'sa2_code'})
    sa2_name_col = next(
        (c for c in sa2_gdf.columns if 'sa2_name' in c.lower()), None
    )
    if sa2_name_col and sa2_name_col != 'sa2_name':
        sa2_gdf = sa2_gdf.rename(columns={sa2_name_col: 'sa2_name'})

    # --- Spatial join ---
    print("\nRunning spatial join (point-in-polygon)...")
    joined = gpd.sjoin(
        facilities_gdf,
        sa2_gdf[['sa2_code', 'sa2_name', 'geometry']],
        how='left',
        predicate='within',
    )

    # Rename index_right if present
    if 'index_right' in joined.columns:
        joined = joined.drop(columns=['index_right'])

    n_matched = joined['sa2_code'].notna().sum()
    n_unmatched = joined['sa2_code'].isna().sum()
    print(f"  Matched to SA2: {n_matched:,}")
    print(f"  Unmatched (outside VIC SA2 boundaries): {n_unmatched:,}")
    if n_unmatched > 0:
        unmatched_sample = joined[joined['sa2_code'].isna()][[lat_col, lon_col]].head(5)
        print(f"  Sample unmatched coordinates:\n{unmatched_sample}")

    # Drop geometry column for parquet output
    joined_df = pd.DataFrame(joined.drop(columns=['geometry']))

    # --- Write facilities with SA2 ---
    joined_df.to_parquet(FACILITIES_OUT, index=False)
    print(f"\nWritten: {FACILITIES_OUT.name}  ({len(joined_df):,} rows)")

    # --- Aggregate facility counts per SA2 ---
    print("\nAggregating facility counts per SA2...")

    # Count per SA2
    fa_counts = (
        joined_df[joined_df['sa2_code'].notna()]
        .groupby('sa2_code')
        .agg(
            facility_count_total=('facility_id', 'count'),
            facility_count_datavic=('source', lambda x: (x == 'datavic').sum()),
            facility_count_osm=('source', lambda x: (x == 'osm').sum()),
            is_duplicate_candidate_count=(
                'is_duplicate_candidate', lambda x: x.sum() if hasattr(x, 'sum') else 0
            ),
        )
        .reset_index()
    )

    # SA2s with zero facilities (Victoria-only SA2s not in the join result)
    all_vic_sa2s = sa2_gdf[['sa2_code']].copy()
    all_vic_sa2s['sa2_code'] = all_vic_sa2s['sa2_code'].astype(str)
    fa_counts['sa2_code'] = fa_counts['sa2_code'].astype(str)

    fa_full = all_vic_sa2s.merge(fa_counts, on='sa2_code', how='left')
    fa_full['facility_count_total'] = fa_full['facility_count_total'].fillna(0).astype(int)
    fa_full['facility_count_datavic'] = fa_full['facility_count_datavic'].fillna(0).astype(int)
    fa_full['facility_count_osm'] = fa_full['facility_count_osm'].fillna(0).astype(int)

    fa_full.to_parquet(FACILITY_COUNTS_OUT, index=False)
    print(f"Written: {FACILITY_COUNTS_OUT.name}  ({len(fa_full):,} SA2 rows)")
    print(f"  SA2s with >=1 facility: {(fa_full['facility_count_total'] > 0).sum()}")
    print(f"  SA2s with 0 facilities: {(fa_full['facility_count_total'] == 0).sum()}")
    print(f"  Max facilities in one SA2: {fa_full['facility_count_total'].max()}")
    print(f"  Total facility assignments: {fa_full['facility_count_total'].sum()}")

    print("\n=== Step 07 complete ===")


if __name__ == "__main__":
    main()
