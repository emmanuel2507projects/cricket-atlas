"""
Pipeline Script 03: Cricket Facilities - DataVic + OSM Victoria
================================================================
Inputs:
  data/raw/infrastructure/datavic_cricket_records.csv  (1,624 rows, already filtered to cricket)
  data/raw/infrastructure/osm_cricket_victoria.json    (2,430 elements, sport=cricket)
Output: data/processed/staging/facilities.parquet

Schema:
  facility_id      : str  ('datavic_NNN' or 'osm_NNN')
  source           : str  ('datavic' | 'osm')
  facility_name    : str
  latitude         : float
  longitude        : float
  lga_name         : str  (may be blank for OSM)
  state            : str  ('VIC')
  asset_category   : str
  source_note      : str
  is_duplicate_candidate : bool  (DataVic+OSM within 50m)
"""

import json
import math
import pathlib
import pandas as pd
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
DATAVIC_CSV = ROOT / "data" / "raw" / "infrastructure" / "datavic_cricket_records.csv"
OSM_JSON = ROOT / "data" / "raw" / "infrastructure" / "osm_cricket_victoria.json"
OUTPUT = ROOT / "data" / "processed" / "staging" / "facilities.parquet"

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

VICTORIA_LAT_MIN, VICTORIA_LAT_MAX = -39.5, -33.5
VICTORIA_LON_MIN, VICTORIA_LON_MAX = 140.5, 150.2


def haversine_m(lat1, lon1, lat2, lon2):
    """Return distance in metres between two WGS84 lat/lon points."""
    R = 6_371_000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# ============================================================
# 1. DATAVIC
# ============================================================
print(f"Reading DataVic: {DATAVIC_CSV}")
dv = pd.read_csv(str(DATAVIC_CSV))
print(f"  DataVic rows loaded: {len(dv)}")
print(f"  Columns: {list(dv.columns)}")

dv_records = []
for idx, row in dv.iterrows():
    lat = row.get("Latitude")
    lon = row.get("Longitude")
    name = str(row.get("Facility Name", "")).strip() or "Unnamed DataVic Facility"
    lga = str(row.get("LGA Name", "")).strip()
    category = str(row.get("Facility Category", "")).strip() or "cricket_facility"
    if pd.isna(lat) or pd.isna(lon):
        continue
    lat, lon = float(lat), float(lon)
    dv_records.append({
        "facility_id": f"datavic_{idx}",
        "source": "datavic",
        "facility_name": name,
        "latitude": lat,
        "longitude": lon,
        "lga_name": lga if lga != "nan" else "",
        "state": "VIC",
        "asset_category": category,
        "source_note": "DataVic infrastructure dataset, filtered to sport=cricket",
        "is_duplicate_candidate": False,
    })

df_datavic = pd.DataFrame(dv_records)
print(f"  DataVic records with coords: {len(df_datavic)}")


# ============================================================
# 2. OSM
# ============================================================
print(f"Reading OSM: {OSM_JSON}")
with open(str(OSM_JSON), encoding="utf-8") as f:
    osm_data = json.load(f)

elements = osm_data.get("elements", [])
print(f"  OSM elements total: {len(elements)}")

osm_records = []
skipped_no_coords = 0
for elem in elements:
    etype = elem.get("type")
    eid = elem.get("id")
    tags = elem.get("tags", {})

    # Sport filter: sport=cricket OR (leisure=pitch - potential cricket pitch)
    is_cricket = tags.get("sport") == "cricket"
    is_pitch = tags.get("leisure") == "pitch"
    if not (is_cricket or is_pitch):
        continue

    # Get coordinates
    if etype == "node":
        lat = elem.get("lat")
        lon = elem.get("lon")
    else:
        # ways and relations have center
        center = elem.get("center", {})
        lat = center.get("lat")
        lon = center.get("lon")

    if lat is None or lon is None:
        skipped_no_coords += 1
        continue

    name = tags.get("name", "Unnamed Cricket Facility")
    lga = tags.get("addr:suburb") or tags.get("addr:city") or tags.get("addr:town") or ""

    osm_records.append({
        "facility_id": f"osm_{eid}",
        "source": "osm",
        "facility_name": name,
        "latitude": float(lat),
        "longitude": float(lon),
        "lga_name": lga,
        "state": "VIC",
        "asset_category": "cricket_facility",
        "source_note": "OpenStreetMap Victoria extract, sport=cricket and leisure=pitch features",
        "is_duplicate_candidate": False,
    })

df_osm = pd.DataFrame(osm_records)
print(f"  OSM records extracted: {len(df_osm)}  (skipped no-coords: {skipped_no_coords})")


# ============================================================
# 3. COMBINE
# ============================================================
df_all = pd.concat([df_datavic, df_osm], ignore_index=True)
print(f"\nCombined total: {len(df_all)}")

# --- Bounds filter ---
in_vic = (
    df_all["latitude"].between(VICTORIA_LAT_MIN, VICTORIA_LAT_MAX) &
    df_all["longitude"].between(VICTORIA_LON_MIN, VICTORIA_LON_MAX)
)
dropped_oob = (~in_vic).sum()
df_all = df_all[in_vic].copy()
print(f"Dropped out-of-bounds: {dropped_oob}")
print(f"After bounds filter: {len(df_all)}")


# ============================================================
# 4. DEDUPLICATION FLAG
# ============================================================
# Flag DataVic–OSM pairs within 50m using bounding-box pre-filter + haversine.
dv_sub = df_all[df_all["source"] == "datavic"][["facility_id", "latitude", "longitude"]].copy()
osm_sub = df_all[df_all["source"] == "osm"][["facility_id", "latitude", "longitude"]].copy()

DEGREE_TOL = 0.001  # ~100m bounding box pre-filter
DIST_THRESHOLD_M = 50

dup_set = set()
dv_arr = dv_sub.values  # facility_id, lat, lon
osm_arr = osm_sub.values

for dv_row in dv_arr:
    dv_fid, dv_lat, dv_lon = dv_row[0], float(dv_row[1]), float(dv_row[2])
    # Pre-filter by bounding box
    nearby = osm_sub[
        (osm_sub["latitude"].between(dv_lat - DEGREE_TOL, dv_lat + DEGREE_TOL)) &
        (osm_sub["longitude"].between(dv_lon - DEGREE_TOL, dv_lon + DEGREE_TOL))
    ]
    for _, osm_row in nearby.iterrows():
        dist = haversine_m(dv_lat, dv_lon, float(osm_row["latitude"]), float(osm_row["longitude"]))
        if dist < DIST_THRESHOLD_M:
            dup_set.add(dv_fid)
            dup_set.add(osm_row["facility_id"])

df_all.loc[df_all["facility_id"].isin(dup_set), "is_duplicate_candidate"] = True
n_dups = df_all["is_duplicate_candidate"].sum()
print(f"Duplicate candidates flagged (within 50m): {n_dups}")

# ============================================================
# 5. WRITE
# ============================================================
df_all.to_parquet(str(OUTPUT), engine="pyarrow", index=False)

dv_final = (df_all["source"] == "datavic").sum()
osm_final = (df_all["source"] == "osm").sum()

print(f"\nOutput: {OUTPUT}")
print(f"  DataVic rows:  {dv_final}")
print(f"  OSM rows:      {osm_final}")
print(f"  Total:         {len(df_all)}")
print(f"  Duplicate candidates: {n_dups}")
print("DONE: 03_facilities.py completed successfully")
