"""
inspect_clubs.py
Cricket Atlas -- Workstream 3: Club and Program Location Data Inspection

Loads the OpenStreetMap cricket facilities JSON (and optionally the
Victoria Sport and Recreation Facilities XLSX), prints summary statistics,
and produces a summary table of named facilities with coordinates.

Usage:
    python inspect_clubs.py

Dependencies:
    - openpyxl (for the VIC XLSX file)
    - tabulate (optional, for pretty tables; falls back to plain print)
"""

import json
import os
import sys
from collections import Counter
from pathlib import Path

# --- Paths ----------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent.parent
OSM_PATH = BASE_DIR / "data" / "raw" / "clubs" / "osm_cricket_australia.json"
VIC_PATH = BASE_DIR / "data" / "raw" / "clubs" / "vic_sport_recreation_facilities.xlsx"


# ==========================================================================
# 1. OpenStreetMap data
# ==========================================================================

def inspect_osm(path: Path) -> None:
    print("=" * 60)
    print("OPENSTREETMAP: Australian Cricket Facilities")
    print("Source: Overpass API  |  Licence: ODbL")
    print("=" * 60)

    if not path.exists():
        print(f"File not found: {path}")
        return

    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)

    elements = data.get("elements", [])
    print(f"Total elements:          {len(elements)}")

    # Element type breakdown
    type_counts = Counter(e.get("type") for e in elements)
    for t, n in sorted(type_counts.items(), key=lambda x: -x[1]):
        print(f"  {t:<12}: {n}")

    # Field completeness
    has_name    = sum(1 for e in elements if "name" in e.get("tags", {}))
    has_suburb  = sum(1 for e in elements if "addr:suburb"   in e.get("tags", {}))
    has_pcode   = sum(1 for e in elements if "addr:postcode" in e.get("tags", {}))
    has_leisure = sum(1 for e in elements if "leisure"       in e.get("tags", {}))
    has_coords  = sum(1 for e in elements if "lat" in e or "center" in e)

    print(f"\nField completeness:")
    print(f"  Has name:              {has_name:>5}  ({100*has_name/len(elements):.1f}%)")
    print(f"  Has addr:suburb:       {has_suburb:>5}  ({100*has_suburb/len(elements):.1f}%)")
    print(f"  Has addr:postcode:     {has_pcode:>5}  ({100*has_pcode/len(elements):.1f}%)")
    print(f"  Has leisure tag:       {has_leisure:>5}  ({100*has_leisure/len(elements):.1f}%)")
    print(f"  Has coordinates:       {has_coords:>5}  ({100*has_coords/len(elements):.1f}%)")

    # Leisure tag breakdown
    leisure_counts = Counter(
        e["tags"]["leisure"]
        for e in elements
        if "leisure" in e.get("tags", {})
    )
    print(f"\nLeisure tag values (top 5):")
    for lv, n in leisure_counts.most_common(5):
        print(f"  {lv:<25}: {n}")

    # Approximate state distribution
    def classify_state(lat, lon):
        if -35.9 <= lat <= -35.1 and 148.7 <= lon <= 149.4:
            return "ACT"
        if -43.7 <= lat <= -40.5 and 144.0 <= lon <= 148.5:
            return "TAS"
        if -39.0 <= lat <= -34.0 and 141.0 <= lon <= 150.0:
            return "VIC"
        if -37.5 <= lat <= -28.5 and 141.0 <= lon <= 153.5:
            return "NSW"
        if -29.0 <= lat <= -10.5 and 138.0 <= lon <= 154.0:
            return "QLD"
        if -38.0 <= lat <= -26.0 and 129.0 <= lon <= 141.0:
            return "SA"
        if -35.5 <= lat <= -13.5 and 113.0 <= lon <= 129.0:
            return "WA"
        if -26.0 <= lat <= -11.0 and 129.0 <= lon <= 138.0:
            return "NT"
        return "Other"

    state_counts: Counter = Counter()
    for e in elements:
        lat = e.get("lat") or (e.get("center", {}) or {}).get("lat")
        lon = e.get("lon") or (e.get("center", {}) or {}).get("lon")
        if lat is not None and lon is not None:
            state_counts[classify_state(lat, lon)] += 1

    print(f"\nApproximate state distribution:")
    for state, n in sorted(state_counts.items(), key=lambda x: -x[1]):
        bar = "#" * (n // 100)
        print(f"  {state:<6}: {n:>4}  {bar}")

    # Named facilities summary table
    named = [
        e for e in elements
        if "name" in e.get("tags", {})
    ]
    print(f"\nNamed facility sample (first 20 of {len(named)}):")
    header = f"  {'Name':<45} {'Lat':>10} {'Lon':>11} {'leisure':<15} {'suburb':<20}"
    print(header)
    print("  " + "-" * (len(header) - 2))
    for e in named[:20]:
        tags = e.get("tags", {})
        lat = e.get("lat") or (e.get("center", {}) or {}).get("lat")
        lon = e.get("lon") or (e.get("center", {}) or {}).get("lon")
        name   = tags.get("name", "")[:44]
        leisure = tags.get("leisure", "")[:14]
        suburb  = tags.get("addr:suburb", "")[:19]
        print(f"  {name:<45} {lat:>10.5f} {lon:>11.5f} {leisure:<15} {suburb:<20}")

    print()


# ==========================================================================
# 2. Victoria Sport & Recreation Facilities
# ==========================================================================

def inspect_vic(path: Path) -> None:
    print("=" * 60)
    print("VICTORIA: Sport and Recreation Facilities")
    print("Source: Dept. of Jobs, Skills, Industry and Regions (data.gov.au)")
    print("Licence: CC BY 3.0 Australia")
    print("=" * 60)

    if not path.exists():
        print(f"File not found: {path}")
        return

    try:
        import openpyxl
    except ImportError:
        print("openpyxl not installed -- skipping VIC dataset inspection.")
        print("Install with:  pip install openpyxl")
        return

    wb = openpyxl.load_workbook(str(path), read_only=True, data_only=True)
    ws = wb.active

    headers = []
    for row in ws.iter_rows(min_row=1, max_row=1, values_only=True):
        headers = list(row)

    rows = list(ws.iter_rows(min_row=2, values_only=True))
    wb.close()

    print(f"Columns ({len(headers)}): {headers}")
    print(f"Total rows (all sports): {len(rows)}")

    sports_idx  = headers.index("Sports Played")
    name_idx    = headers.index("Facility Name")
    suburb_idx  = headers.index("Suburb/Town")
    pcode_idx   = headers.index("Pcode")
    lat_idx     = headers.index("Latitude")
    lon_idx     = headers.index("Longitude")
    lga_idx     = headers.index("LGA Name")
    surface_idx = headers.index("Field/Surface Type")

    cricket_rows = [
        r for r in rows
        if r[sports_idx] and "cricket" in str(r[sports_idx]).lower()
    ]
    print(f"Cricket rows:            {len(cricket_rows)}")

    unique_names = {r[name_idx] for r in cricket_rows}
    missing_lat  = sum(1 for r in cricket_rows if not r[lat_idx])
    missing_pcode = sum(1 for r in cricket_rows if not r[pcode_idx])

    print(f"Unique facility names:   {len(unique_names)}")
    print(f"Missing latitude:        {missing_lat}")
    print(f"Missing postcode:        {missing_pcode}")

    sports_in_cricket = Counter(r[sports_idx] for r in cricket_rows)
    print(f"\nCricket sub-types:")
    for s, n in sports_in_cricket.most_common():
        print(f"  {s:<30}: {n}")

    surface_counts = Counter(r[surface_idx] for r in cricket_rows if r[surface_idx])
    print(f"\nSurface types:")
    for s, n in surface_counts.most_common():
        print(f"  {s:<30}: {n}")

    # Sample
    print(f"\nSample cricket facilities (first 10):")
    hdr = f"  {'Facility Name':<40} {'Suburb':<20} {'Postcode':<8} {'Lat':>10} {'Lon':>11}"
    print(hdr)
    print("  " + "-" * (len(hdr) - 2))
    for r in cricket_rows[:10]:
        name   = str(r[name_idx] or "")[:39]
        suburb = str(r[suburb_idx] or "")[:19]
        pcode  = str(r[pcode_idx] or "")[:7]
        lat    = r[lat_idx] or ""
        lon    = r[lon_idx] or ""
        try:
            lat_str = f"{float(lat):>10.5f}"
            lon_str = f"{float(lon):>11.5f}"
        except (TypeError, ValueError):
            lat_str = f"{'N/A':>10}"
            lon_str = f"{'N/A':>11}"
        print(f"  {name:<40} {suburb:<20} {pcode:<8} {lat_str} {lon_str}")

    print()


# ==========================================================================
# Entry point
# ==========================================================================

if __name__ == "__main__":
    inspect_osm(OSM_PATH)
    inspect_vic(VIC_PATH)
    print("Inspection complete.")
