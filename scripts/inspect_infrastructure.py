"""
Workstream 6 â€” Cricket Infrastructure and Accessibility
Inspection script: loads DataVic and OSM cricket facility data,
produces counts by LGA/region, and compares the two sources.

Usage:
    python inspect_infrastructure.py

Outputs:
    - Console: summary statistics
    - datavic_cricket_records.csv       (filtered cricket rows from DJSIR dataset)
    - osm_cricket_victoria_summary.csv  (OSM element summary)
    - comparison_summary.csv            (cross-source proximity match)

Requirements:
    pip install openpyxl
    (OSM JSON must already be downloaded to data/raw/infrastructure/)
"""

import os
import json
import csv
import math
from collections import Counter, defaultdict

# â”€â”€â”€ Paths â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data", "raw", "infrastructure")
XLSX_PATH = os.path.join(DATA_DIR, "datavic_sport_facilities.xlsx")
OSM_PATH  = os.path.join(DATA_DIR, "osm_cricket_victoria.json")
CSV_CRICKET_OUT = os.path.join(DATA_DIR, "datavic_cricket_records.csv")
OSM_SUMMARY_OUT = os.path.join(DATA_DIR, "osm_cricket_victoria_summary.csv")
COMPARISON_OUT  = os.path.join(DATA_DIR, "comparison_summary.csv")


# â”€â”€â”€ 1. Load DataVic XLSX â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
def load_datavic(xlsx_path, csv_out=None):
    """Load wholeIFMD sheet, filter for cricket, return list of dicts."""
    try:
        import openpyxl
    except ImportError:
        print("ERROR: openpyxl not installed. Run: pip install openpyxl")
        return []

    print(f"\n[DataVic] Loading: {xlsx_path}")
    wb = openpyxl.load_workbook(xlsx_path, read_only=True, data_only=True)
    ws = wb["wholeIFMD"]

    headers = []
    for row in ws.iter_rows(min_row=1, max_row=1, values_only=True):
        headers = list(row)

    total_rows = 0
    cricket_rows = []
    for row in ws.iter_rows(min_row=2, values_only=True):
        total_rows += 1
        row_dict = dict(zip(headers, row))
        sport = str(row_dict.get("Sports Played") or "").strip()
        if "cricket" in sport.lower():
            cricket_rows.append(row_dict)

    print(f"  Total rows in sheet: {total_rows}")
    print(f"  Cricket-specific rows: {len(cricket_rows)}")

    # Write cricket CSV
    if csv_out and cricket_rows:
        with open(csv_out, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=headers)
            writer.writeheader()
            writer.writerows(cricket_rows)
        print(f"  Cricket CSV written: {csv_out}")

    return cricket_rows, headers


# â”€â”€â”€ 2. Analyse DataVic cricket records â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
def analyse_datavic(cricket_rows):
    """Print LGA distribution, surface types, coordinate completeness."""
    print("\n[DataVic] Cricket facility analysis")

    # Distinct facility IDs
    facilities = set(r["Facility ID"] for r in cricket_rows)
    print(f"  Distinct facilities: {len(facilities)}")

    # Coordinate completeness
    valid_coords = 0
    swapped_coords = 0
    missing_coords = 0
    for r in cricket_rows:
        lat_s = str(r.get("Latitude") or "").strip()
        lon_s = str(r.get("Longitude") or "").strip()
        if not lat_s:
            missing_coords += 1
            continue
        try:
            lat = float(lat_s)
            lon = float(lon_s)
            # Victoria bounding box check
            if -39.5 <= lat <= -33.5 and 140.5 <= lon <= 150.0:
                valid_coords += 1
            else:
                swapped_coords += 1
        except ValueError:
            missing_coords += 1

    print(f"  Valid Victoria coordinates: {valid_coords}/{len(cricket_rows)}")
    print(f"  Swapped/corrupt coordinates: {swapped_coords}/{len(cricket_rows)}")
    print(f"  Missing coordinates: {missing_coords}/{len(cricket_rows)}")

    # LGA distribution
    lga_counter = Counter(str(r.get("LGA Name") or "").strip() for r in cricket_rows)
    missing_lga = lga_counter.get("", 0)
    print(f"\n  LGA Name missing: {missing_lga}/{len(cricket_rows)}")
    print(f"  Distinct LGAs with cricket: {len(lga_counter) - (1 if missing_lga else 0)}")
    print(f"\n  Top 20 LGAs by cricket record count:")
    for lga, cnt in lga_counter.most_common(20):
        if lga:
            print(f"    {lga}: {cnt}")

    # Sport type variations
    sport_counter = Counter(str(r.get("Sports Played") or "").strip() for r in cricket_rows)
    print(f"\n  Cricket sport type variations:")
    for s, c in sport_counter.most_common():
        print(f"    {s}: {c}")

    # Surface type
    surface_counter = Counter(str(r.get("Field/Surface Type") or "").strip() for r in cricket_rows)
    print(f"\n  Surface types:")
    for s, c in surface_counter.most_common():
        print(f"    '{s}': {c}")

    # Facility category
    cat_counter = Counter(str(r.get("Facility Category") or "").strip() for r in cricket_rows)
    print(f"\n  Facility categories:")
    for cat, c in cat_counter.most_common():
        print(f"    '{cat[:60]}': {c}")

    # Ownership
    own_counter = Counter(str(r.get("Facility Ownership") or "").strip() for r in cricket_rows)
    print(f"\n  Ownership:")
    for o, c in own_counter.most_common():
        print(f"    '{o}': {c}")

    return lga_counter


# â”€â”€â”€ 3. Load and analyse OSM data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
def load_osm(osm_path, summary_out=None):
    """Load OSM JSON, return elements list with summary."""
    print(f"\n[OSM] Loading: {osm_path}")
    with open(osm_path, encoding="utf-8") as f:
        data = json.load(f)
    elements = data.get("elements", [])
    print(f"  Total elements: {len(elements)}")

    # Type distribution
    type_counter = Counter(el.get("type") for el in elements)
    print(f"  Types: {dict(type_counter)}")

    # Coordinate completeness
    with_coords = 0
    osm_records = []
    for el in elements:
        lat = el.get("lat") or (el.get("center", {}).get("lat") if el.get("center") else None)
        lon = el.get("lon") or (el.get("center", {}).get("lon") if el.get("center") else None)
        if lat and lon:
            with_coords += 1
        name = el.get("tags", {}).get("name", "")
        leisure = el.get("tags", {}).get("leisure", "")
        surface = el.get("tags", {}).get("surface", "")
        addr_suburb = el.get("tags", {}).get("addr:suburb", "")
        addr_postcode = el.get("tags", {}).get("addr:postcode", "")
        osm_records.append({
            "osm_id": el.get("id"),
            "type": el.get("type"),
            "lat": lat,
            "lon": lon,
            "name": name,
            "leisure": leisure,
            "surface": surface,
            "addr_suburb": addr_suburb,
            "addr_postcode": addr_postcode,
        })
    print(f"  Elements with coordinates: {with_coords}/{len(elements)}")

    # Leisure distribution
    leisure_counter = Counter(el.get("tags", {}).get("leisure", "") for el in elements)
    print(f"\n  Leisure tag values:")
    for l, c in leisure_counter.most_common():
        print(f"    '{l}': {c}")

    # Surface distribution
    surface_counter = Counter(el.get("tags", {}).get("surface", "") for el in elements)
    print(f"\n  Surface tag values:")
    for s, c in surface_counter.most_common(10):
        print(f"    '{s}': {c}")

    # Named elements
    named = sum(1 for el in elements if el.get("tags", {}).get("name"))
    print(f"\n  Named elements: {named}/{len(elements)}")

    # Address coverage
    addr_suburb = sum(1 for el in elements if el.get("tags", {}).get("addr:suburb"))
    addr_postcode = sum(1 for el in elements if el.get("tags", {}).get("addr:postcode"))
    print(f"  Elements with addr:suburb: {addr_suburb}")
    print(f"  Elements with addr:postcode: {addr_postcode}")

    # Write summary CSV
    if summary_out and osm_records:
        with open(summary_out, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=osm_records[0].keys())
            writer.writeheader()
            writer.writerows(osm_records)
        print(f"\n  OSM summary CSV written: {summary_out}")

    return osm_records


# â”€â”€â”€ 4. Cross-source proximity comparison â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
def _haversine(lat1, lon1, lat2, lon2):
    """Return distance in metres between two points."""
    R = 6371000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def compare_sources(datavic_rows, osm_records, threshold_m=100, comparison_out=None):
    """Find DataVic facilities with matching OSM elements within threshold_m metres."""
    print(f"\n[Comparison] Matching within {threshold_m} m ...")

    # Build DataVic coordinate list (valid Victoria coords only)
    dv_points = []
    for r in datavic_rows:
        lat_s = str(r.get("Latitude") or "").strip()
        lon_s = str(r.get("Longitude") or "").strip()
        if not lat_s:
            continue
        try:
            lat = float(lat_s)
            lon = float(lon_s)
            if -39.5 <= lat <= -33.5 and 140.5 <= lon <= 150.0:
                dv_points.append({
                    "dv_facility_id": r.get("Facility ID"),
                    "dv_name": r.get("Facility Name"),
                    "dv_lga": r.get("LGA Name"),
                    "dv_lat": lat,
                    "dv_lon": lon,
                })
        except ValueError:
            pass

    # Build OSM coordinate list
    osm_points = [(rec["lat"], rec["lon"], rec["osm_id"], rec["name"])
                  for rec in osm_records if rec["lat"] and rec["lon"]]

    # Proximity matching
    dv_matched = set()
    osm_matched = set()
    comparison_records = []

    for i, dv in enumerate(dv_points):
        best_dist = threshold_m + 1
        best_osm = None
        for j, (olat, olon, oid, oname) in enumerate(osm_points):
            d = _haversine(dv["dv_lat"], dv["dv_lon"], olat, olon)
            if d < best_dist:
                best_dist = d
                best_osm = (j, oid, oname, olat, olon)

        matched = best_dist <= threshold_m
        if matched:
            dv_matched.add(i)
            osm_matched.add(best_osm[0])

        comparison_records.append({
            "dv_facility_id": dv["dv_facility_id"],
            "dv_name": dv["dv_name"],
            "dv_lga": dv["dv_lga"],
            "dv_lat": dv["dv_lat"],
            "dv_lon": dv["dv_lon"],
            "osm_matched": matched,
            "osm_distance_m": round(best_dist, 1) if matched else None,
            "osm_id": best_osm[1] if matched else None,
            "osm_name": best_osm[2] if matched else None,
        })

    total_dv = len(dv_points)
    total_osm = len(osm_points)
    print(f"  DataVic facilities with valid coords: {total_dv}")
    print(f"  OSM elements with coords: {total_osm}")
    print(f"  DataVic matched in OSM: {len(dv_matched)}/{total_dv} "
          f"({100 * len(dv_matched) / total_dv:.1f}%)")
    print(f"  OSM elements matched in DataVic: {len(osm_matched)}/{total_osm} "
          f"({100 * len(osm_matched) / total_osm:.1f}%)")
    print(f"  DataVic NOT found in OSM: {total_dv - len(dv_matched)}")
    print(f"  OSM NOT found in DataVic: {total_osm - len(osm_matched)}")

    if comparison_out and comparison_records:
        with open(comparison_out, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=comparison_records[0].keys())
            writer.writeheader()
            writer.writerows(comparison_records)
        print(f"\n  Comparison CSV written: {comparison_out}")

    return comparison_records


# â”€â”€â”€ Main â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
if __name__ == "__main__":
    print("=" * 70)
    print("Workstream 6 â€” Cricket Infrastructure Inspection")
    print("=" * 70)

    # Load DataVic
    if os.path.exists(XLSX_PATH):
        cricket_rows, headers = load_datavic(XLSX_PATH, csv_out=CSV_CRICKET_OUT)
        analyse_datavic(cricket_rows)
    else:
        print(f"[DataVic] XLSX not found: {XLSX_PATH}")
        cricket_rows = []

    # Load OSM
    if os.path.exists(OSM_PATH):
        osm_records = load_osm(OSM_PATH, summary_out=OSM_SUMMARY_OUT)
    else:
        print(f"[OSM] JSON not found: {OSM_PATH}")
        osm_records = []

    # Compare
    if cricket_rows and osm_records:
        compare_sources(cricket_rows, osm_records,
                        threshold_m=100,
                        comparison_out=COMPARISON_OUT)
    else:
        print("\n[Comparison] Skipped â€” one or both datasets not loaded.")

    print("\n[Done]")
