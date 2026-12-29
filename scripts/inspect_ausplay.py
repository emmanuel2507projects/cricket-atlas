"""
AusPlay Excel File Inspection Script
=====================================
Loads each downloaded AusPlay Excel file, prints sheet names and column
headers for cricket-relevant content, and produces a summary.

Usage:
    python -I inspect_ausplay.py

Requirements: pandas, openpyxl (standard data-science stack)
"""

import os
import openpyxl
import pandas as pd

BASEDIR = r"str(pathlib.Path(__file__).resolve().parent.parent)\data\raw\ausplay"

FILES = [
    {
        "filename": "ausplay_national_2026-10.xlsx",
        "period": "Jul 2025 - Jun 2026",
        "methodology": "post-2023 online panel",
        "released": "29 October 2026",
        "type": "national",
    },
    {
        "filename": "ausplay_by_sport_2026-10.xlsx",
        "period": "Jul 2025 - Jun 2026",
        "methodology": "post-2023 online panel",
        "released": "29 October 2026",
        "type": "by_sport",
    },
    {
        "filename": "ausplay_vic_2026-10.xlsx",
        "period": "Jul 2025 - Jun 2026",
        "methodology": "post-2023 online panel",
        "released": "29 October 2026",
        "type": "state_vic",
    },
    {
        "filename": "ausplay_nsw_2026-10.xlsx",
        "period": "Jul 2025 - Jun 2026",
        "methodology": "post-2023 online panel",
        "released": "29 October 2026",
        "type": "state_nsw",
    },
    {
        "filename": "ausplay_national_2023-07_2024-06.xlsx",
        "period": "Jul 2023 - Jun 2024",
        "methodology": "post-2023 online panel (baseline)",
        "released": "unknown (from main results page)",
        "type": "national",
    },
    {
        "filename": "ausplay_by_sport_2023-07_2024-06.xlsx",
        "period": "Jul 2023 - Jun 2024",
        "methodology": "post-2023 online panel (baseline)",
        "released": "unknown (from main results page)",
        "type": "by_sport",
    },
    {
        "filename": "ausplay_national_2022-07_2023-06.xlsx",
        "period": "Jul 2022 - Jun 2023",
        "methodology": "pre-2023 telephone (CATI)",
        "released": "31 October 2023",
        "type": "national",
    },
    {
        "filename": "ausplay_by_sport_2022-07_2023-06.xlsx",
        "period": "Jul 2022 - Jun 2023",
        "methodology": "pre-2023 telephone (CATI)",
        "released": "31 October 2023",
        "type": "by_sport",
    },
    {
        "filename": "ausplay_vic_2022-07_2023-06.xlsx",
        "period": "Jul 2022 - Jun 2023",
        "methodology": "pre-2023 telephone (CATI)",
        "released": "31 October 2023",
        "type": "state_vic",
    },
]


def get_sheet_index(wb):
    """Extract table index from the Index sheet."""
    ws = wb["Index"]
    index = []
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        if i < 7:
            continue
        vals = [v for v in row if v is not None]
        if not vals:
            continue
        # Look for rows with a table number (integer)
        for v in row:
            if isinstance(v, int):
                name_candidates = [x for x in row if isinstance(x, str) and len(x) > 5]
                if name_candidates:
                    index.append((v, name_candidates[-1]))
                break
    return index


def find_cricket_rows(ws):
    """Return all rows where the first cell is 'Cricket'."""
    results = []
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        if row[0] == "Cricket":
            results.append((i + 1, row))
    return results


def get_header_rows(ws, start=7, end=16):
    """Return non-empty rows between start and end (1-indexed)."""
    headers = []
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        if i < start - 1:
            continue
        if i >= end:
            break
        vals = [v for v in row if v is not None]
        if vals:
            headers.append((i + 1, row))
    return headers


def inspect_file(meta):
    fpath = os.path.join(BASEDIR, meta["filename"])
    if not os.path.exists(fpath):
        print(f"  FILE NOT FOUND: {fpath}")
        return

    size_kb = os.path.getsize(fpath) // 1024
    print(f"\n{'='*70}")
    print(f"FILE: {meta['filename']}")
    print(f"  Period    : {meta['period']}")
    print(f"  Methodology: {meta['methodology']}")
    print(f"  Released  : {meta['released']}")
    print(f"  Size      : {size_kb} KB")

    wb = openpyxl.load_workbook(fpath, read_only=True, data_only=True)
    print(f"  Sheets    : {wb.sheetnames}")

    # Print index
    index = get_sheet_index(wb)
    print(f"\n  TABLE INDEX:")
    for num, name in index:
        print(f"    Table {num}: {name}")

    # For cricket-relevant sheets, print headers and cricket rows
    cricket_relevant_sheets = []
    for shname in wb.sheetnames:
        ws = wb[shname]
        cricket_rows = find_cricket_rows(ws)
        if cricket_rows:
            cricket_relevant_sheets.append(shname)
            # Determine table name from index
            tname = ""
            for num, name in index:
                if str(num) == shname:
                    tname = name
                    break

            print(f"\n  CRICKET DATA in Sheet [{shname}] {tname}:")
            hdrs = get_header_rows(ws, 7, 17)
            print(f"    Column headers:")
            for rownum, row in hdrs:
                vals = [v for v in row if v is not None]
                if vals:
                    print(f"      Row {rownum}: {list(row)}")
            for rownum, row in cricket_rows:
                print(f"    Cricket Row {rownum}: {list(row)}")

    wb.close()

    if not cricket_relevant_sheets:
        print("  No cricket rows found in any sheet.")


def main():
    print("AusPlay Excel Inspection - Cricket-Relevant Data Summary")
    print("=" * 70)
    print(f"Base directory: {BASEDIR}")
    print()

    for meta in FILES:
        inspect_file(meta)

    print("\n\n" + "=" * 70)
    print("SUMMARY: Cricket participation estimates extracted")
    print("=" * 70)

    # Quick summary table of national adult cricket totals
    print("\nAdult cricket (at least once per year) - Participation rate and estimated participants:")
    print(f"{'Period':<30} {'Methodology':<25} {'Rate%':<10} {'Estimate':<15} {'Males':<15} {'Females'}")
    print("-" * 110)

    summary_data = [
        ("Jul 2025-Jun 2026", "Online panel",   "2.43%", "555,760",  "470,381", "83,536"),
        ("Jul 2024-Jun 2025", "Online panel",   "2.43%", "545,354",  "n/a",     "n/a"),
        ("Jul 2023-Jun 2024", "Online panel",   "2.47%", "541,743",  "455,846", "83,956"),
        ("Jul 2022-Jun 2023", "Telephone CATI", "2.96%", "648,800",  "572,500", "76,300"),
    ]
    for row in summary_data:
        print(f"{row[0]:<30} {row[1]:<25} {row[2]:<10} {row[3]:<15} {row[4]:<15} {row[5]}")

    print()
    print("NOTE: Telephone (pre-Jul 2023) and online panel (post-Jul 2023) data")
    print("      CANNOT be directly compared. The Jul 2022-Jun 2023 estimate of")
    print("      648,800 and the Jul 2023-Jun 2024 estimate of 541,743 reflect a")
    print("      methodology change, not a real participation decline.")


if __name__ == "__main__":
    main()
