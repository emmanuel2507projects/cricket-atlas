"""
Pipeline Script 05: SEIFA 2021 by SA2
=======================================
Input:  data/raw/abs/seifa_2021_sa2.xlsx  (Table 1, released 27 April 2023)
Output: data/processed/staging/seifa_sa2.parquet

Column layout after skiprows=5 (row 5 becomes header):
  '2021 Statistical Area Level 2  (SA2) 9-Digit Code' -> sa2_code
  '2021 Statistical Area Level 2 (SA2) Name '         -> sa2_name
  'Score'     -> irsd_score     (Index of Relative Socio-economic Disadvantage)
  'Decile'    -> irsd_decile
  'Score.1'   -> irsad_score    (Index of Relative Socio-economic Advantage and Disadvantage)
  'Decile.1'  -> irsad_decile
  'Score.2'   -> ier_score      (Index of Economic Resources)
  'Decile.2'  -> ier_decile
  'Score.3'   -> ieo_score      (Index of Education and Occupation)
  'Decile.3'  -> ieo_decile
  'Usual Resident Population' -> usual_resident_population

NOTE: The opportunity atlas scoring formula uses SEIFA IEO (education/occupation proxy).
      Phase 3 will evaluate whether IRSD or another index is more defensible.
      All four SEIFA indexes are retained here for that analysis.
"""

import pathlib
import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parents[2]
INPUT = ROOT / "data" / "raw" / "abs" / "seifa_2021_sa2.xlsx"
OUTPUT = ROOT / "data" / "processed" / "staging" / "seifa_sa2.parquet"

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

print(f"Reading: {INPUT}")
df = pd.read_excel(INPUT, sheet_name="Table 1", skiprows=5, engine="openpyxl")
print(f"Total rows read: {len(df)}")
print(f"Columns: {list(df.columns)}")

# --- Rename columns ---
col_map = {
    df.columns[0]: "sa2_code_raw",
    df.columns[1]: "sa2_name",
    df.columns[2]: "irsd_score",
    df.columns[3]: "irsd_decile",
    df.columns[4]: "irsad_score",
    df.columns[5]: "irsad_decile",
    df.columns[6]: "ier_score",
    df.columns[7]: "ier_decile",
    df.columns[8]: "ieo_score",
    df.columns[9]: "ieo_decile",
    df.columns[10]: "usual_resident_population",
}
df = df.rename(columns=col_map)

# --- Filter to valid SA2 records (9-digit numeric codes) ---
df = df[df["sa2_code_raw"].notna()].copy()
# SA2 codes may be int or float; convert robustly
df["sa2_code_str"] = df["sa2_code_raw"].apply(
    lambda x: str(int(x)) if isinstance(x, (int, float)) else str(x).strip()
)

# Keep only rows where code is exactly 9 digits and all numeric
mask = df["sa2_code_str"].str.match(r"^\d{9}$")
dropped = (~mask).sum()
if dropped:
    print(f"Dropped {dropped} non-SA2 rows (copyright notices, blank rows, etc.)")
df = df[mask].copy()

df["sa2_code"] = df["sa2_code_str"].str.zfill(9)
df = df.drop(columns=["sa2_code_raw", "sa2_code_str"])
df = df[["sa2_code"] + [c for c in df.columns if c != "sa2_code"]]

print(f"Valid SA2 rows: {len(df)}")

# --- Validate numeric columns ---
score_cols = ["irsd_score", "irsad_score", "ier_score", "ieo_score"]
decile_cols = ["irsd_decile", "irsad_decile", "ier_decile", "ieo_decile"]

for col in score_cols + decile_cols:
    df[col] = pd.to_numeric(df[col], errors="coerce")

for col in score_cols:
    n_null = df[col].isna().sum()
    out_range = ((df[col] < 600) | (df[col] > 1200)).sum()
    if n_null:
        print(f"  WARNING: {col} has {n_null} null values")
    if out_range:
        print(f"  WARNING: {col} has {out_range} values outside 600-1200 range")
    else:
        print(f"  {col}: range [{df[col].min():.0f}, {df[col].max():.0f}], nulls={n_null}")

for col in decile_cols:
    n_null = df[col].isna().sum()
    out_range = (~df[col].isin(range(1, 11))).sum()
    if n_null:
        print(f"  WARNING: {col} has {n_null} null values")
    if out_range and not n_null:
        print(f"  WARNING: {col} has {out_range} values outside 1-10")
    else:
        print(f"  {col}: range [{int(df[col].min())}-{int(df[col].max())}], nulls={n_null}")

assert df["sa2_code"].is_unique, "Duplicate SA2 codes found"

# --- Write ---
df.to_parquet(OUTPUT, engine="pyarrow", index=False)
print(f"\nOutput: {OUTPUT}")
print(f"  Rows: {len(df)}")
print(f"  Nulls per column:")
print(df[score_cols + decile_cols].isna().sum().to_string())
print("DONE: 05_seifa.py completed successfully")
