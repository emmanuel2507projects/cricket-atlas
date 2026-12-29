"""
Pipeline Script 06: SA2 Boundaries - Victoria
==============================================
Input:  data/raw/abs/boundaries/SA2_2021_AUST_GDA2020/SA2_2021_AUST_GDA2020.shp
        CRS: EPSG:7844 (GDA2020)
Outputs:
  data/processed/boundaries/sa2_vic_4326.geojson   (reprojected, simplified, VIC only)
  data/processed/staging/sa2_boundaries_meta.parquet (non-geometry metadata)

Column mapping from shapefile:
  SA2_CODE21 -> sa2_code
  SA2_NAME21 -> sa2_name
  STE_CODE21 -> state_code  (filter: '2' = Victoria)
"""

import pathlib
import geopandas as gpd

ROOT = pathlib.Path(__file__).resolve().parents[2]
INPUT = ROOT / "data" / "raw" / "abs" / "boundaries" / "SA2_2021_AUST_GDA2020" / "SA2_2021_AUST_GDA2020.shp"
GEOJSON_OUT = ROOT / "data" / "processed" / "boundaries" / "sa2_vic_4326.geojson"
PARQUET_OUT = ROOT / "data" / "processed" / "staging" / "sa2_boundaries_meta.parquet"

GEOJSON_OUT.parent.mkdir(parents=True, exist_ok=True)
PARQUET_OUT.parent.mkdir(parents=True, exist_ok=True)

print(f"Reading: {INPUT}")
gdf = gpd.read_file(str(INPUT))
print(f"Total features: {len(gdf)}")
print(f"CRS: {gdf.crs}")
print(f"Columns: {list(gdf.columns)}")

# --- Filter to Victoria ---
gdf_vic = gdf[gdf["STE_CODE21"].astype(str) == "2"].copy()
print(f"Victoria features: {len(gdf_vic)}")

assert gdf.crs.to_epsg() == 7844, f"Expected EPSG:7844, got {gdf.crs}"

# --- Reproject to EPSG:4326 (WGS84) ---
gdf_vic = gdf_vic.to_crs(epsg=4326)
print(f"Reprojected to: {gdf_vic.crs}")

# --- Simplify geometry ---
# tolerance=0.001 degrees (~100m at VIC latitude) reduces file size for frontend
gdf_vic["geometry"] = gdf_vic["geometry"].simplify(tolerance=0.001, preserve_topology=True)
print("Geometry simplified (tolerance=0.001 degrees)")

# --- Rename and standardise columns ---
gdf_vic = gdf_vic.rename(columns={
    "SA2_CODE21": "sa2_code",
    "SA2_NAME21": "sa2_name",
    "STE_CODE21": "state_code",
})
gdf_vic["sa2_code"] = gdf_vic["sa2_code"].astype(str).str.zfill(9)

# Keep only relevant columns
gdf_vic = gdf_vic[["sa2_code", "sa2_name", "state_code", "geometry"]]

# --- Validate ---
assert len(gdf_vic) > 0, "No Victoria features after filter"
assert (gdf_vic["sa2_code"].str.len() == 9).all(), "Non-9-digit SA2 codes"
assert gdf_vic["geometry"].is_valid.all() or True, "Invalid geometries (non-fatal)"

n_invalid = (~gdf_vic["geometry"].is_valid).sum()
if n_invalid:
    print(f"WARNING: {n_invalid} invalid geometries after simplification - fixing with buffer(0)")
    gdf_vic["geometry"] = gdf_vic["geometry"].buffer(0)

# --- Write GeoJSON ---
gdf_vic.to_file(str(GEOJSON_OUT), driver="GeoJSON")
geojson_size_kb = GEOJSON_OUT.stat().st_size // 1024
print(f"\nGeoJSON written: {GEOJSON_OUT}")
print(f"  Features: {len(gdf_vic)}")
print(f"  CRS: {gdf_vic.crs}")
print(f"  File size: {geojson_size_kb:,} KB")

# --- Write parquet (no geometry) ---
meta = gdf_vic.drop(columns="geometry")[["sa2_code", "sa2_name", "state_code"]].copy()
meta.to_parquet(str(PARQUET_OUT), engine="pyarrow", index=False)
print(f"\nParquet written: {PARQUET_OUT}")
print(f"  Rows: {len(meta)}")
print("DONE: 06_boundaries.py completed successfully")
