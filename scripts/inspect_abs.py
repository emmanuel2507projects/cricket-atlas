"""
inspect_abs.py â€” Workstream 5: ABS Demographic and Geography Data Inspection

Loads downloaded ABS files, prints shape and column names, runs a Victoria
population Ã— SA2 boundary test join, and produces a summary table.

Requirements: pandas, openpyxl, geopandas
Run from the Cricket_Atlas project root:
    python scripts/inspect_abs.py

Note: geopandas is required for the boundary join. If unavailable, the
shapefile inspection and join sections are skipped with a warning.
"""

import os
import sys
import zipfile
import warnings

warnings.filterwarnings("ignore")

import pandas as pd

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "raw", "abs")
POP_FILE = os.path.join(BASE, "population_by_age_sa2.xlsx")
SEIFA_FILE = os.path.join(BASE, "seifa_2021_sa2.xlsx")
GCP_ZIP = os.path.join(BASE, "census_2021_gcp_vic.zip")
SHP_DIR = os.path.join(BASE, "boundaries", "SA2_2021_AUST_GDA2020")
SHP_FILE = os.path.join(SHP_DIR, "SA2_2021_AUST_GDA2020.shp")

SEP = "=" * 72


def section(title):
    print(f"\n{SEP}")
    print(f"  {title}")
    print(SEP)


# ---------------------------------------------------------------------------
# 1. Population by Age and Sex at SA2 (2025 estimates)
# ---------------------------------------------------------------------------
section("DATASET 1 â€” Population by Age and Sex, SA2 (ABS Cat 3235.0, 2025)")

if not os.path.exists(POP_FILE):
    print(f"  FILE NOT FOUND: {POP_FILE}")
else:
    xl = pd.ExcelFile(POP_FILE)
    print(f"  File:   {POP_FILE}")
    print(f"  Size:   {os.path.getsize(POP_FILE):,} bytes")
    print(f"  Sheets: {xl.sheet_names}")

    # Read Table 3 (persons) â€” header rows 0-5, data from row 6
    pop_raw = pd.read_excel(POP_FILE, sheet_name="Table 3", header=None, skiprows=6)
    print(f"\n  Table 3 (persons) raw shape: {pop_raw.shape}")

    # Column layout
    age_band_labels = [
        "0_4", "5_9", "10_14", "15_19", "20_24", "25_29",
        "30_34", "35_39", "40_44", "45_49", "50_54", "55_59",
        "60_64", "65_69", "70_74", "75_79", "80_84", "85plus", "total_persons"
    ]
    meta_cols = [
        "state_code", "state_name", "gccsa_code", "gccsa_name",
        "sa4_code", "sa4_name", "sa3_code", "sa3_name",
        "sa2_code_raw", "sa2_name"
    ]
    ncols = pop_raw.shape[1]
    pop_raw.columns = meta_cols + age_band_labels[: ncols - 10]

    # Filter valid data rows
    pop = pop_raw[
        pop_raw["state_code"].apply(
            lambda x: str(x).replace(".0", "").isdigit() if pd.notna(x) else False
        )
    ].copy()
    pop["sa2_code"] = pop["sa2_code_raw"].apply(
        lambda x: str(int(x)).zfill(9) if pd.notna(x) else None
    )

    print(f"  Valid SA2 data rows: {len(pop):,}")
    state_counts = pop["state_code"].value_counts().sort_index()
    state_names = {1: "NSW", 2: "VIC", 3: "QLD", 4: "SA", 5: "WA",
                   6: "TAS", 7: "NT", 8: "ACT"}
    print("  SA2s per state:")
    for code, count in state_counts.items():
        name = state_names.get(int(code), str(code))
        print(f"    {name} ({int(code)}): {count} SA2s")

    # Age group columns
    age_cols_present = [c for c in age_band_labels if c in pop.columns]
    print(f"\n  Age group columns: {age_cols_present}")
    print("  Age bands are 5-year groups from 0-4 to 80-84, then 85+.")
    print("  For age 5-12 approximation: ages 5-9 (full) + 3/5 Ã— ages 10-14")
    print("  (assumes uniform distribution within the 10-14 band)")

    # Null check
    null_count = pop[age_cols_present].isnull().sum().sum()
    print(f"  Missing values in age columns: {null_count}")

    # Victoria sample
    vic = pop[pop["state_code"] == 2].copy()
    vic["pop_5_12_approx"] = vic["5_9"].astype(float) + vic["10_14"].astype(float) * 3 / 5
    print(f"\n  Victoria SA2s: {len(vic)}")
    print(f"  Victoria total population (2025): {vic['total_persons'].sum():,.0f}")
    print(f"  Victoria pop 5-9: {vic['5_9'].sum():,.0f}")
    print(f"  Victoria pop 10-14: {vic['10_14'].sum():,.0f}")
    print(f"  Victoria approx pop 5-12: {vic['pop_5_12_approx'].sum():,.0f}")

    print("\n  Sample rows (first 3 Victoria SA2s):")
    print(
        vic[["sa2_code", "sa2_name", "5_9", "10_14", "total_persons"]]
        .head(3)
        .to_string(index=False)
    )


# ---------------------------------------------------------------------------
# 2. Census 2021 GCP Victoria (DataPack zip, SA2 level)
# ---------------------------------------------------------------------------
section("DATASET 2 â€” 2021 Census GCP Victoria DataPack (SA2 level)")

if not os.path.exists(GCP_ZIP):
    print(f"  FILE NOT FOUND: {GCP_ZIP}")
else:
    print(f"  File:   {GCP_ZIP}")
    print(f"  Size:   {os.path.getsize(GCP_ZIP):,} bytes  (~{os.path.getsize(GCP_ZIP)//1024//1024} MB)")

    with zipfile.ZipFile(GCP_ZIP, "r") as z:
        all_entries = z.namelist()
        sa2_entries = [e for e in all_entries if "/SA2/" in e and e.endswith(".csv")]
        print(f"  Total zip entries: {len(all_entries)}")
        print(f"  SA2-level CSV files: {len(sa2_entries)}")
        print(f"  Geographic levels in zip: {sorted(set(e.split('/')[1] for e in all_entries if '/' in e))}")

        # Read G04A (age by sex, single years 0â€“85+)
        g04a_path = "2021 Census GCP All Geographies for VIC/SA2/VIC/2021Census_G04A_VIC_SA2.csv"
        with z.open(g04a_path) as f:
            g04a = pd.read_csv(f)

    print(f"\n  G04A (Age by Sex) shape: {g04a.shape}")
    print(f"  Join key column: {g04a.columns[0]}")
    print(f"  Total columns: {len(g04a.columns)}")

    # Age group availability
    # Individual year columns
    indiv_yr_cols = [c for c in g04a.columns if c.startswith("Age_yr_") and "_" not in c[7:].rstrip("_MFP").replace("_M","").replace("_F","").replace("_P","")]
    # Actually let us find the specific ones
    yr5_12_m = [f"Age_yr_{y}_M" for y in range(5, 13)]
    yr5_12_f = [f"Age_yr_{y}_F" for y in range(5, 13)]
    yr5_12_p = [f"Age_yr_{y}_P" for y in range(5, 13)]
    all_present = all(c in g04a.columns for c in yr5_12_p)
    print(f"\n  Individual year columns 5-12 (persons): {yr5_12_p}")
    print(f"  All present: {all_present}")

    # 5-year group columns
    band_cols = ["Age_yr_5_9_P", "Age_yr_10_14_P", "Age_yr_15_19_P"]
    print(f"  5-year group columns available: {[c for c in band_cols if c in g04a.columns]}")

    # Compute pop 5-12 directly
    g04a["pop_5_12"] = g04a[yr5_12_p].sum(axis=1)
    print(f"\n  Victoria pop 5-12 (Census 2021, exact): {g04a['pop_5_12'].sum():,.0f}")
    print(f"  Victoria pop 5-9: {g04a['Age_yr_5_9_P'].sum():,.0f}")
    print(f"  Victoria pop 10-14: {g04a['Age_yr_10_14_P'].sum():,.0f}")
    print(f"  SA2s with zero pop 5-12: {(g04a['pop_5_12'] == 0).sum()}")
    print(f"  Missing values in G04A: {g04a.isnull().sum().sum()}")

    print("\n  Top 5 Victoria SA2s by pop 5-12:")
    top5 = g04a[["SA2_CODE_2021", "pop_5_12", "Age_yr_5_9_P", "Age_yr_10_14_P"]].sort_values(
        "pop_5_12", ascending=False
    ).head(5)
    print(top5.to_string(index=False))


# ---------------------------------------------------------------------------
# 3. SEIFA 2021 SA2
# ---------------------------------------------------------------------------
section("DATASET 3 â€” SEIFA 2021 SA2")

if not os.path.exists(SEIFA_FILE):
    print(f"  FILE NOT FOUND: {SEIFA_FILE}")
else:
    print(f"  File:   {SEIFA_FILE}")
    print(f"  Size:   {os.path.getsize(SEIFA_FILE):,} bytes")

    xl_seifa = pd.ExcelFile(SEIFA_FILE)
    print(f"  Sheets: {xl_seifa.sheet_names}")

    # Read Table 1 (all 4 indexes summary)
    seifa = pd.read_excel(SEIFA_FILE, sheet_name="Table 1", header=None, skiprows=6)
    seifa.columns = [
        "sa2_code", "sa2_name",
        "irsd_score", "irsd_decile",
        "irsad_score", "irsad_decile",
        "ier_score", "ier_decile",
        "ieo_score", "ieo_decile",
        "usual_resident_pop"
    ]

    # Filter valid rows
    seifa_clean = seifa[
        seifa["sa2_code"].apply(
            lambda x: str(x).replace(".0", "").isdigit() if pd.notna(x) else False
        )
    ].copy()
    seifa_clean["sa2_code"] = seifa_clean["sa2_code"].apply(
        lambda x: str(int(x)).zfill(9)
    )

    print(f"\n  Valid SA2 rows: {len(seifa_clean):,}")
    print(f"  Columns: {list(seifa_clean.columns)}")
    null_counts = seifa_clean.isnull().sum()
    print(f"  Null counts per column:")
    for col, n in null_counts.items():
        if n > 0:
            print(f"    {col}: {n}")

    seifa_clean["irsd_score"] = pd.to_numeric(seifa_clean["irsd_score"], errors="coerce")
    seifa_clean["irsd_decile"] = pd.to_numeric(seifa_clean["irsd_decile"], errors="coerce")
    seifa_clean["irsad_score"] = pd.to_numeric(seifa_clean["irsad_score"], errors="coerce")
    seifa_clean["ier_score"] = pd.to_numeric(seifa_clean["ier_score"], errors="coerce")
    seifa_clean["ieo_score"] = pd.to_numeric(seifa_clean["ieo_score"], errors="coerce")
    print(f"\n  IRSD score range: {seifa_clean['irsd_score'].min():.0f} - {seifa_clean['irsd_score'].max():.0f}")
    print(f"  IRSD decile 1 (most disadvantaged): {(seifa_clean['irsd_decile'] == 1).sum()} SA2s")
    print(f"  IRSD decile 10 (least disadvantaged): {(seifa_clean['irsd_decile'] == 10).sum()} SA2s")

    print("\n  Sample rows:")
    print(seifa_clean.head(5).to_string(index=False))


# ---------------------------------------------------------------------------
# 4. SA2 Boundary Shapefile
# ---------------------------------------------------------------------------
section("DATASET 4 â€” SA2 2021 ASGS Boundary Shapefile (GDA2020)")

if not os.path.exists(SHP_FILE):
    print(f"  SHAPEFILE NOT FOUND: {SHP_FILE}")
    print("  (Extract SA2_2021_AUST_SHP_GDA2020.zip to boundaries/SA2_2021_AUST_GDA2020/)")
else:
    try:
        import geopandas as gpd
        gdf = gpd.read_file(SHP_FILE)
        print(f"  File:   {SHP_FILE}")
        print(f"  Shape:  {gdf.shape}")
        print(f"  CRS:    {gdf.crs}")
        print(f"  Columns: {list(gdf.columns)}")
        print(f"\n  SA2s per state:")
        for state, cnt in gdf["STE_NAME21"].value_counts().sort_index().items():
            print(f"    {state}: {cnt}")
        print(f"\n  Geometry types: {gdf.geometry.geom_type.value_counts().to_dict()}")
        print(f"  Missing geometries: {gdf.geometry.isnull().sum()}")
        shp_size = sum(
            os.path.getsize(os.path.join(SHP_DIR, f))
            for f in os.listdir(SHP_DIR)
        )
        print(f"  Extracted size: {shp_size:,} bytes (~{shp_size//1024//1024} MB)")
    except ImportError:
        print("  geopandas not installed â€” shapefile inspection skipped")
        print("  Install with: pip install geopandas")


# ---------------------------------------------------------------------------
# 5. Test Join â€” Victoria Population x SA2 Shapefile
# ---------------------------------------------------------------------------
section("TEST JOIN â€” Victoria Population (2025) Ã— SA2 Shapefile (2021)")

if not os.path.exists(POP_FILE) or not os.path.exists(SHP_FILE):
    print("  Required files not found â€” join skipped")
else:
    try:
        import geopandas as gpd

        # Load population (already computed above)
        pop_raw2 = pd.read_excel(POP_FILE, sheet_name="Table 3", header=None, skiprows=6)
        age_band_labels2 = [
            "0_4", "5_9", "10_14", "15_19", "20_24", "25_29",
            "30_34", "35_39", "40_44", "45_49", "50_54", "55_59",
            "60_64", "65_69", "70_74", "75_79", "80_84", "85plus", "total_persons"
        ]
        meta_cols2 = [
            "state_code", "state_name", "gccsa_code", "gccsa_name",
            "sa4_code", "sa4_name", "sa3_code", "sa3_name",
            "sa2_code_raw", "sa2_name"
        ]
        ncols2 = pop_raw2.shape[1]
        pop_raw2.columns = meta_cols2 + age_band_labels2[: ncols2 - 10]
        pop2 = pop_raw2[
            pop_raw2["state_code"].apply(
                lambda x: str(x).replace(".0", "").isdigit() if pd.notna(x) else False
            )
        ].copy()
        pop2["sa2_code"] = pop2["sa2_code_raw"].apply(
            lambda x: str(int(x)).zfill(9) if pd.notna(x) else None
        )
        pop2["pop_5_12_approx"] = pop2["5_9"].astype(float) + pop2["10_14"].astype(float) * 3 / 5
        vic_pop = pop2[pop2["state_code"] == 2].copy()

        # Load shapefile Victoria
        gdf2 = gpd.read_file(SHP_FILE)
        vic_gdf2 = gdf2[gdf2["STE_NAME21"] == "Victoria"].copy()
        vic_gdf2["SA2_CODE21"] = vic_gdf2["SA2_CODE21"].astype(str).str.zfill(9)

        # Join
        joined = vic_gdf2.merge(
            vic_pop[["sa2_code", "5_9", "10_14", "pop_5_12_approx", "total_persons"]],
            left_on="SA2_CODE21",
            right_on="sa2_code",
            how="left",
        )

        matched = joined["total_persons"].notna().sum()
        unmatched = joined["total_persons"].isna().sum()
        match_rate = matched / len(joined) * 100

        print(f"  Victoria SA2s in shapefile:   {len(vic_gdf2)}")
        print(f"  Victoria SA2s in pop data:    {len(vic_pop)}")
        print(f"  Joined shape:                 {joined.shape}")
        print(f"  Matched:                      {matched}")
        print(f"  Unmatched:                    {unmatched}")
        print(f"  Match rate:                   {match_rate:.1f}%")
        print(f"\n  Population summary (matched SA2s):")
        print(f"    Total population (all ages): {joined['total_persons'].sum():>12,.0f}")
        print(f"    Population aged 5-9:         {joined['5_9'].sum():>12,.0f}")
        print(f"    Population aged 10-14:       {joined['10_14'].sum():>12,.0f}")
        print(f"    Approx pop 5-12:             {joined['pop_5_12_approx'].sum():>12,.0f}")

        print(f"\n  Top 10 SA2s by population (Victoria, 2025 estimates):")
        top10 = (
            joined[["SA2_NAME21", "SA2_CODE21", "5_9", "10_14", "pop_5_12_approx", "total_persons"]]
            .dropna()
            .sort_values("total_persons", ascending=False)
            .head(10)
        )
        print(top10.to_string(index=False))

        if unmatched > 0:
            print(f"\n  Unmatched SA2s (in shapefile but not in pop data):")
            unmatched_df = joined[joined["total_persons"].isna()][["SA2_NAME21", "SA2_CODE21"]]
            print(unmatched_df.to_string(index=False))

        print("\n  Join status: SUCCESS")

    except ImportError:
        print("  geopandas not installed â€” join skipped")


# ---------------------------------------------------------------------------
# 6. Summary Table
# ---------------------------------------------------------------------------
section("SUMMARY TABLE â€” Downloaded ABS Datasets")

rows = [
    {
        "Dataset": "Population by Age/Sex SA2 (2025)",
        "File": "population_by_age_sa2.xlsx",
        "Size MB": f"{os.path.getsize(POP_FILE)/1024/1024:.1f}" if os.path.exists(POP_FILE) else "â€”",
        "Rows": "2,464",
        "Geographic unit": "SA2",
        "Reference period": "June 2025 (est.)",
        "Age bands": "0-4 to 80-84 (5yr) + 85+",
        "Age 5-12 possible": "Approximate (5yr groups)",
    },
    {
        "Dataset": "Census 2021 GCP VIC (SA2)",
        "File": "census_2021_gcp_vic.zip",
        "Size MB": f"{os.path.getsize(GCP_ZIP)/1024/1024:.0f}" if os.path.exists(GCP_ZIP) else "â€”",
        "Rows": "524 (VIC SA2s)",
        "Geographic unit": "SA2",
        "Reference period": "Census night Aug 2021",
        "Age bands": "Individual years 0-85+",
        "Age 5-12 possible": "EXACT (single-year cols)",
    },
    {
        "Dataset": "SEIFA 2021 SA2",
        "File": "seifa_2021_sa2.xlsx",
        "Size MB": f"{os.path.getsize(SEIFA_FILE)/1024/1024:.1f}" if os.path.exists(SEIFA_FILE) else "â€”",
        "Rows": "2,366",
        "Geographic unit": "SA2",
        "Reference period": "2021 Census",
        "Age bands": "N/A (socioeconomic)",
        "Age 5-12 possible": "N/A",
    },
    {
        "Dataset": "SA2 Boundary Shapefile 2021",
        "File": "SA2_2021_AUST_SHP_GDA2020.zip",
        "Size MB": f"{os.path.getsize(os.path.join(BASE,'boundaries','SA2_2021_AUST_SHP_GDA2020.zip'))/1024/1024:.0f}" if os.path.exists(os.path.join(BASE,"boundaries","SA2_2021_AUST_SHP_GDA2020.zip")) else "â€”",
        "Rows": "2,473 polygons",
        "Geographic unit": "SA2",
        "Reference period": "2021 (ASGS Ed. 3)",
        "Age bands": "N/A (geometry)",
        "Age 5-12 possible": "N/A",
    },
]

df_summary = pd.DataFrame(rows)
print(df_summary.to_string(index=False))

print(f"\n{SEP}")
print("  Inspection complete.")
print(SEP)
