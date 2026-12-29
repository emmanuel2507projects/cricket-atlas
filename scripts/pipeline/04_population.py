"""
Pipeline Script 04: ABS Estimated Resident Population by SA2
=============================================================
Input:  data/raw/abs/population_by_age_sa2.xlsx  (Table 3 - Persons, 30 June 2025)
Output: data/processed/staging/population_sa2.parquet

Column layout (0-indexed positional after skiprows=6, header=None):
  0  = state_code (1=NSW, 2=VIC, 3=QLD, 4=SA, 5=WA, 6=TAS, 7=NT, 8=ACT)
  1  = state_name
  2  = gccsa_code
  3  = gccsa_name
  4  = sa4_code
  5  = sa4_name
  6  = sa3_code
  7  = sa3_name
  8  = sa2_code (stored as float, e.g. 201011001.0 - convert to 9-digit str)
  9  = sa2_name
  10 = age 0-4,  11 = age 5-9,  12 = age 10-14, 13 = age 15-19
  14 = age 20-24, 15 = age 25-29, ... 27 = age 85+
  28 = total_persons
"""

import sys
import pathlib
import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parents[2]
INPUT = ROOT / "data" / "raw" / "abs" / "population_by_age_sa2.xlsx"
OUTPUT = ROOT / "data" / "processed" / "staging" / "population_sa2.parquet"

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

print(f"Reading: {INPUT}")
df = pd.read_excel(INPUT, sheet_name="Table 3", skiprows=6, header=None, engine="openpyxl")
print(f"Total rows read: {len(df)}, columns: {len(df.columns)}")

# --- Filter Victoria ---
vic = df[df[0] == 2].copy()
print(f"Victoria rows: {len(vic)}")

# --- SA2 code: float -> int -> 9-digit zero-padded string ---
vic = vic[vic[8].notna()].copy()
vic["sa2_code"] = vic[8].astype(int).astype(str).str.zfill(9)

# Validate all codes are exactly 9 digits
bad = vic[vic["sa2_code"].str.len() != 9]
if len(bad):
    print(f"WARNING: {len(bad)} rows with non-9-digit SA2 codes - dropping")
    vic = vic[vic["sa2_code"].str.len() == 9]

print(f"Valid Victoria SA2 rows: {len(vic)}")

# --- Rename columns ---
vic = vic.rename(columns={
    0: "state_code_raw",
    1: "state_name",
    9: "sa2_name",
    10: "age_0_4",
    11: "age_5_9",
    12: "age_10_14",
    13: "age_15_19",
    14: "age_20_24",
    15: "age_25_29",
    16: "age_30_34",
    17: "age_35_39",
    18: "age_40_44",
    19: "age_45_49",
    20: "age_50_54",
    21: "age_55_59",
    22: "age_60_64",
    23: "age_65_69",
    24: "age_70_74",
    25: "age_75_79",
    26: "age_80_84",
    27: "age_85_plus",
    28: "total_persons",
})

# --- Derived columns ---
# [PROXY MEASURE] pop_5_17_approx: 5-9 (full) + 10-14 (full) + 15-19 × 3/5
# Assumes uniform age distribution within the 15-19 five-year band.
# Selects ages 15, 16, 17 from {15,16,17,18,19}.
vic["pop_5_17_approx"] = vic["age_5_9"] + vic["age_10_14"] + vic["age_15_19"] * 0.6

# [PROXY MEASURE] pop_5_12_approx: 5-9 (full) + 10-14 × 3/5
# Assumes uniform distribution in 10-14 band; selects ages 10,11,12.
vic["pop_5_12_approx"] = vic["age_5_9"] + vic["age_10_14"] * 0.6

# [PROXY MEASURE] pop_0_17_approx: 0-4 + 5-9 + 10-14 + 15-19 × 3/5
vic["pop_0_17_approx"] = (
    vic["age_0_4"] + vic["age_5_9"] + vic["age_10_14"] + vic["age_15_19"] * 0.6
)

vic["state_code"] = 2
vic["erp_reference_date"] = "2025-06-30"
vic["proxy_measure_note"] = (
    "pop_5_17_approx and pop_5_12_approx use uniform age-within-band assumption"
)

# --- Select output columns ---
keep = [
    "sa2_code", "sa2_name", "state_code", "erp_reference_date",
    "age_0_4", "age_5_9", "age_10_14", "age_15_19", "age_20_24", "age_25_29",
    "pop_5_12_approx", "pop_5_17_approx", "pop_0_17_approx", "total_persons",
    "proxy_measure_note",
]
out = vic[keep].copy()

# --- Validate ---
assert out["sa2_code"].is_unique, "Duplicate SA2 codes found"
assert out["total_persons"].isna().sum() == 0, "Null total_persons values found"
assert (out["pop_5_17_approx"] >= 0).all(), "Negative pop_5_17_approx"

# --- Write ---
out.to_parquet(OUTPUT, engine="pyarrow", index=False)
print(f"\nOutput: {OUTPUT}")
print(f"  Rows: {len(out)}")
print(f"  Total persons (VIC): {int(out['total_persons'].sum()):,}")
print(f"  Sum pop_5_12_approx: {int(out['pop_5_12_approx'].sum()):,}")
print(f"  Sum pop_5_17_approx: {int(out['pop_5_17_approx'].sum()):,}")
print(f"  SA2 code range: {out['sa2_code'].min()} – {out['sa2_code'].max()}")
print("DONE: 04_population.py completed successfully")
