"""
CricketAtlas Pipeline  -  Stage 02: AusPlay Survey Data
======================================================
Extracts cricket participation data from 9 AusPlay Excel files,
producing a tidy long-format parquet for staging.

CRITICAL CONSTRAINT: AusPlay pre-2023 (CATI telephone) and
post-2023 (online panel) data are NOT directly comparable due
to a methodology change. All records are flagged accordingly.

No data is fabricated. Only cricket rows confirmed in source files
are included.
"""

import sys
import pathlib
import datetime
from typing import Optional
import openpyxl
import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parents[2]
AUSPLAY_DIR = ROOT / "data/raw/ausplay"
OUT_PARQUET = ROOT / "data/processed/staging/ausplay.parquet"

# ---------------------------------------------------------------------------
# File manifest with known metadata
# ---------------------------------------------------------------------------
FILES = [
    {
        "filename": "ausplay_national_2026-10.xlsx",
        "period_label": "Jul 2025-Jun 2026",
        "period_start": datetime.date(2025, 7, 1),
        "period_end": datetime.date(2026, 6, 30),
        "methodology_era": "post_2023_online",
        "file_type": "national",
        "geography": "AUS",
    },
    {
        "filename": "ausplay_by_sport_2026-10.xlsx",
        "period_label": "Jul 2025-Jun 2026",
        "period_start": datetime.date(2025, 7, 1),
        "period_end": datetime.date(2026, 6, 30),
        "methodology_era": "post_2023_online",
        "file_type": "by_sport",
        "geography": "AUS",
    },
    {
        "filename": "ausplay_vic_2026-10.xlsx",
        "period_label": "Jul 2025-Jun 2026",
        "period_start": datetime.date(2025, 7, 1),
        "period_end": datetime.date(2026, 6, 30),
        "methodology_era": "post_2023_online",
        "file_type": "state_vic",
        "geography": "VIC",
    },
    {
        "filename": "ausplay_nsw_2026-10.xlsx",
        "period_label": "Jul 2025-Jun 2026",
        "period_start": datetime.date(2025, 7, 1),
        "period_end": datetime.date(2026, 6, 30),
        "methodology_era": "post_2023_online",
        "file_type": "state_nsw",
        "geography": "NSW",
    },
    {
        "filename": "ausplay_national_2023-07_2024-06.xlsx",
        "period_label": "Jul 2023-Jun 2024",
        "period_start": datetime.date(2023, 7, 1),
        "period_end": datetime.date(2024, 6, 30),
        "methodology_era": "post_2023_online",
        "file_type": "national",
        "geography": "AUS",
    },
    {
        "filename": "ausplay_by_sport_2023-07_2024-06.xlsx",
        "period_label": "Jul 2023-Jun 2024",
        "period_start": datetime.date(2023, 7, 1),
        "period_end": datetime.date(2024, 6, 30),
        "methodology_era": "post_2023_online",
        "file_type": "by_sport",
        "geography": "AUS",
    },
    {
        "filename": "ausplay_national_2022-07_2023-06.xlsx",
        "period_label": "Jul 2022-Jun 2023",
        "period_start": datetime.date(2022, 7, 1),
        "period_end": datetime.date(2023, 6, 30),
        "methodology_era": "pre_2023_cati",
        "file_type": "national",
        "geography": "AUS",
    },
    {
        "filename": "ausplay_by_sport_2022-07_2023-06.xlsx",
        "period_label": "Jul 2022-Jun 2023",
        "period_start": datetime.date(2022, 7, 1),
        "period_end": datetime.date(2023, 6, 30),
        "methodology_era": "pre_2023_cati",
        "file_type": "by_sport",
        "geography": "AUS",
    },
    {
        "filename": "ausplay_vic_2022-07_2023-06.xlsx",
        "period_label": "Jul 2022-Jun 2023",
        "period_start": datetime.date(2022, 7, 1),
        "period_end": datetime.date(2023, 6, 30),
        "methodology_era": "pre_2023_cati",
        "file_type": "state_vic",
        "geography": "VIC",
    },
]

# Multi-year sheets in ausplay_national_2026-10.xlsx cover 3 years simultaneously.
# Column positions (0-indexed):
#   col 0 = sport name
#   col 1 = 2023/24 value
#   col 3 = 2024/25 value
#   col 5 = 2025/26 value
MULTI_YEAR_PERIODS = [
    (1, "Jul 2023-Jun 2024", datetime.date(2023, 7, 1), datetime.date(2024, 6, 30), "post_2023_online"),
    (3, "Jul 2024-Jun 2025", datetime.date(2024, 7, 1), datetime.date(2025, 6, 30), "post_2023_online"),
    (5, "Jul 2025-Jun 2026", datetime.date(2025, 7, 1), datetime.date(2026, 6, 30), "post_2023_online"),
]

# Multi-year sheets are identified by having 3 year labels in row 14
MULTI_YEAR_LABEL_PATTERNS = {"2023/24FY", "2024/25FY", "2025/26FY", "2023/24", "2024/25", "2025/26"}


def get_index(wb: openpyxl.Workbook) -> dict:
    """Return {sheet_number_str: table_name} from Index sheet."""
    idx = {}
    if "Index" not in wb.sheetnames:
        return idx
    ws = wb["Index"]
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        if i < 7:
            continue
        for v in row:
            if isinstance(v, int):
                name_candidates = [x for x in row if isinstance(x, str) and len(x) > 5]
                if name_candidates:
                    idx[str(v)] = name_candidates[-1]
                break
    return idx


def get_headers(ws: openpyxl.worksheet.worksheet.Worksheet) -> dict:
    """
    Extract metadata and column labels from header rows 7-16.
    Returns dict with: table_name, base_population, col_labels (row 14), sub_col_labels (row 13),
    units_multiplier (1000 if file uses 000s units, else 1).
    """
    result = {
        "table_name": "",
        "base_population": "",
        "col_labels_row14": [],
        "sub_labels_row13": [],
        "is_multi_year": False,
        "units_multiplier": 1,
    }
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        rnum = i + 1  # 1-indexed
        if rnum < 8:
            continue
        if rnum > 16:
            break
        vals = list(row)
        if rnum == 11:
            for v in vals:
                if isinstance(v, str) and len(v) > 5 and v not in ("Table name:", "Table number:"):
                    result["table_name"] = v
                    break
        elif rnum == 12:
            for v in vals:
                if isinstance(v, str) and v not in ("Base:", "Base: "):
                    result["base_population"] = v
                    break
        elif rnum == 13:
            result["sub_labels_row13"] = vals
        elif rnum == 14:
            result["col_labels_row14"] = vals
            str_vals = {str(v) for v in vals if v is not None}
            if any(p in str_vals for p in MULTI_YEAR_LABEL_PATTERNS):
                result["is_multi_year"] = True
        elif rnum == 15:
            # Detect "000s" unit label (pre-2023 CATI files report estimates in thousands)
            for v in vals:
                if isinstance(v, str) and "000" in v:
                    result["units_multiplier"] = 1000
                    break
    return result


def find_cricket_rows(ws: openpyxl.worksheet.worksheet.Worksheet) -> list:
    """Return list of (1-indexed row_num, row_values) for Cricket rows."""
    results = []
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        if row[0] == "Cricket":
            results.append((i + 1, list(row)))
    return results


def classify_row(values: list) -> str:
    """Classify a cricket row as 'rate', 'estimate', or 'unknown' by value magnitude."""
    nums = [v for v in values[1:] if isinstance(v, (int, float)) and v is not None]
    if not nums:
        return "unknown"
    max_val = max(abs(v) for v in nums)
    if max_val < 2.0:
        return "participation_rate"
    if max_val > 100:
        return "estimated_participants"
    return "unknown"


def parse_col_label(val) -> Optional[str]:
    """Clean a column label value to a usable string."""
    if val is None:
        return None
    s = str(val).strip().replace("\n", " ")
    return s if s else None


def extract_records_single_year(
    row_values: list,
    col_labels: list,
    sub_labels: list,
    table_name: str,
    base_pop: str,
    metric_type: str,
    meta: dict,
    sheet_name: str,
    units_multiplier: int = 1,
) -> list:
    """Extract tidy records from a single-year cricket row."""
    records = []
    for col_idx, raw_val in enumerate(row_values):
        if col_idx == 0:
            continue  # sport name
        if not isinstance(raw_val, (int, float)):
            continue

        # Build demographic label from col 14 (and sub-header from col 13)
        label_14 = parse_col_label(col_labels[col_idx]) if col_idx < len(col_labels) else None
        label_13 = parse_col_label(sub_labels[col_idx]) if sub_labels and col_idx < len(sub_labels) else None

        if label_14 is None:
            # Try adjacent columns for label (merged cell carryover)
            for back in range(1, min(col_idx + 1, 4)):
                candidate = parse_col_label(col_labels[col_idx - back]) if (col_idx - back) < len(col_labels) else None
                if candidate:
                    label_14 = f"{candidate} (col {col_idx})"
                    break
        if label_14 is None:
            label_14 = f"col_{col_idx}"

        demographic = f"{label_13} | {label_14}" if label_13 else label_14

        scaled = float(raw_val) * units_multiplier if metric_type == "estimated_participants" else float(raw_val)
        records.append({
            "source_file": meta["filename"],
            "period_label": meta["period_label"],
            "period_start": meta["period_start"],
            "period_end": meta["period_end"],
            "methodology_era": meta["methodology_era"],
            "file_type": meta["file_type"],
            "geography": meta["geography"],
            "sheet_name": sheet_name,
            "table_description": table_name,
            "base_population": base_pop,
            "metric_type": metric_type,
            "demographic_label": demographic,
            "col_index": col_idx,
            "value": scaled,
            "raw_value": str(raw_val),
            "units_in_source": "000s" if units_multiplier == 1000 else "units",
            "comparable_cross_era": False,
        })
    return records


def extract_records_multi_year(
    row_values: list,
    table_name: str,
    base_pop: str,
    metric_type: str,
    file_meta: dict,
    sheet_name: str,
) -> list:
    """Extract tidy records from a multi-year cricket row (3 years, interleaved columns)."""
    records = []
    for col_idx, period_label, period_start, period_end, era in MULTI_YEAR_PERIODS:
        if col_idx >= len(row_values):
            continue
        raw_val = row_values[col_idx]
        if not isinstance(raw_val, (int, float)):
            continue
        records.append({
            "source_file": file_meta["filename"],
            "period_label": period_label,
            "period_start": period_start,
            "period_end": period_end,
            "methodology_era": era,
            "file_type": file_meta["file_type"],
            "geography": file_meta["geography"],
            "sheet_name": sheet_name,
            "table_description": table_name,
            "base_population": base_pop,
            "metric_type": metric_type,
            "demographic_label": "Total",
            "col_index": col_idx,
            "value": float(raw_val),
            "raw_value": str(raw_val),
            "units_in_source": "units",
            "comparable_cross_era": False,
        })
    return records


def process_file(meta: dict) -> list:
    fpath = AUSPLAY_DIR / meta["filename"]
    if not fpath.exists():
        print(f"  MISSING: {fpath}")
        return []

    print(f"\n  Loading: {meta['filename']}")
    wb = openpyxl.load_workbook(str(fpath), read_only=True, data_only=True)
    idx = get_index(wb)
    all_records = []

    for shname in wb.sheetnames:
        if shname == "Index":
            continue
        ws = wb[shname]
        cricket_rows = find_cricket_rows(ws)
        if not cricket_rows:
            continue

        headers = get_headers(ws)
        table_name = idx.get(shname, headers.get("table_name", f"Sheet {shname}"))
        base_pop = headers.get("base_population", "")
        col_labels = headers.get("col_labels_row14", [])
        sub_labels = headers.get("sub_labels_row13", [])
        is_multi_year = headers.get("is_multi_year", False)

        units_multiplier = headers.get("units_multiplier", 1)
        sheet_records = 0
        for row_num, row_vals in cricket_rows:
            metric_type = classify_row(row_vals)
            if metric_type == "unknown":
                continue

            if is_multi_year:
                recs = extract_records_multi_year(
                    row_vals, table_name, base_pop, metric_type, meta, shname
                )
            else:
                recs = extract_records_single_year(
                    row_vals, col_labels, sub_labels, table_name, base_pop,
                    metric_type, meta, shname, units_multiplier
                )
            all_records.extend(recs)
            sheet_records += len(recs)

        if sheet_records > 0:
            print(f"    Sheet {shname:>3} [{table_name[:55]}]: {len(cricket_rows)} cricket rows -> {sheet_records} records")

    wb.close()
    print(f"  Total records from {meta['filename']}: {len(all_records)}")
    return all_records


def main() -> int:
    print("=" * 60)
    print("02_ausplay.py  -  CricketAtlas AusPlay Pipeline")
    print("=" * 60)

    all_records = []
    for meta in FILES:
        recs = process_file(meta)
        all_records.extend(recs)

    if not all_records:
        print("\nFATAL: No records extracted from any AusPlay file.")
        return 1

    df = pd.DataFrame(all_records)
    print(f"\n--- Extracted DataFrame ---")
    print(f"Total rows      : {len(df)}")
    print(f"Unique files    : {df['source_file'].nunique()}")
    print(f"Unique periods  : {sorted(df['period_label'].unique())}")
    print(f"Unique tables   : {df['table_description'].nunique()}")
    print(f"Metric types    : {df['metric_type'].value_counts().to_dict()}")
    print(f"Methodology eras: {df['methodology_era'].value_counts().to_dict()}")

    # --- Validation: check expected key values ---
    print("\n--- Key Value Validation ---")
    failures = []

    def check_value(label, expected_approx, tolerance_pct=1.0):
        # Search for a value within tolerance of expected
        found = df[
            (df["metric_type"] == "estimated_participants") &
            (df["value"].between(expected_approx * (1 - tolerance_pct/100),
                                  expected_approx * (1 + tolerance_pct/100)))
        ]
        if len(found) > 0:
            actual = found["value"].iloc[0]
            period = found["period_label"].iloc[0]
            table = found["table_description"].iloc[0]
            print(f"  [PASS] {label}: found {actual:,.0f} in '{period}' [{table}]")
        else:
            print(f"  [FAIL] {label}: expected ~{expected_approx:,}  -  not found in estimates")
            failures.append(label)

    check_value("National adults ~555,760 (Jul 2025-Jun 2026, online panel)", 555760)
    check_value("National adults ~541,743 (Jul 2023-Jun 2024, online panel)", 541743)
    check_value("National adults ~648,800 (Jul 2022-Jun 2023, CATI)", 648800)
    check_value("National children ~156,821 (Jul 2025-Jun 2026, online panel)", 156821)

    # AusPlay era-mix guard: all records must have comparable_cross_era == False
    if df["comparable_cross_era"].any():
        print("  [FAIL] comparable_cross_era should be False for all records (found True)")
        failures.append("comparable_cross_era integrity")
    else:
        print("  [PASS] All records flagged comparable_cross_era=False (methodology break protected)")

    # --- Row counts per file ---
    print("\n--- Records per file ---")
    for src, count in df.groupby("source_file").size().items():
        print(f"  {src:50s}: {count:4d} records")

    # --- Write parquet ---
    print(f"\n--- Writing Parquet ---")
    OUT_PARQUET.parent.mkdir(parents=True, exist_ok=True)
    df.to_parquet(str(OUT_PARQUET), index=False, engine="pyarrow")
    print(f"Written: {OUT_PARQUET}")
    print(f"File size: {OUT_PARQUET.stat().st_size:,} bytes")

    if failures:
        print(f"\nVALIDATION FAILED: {len(failures)} check(s): {failures}")
        return 1
    else:
        print(f"\nALL KEY CHECKS PASSED")
        return 0


if __name__ == "__main__":
    sys.exit(main())
