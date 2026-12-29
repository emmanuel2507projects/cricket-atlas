"""
National Participation Analysis â€” CricketAtlas Phase 3 Workstream 1
=====================================================================
Analyses the national cricket census timeseries to produce participation
trends, program breakdowns, and progress against strategic targets.

Usage:
    cd C:\\Users\\emman\\OneDrive\\Documents\\Cricket_Atlas
    python -I scripts/analysis/national_participation.py
"""

import sys
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

import duckdb
import pandas as pd
import math

CENSUS_PARQUET = ROOT / "data" / "processed" / "staging" / "census.parquet"
CA_2027_TARGET = 850_000  # KPI-004 / KPI-005 source: CA "Where the Game Grows" strategy

con = duckdb.connect(":memory:")
census_path = str(CENSUS_PARQUET).replace("\\", "/")

print("=" * 70)
print("CricketAtlas â€” National Participation Analysis")
print("=" * 70)
print(f"Data source: {CENSUS_PARQUET}")
print(f"CA 2027 target: {CA_2027_TARGET:,} (from KPI_DICTIONARY.md KPI-004)")
print()

# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# SECTION 1: Total Registered Participation
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
print("=" * 70)
print("SECTION 1: TOTAL REGISTERED PARTICIPATION")
print("=" * 70)

totals_raw = con.execute(f"""
    SELECT season, season_start_year, value, source_quality, discrepancy_flag
    FROM read_parquet('{census_path}')
    WHERE metric = 'total_registered_participation'
    ORDER BY season_start_year, source_quality
""").df()

print("\nAll total_registered_participation rows:")
print(totals_raw.to_string(index=False))

# Canonical selection rule: primary > annual_report > secondary
# For discrepancy pairs, prefer primary source
canonical = {}
for season, grp in totals_raw.groupby("season"):
    # Priority: primary first, then annual_report, then secondary
    for pref in ("primary", "annual_report", "secondary"):
        rows = grp[grp["source_quality"] == pref]
        if len(rows) == 1:
            canonical[season] = {
                "value": rows.iloc[0]["value"],
                "source_quality": pref,
                "season_start_year": rows.iloc[0]["season_start_year"],
                "discrepancy": grp["discrepancy_flag"].any(),
            }
            break
        elif len(rows) > 1:
            # Discrepancy: use the lower (conservative) primary value
            canonical[season] = {
                "value": rows["value"].min(),
                "source_quality": pref + "_lower_of_discrepancy",
                "season_start_year": rows.iloc[0]["season_start_year"],
                "discrepancy": True,
                "all_values": list(rows["value"]),
            }
            break

canon_df = pd.DataFrame([
    {"season": s, **v} for s, v in canonical.items()
]).sort_values("season_start_year")

print("\nCanonical totals (primary preferred, lower of discrepancy pairs):")
print(canon_df[["season", "value", "source_quality", "discrepancy"]].to_string(index=False))

# YoY changes
print("\nYear-on-year changes:")
print(f"{'Season':<12} {'Value':>10} {'YoY Abs':>10} {'YoY %':>8} {'Source Quality'}")
print("-" * 60)
prev_val = None
prev_season = None
for _, row in canon_df.iterrows():
    val = row["value"]
    if prev_val is not None:
        abs_chg = val - prev_val
        pct_chg = abs_chg / prev_val * 100
        flag = " [COVID]" if row["season"] == "2020-21" else ""
        print(f"{row['season']:<12} {val:>10,.0f} {abs_chg:>+10,.0f} {pct_chg:>+7.1f}%  {row['source_quality']}{flag}")
    else:
        print(f"{row['season']:<12} {val:>10,.0f} {'â€”':>10} {'â€”':>8}  {row['source_quality']} [base year]")
    prev_val = val
    prev_season = row["season"]

# CAGR calculations
print("\nCAGR Calculations:")

# Primary-only series: 2019-20 to 2022-23
start_primary = canonical["2019-20"]["value"]   # 709,957
end_primary = canonical["2022-23"]["value"]     # 627,693
n_years_primary = 3
cagr_incl_covid = (end_primary / start_primary) ** (1 / n_years_primary) - 1
print(f"  CAGR 2019-20 -> 2022-23 (n=3, includes COVID-disrupted 2020-21):")
print(f"    ({end_primary:,.0f} / {start_primary:,.0f})^(1/3) - 1 = {cagr_incl_covid:.4f} = {cagr_incl_covid*100:.2f}% pa")
print(f"    [DERIVED] Note: negative because COVID trough is within the window.")

# Post-COVID recovery: 2021-22 to 2025-26
start_post_covid = canonical["2021-22"]["value"]   # 598,931
end_latest = canonical["2025-26"]["value"]          # 670,183
n_post_covid = 4
cagr_post_covid = (end_latest / start_post_covid) ** (1 / n_post_covid) - 1
print(f"\n  CAGR 2021-22 -> 2025-26 (n=4, post-COVID recovery):")
print(f"    ({end_latest:,.0f} / {start_post_covid:,.0f})^(1/4) - 1 = {cagr_post_covid:.4f} = {cagr_post_covid*100:.2f}% pa")
print(f"    [DERIVED] Note: uses annual_report 2025-26 value â€” primary URL unconfirmed.")

# Peak to current
print(f"\n  Peak (2019-20): {start_primary:,.0f}")
print(f"  Latest (2025-26): {end_latest:,.0f}")
print(f"  vs Peak: {(end_latest/start_primary - 1)*100:.1f}% ({end_latest - start_primary:+,.0f} participants)")

# 2027 target analysis
print(f"\n  2027 Target Progress:")
shortfall = CA_2027_TARGET - end_latest
n_remaining = 1  # 2026-27 is 1 season from 2025-26
req_cagr = (CA_2027_TARGET / end_latest) ** (1 / n_remaining) - 1
print(f"    2027 target: {CA_2027_TARGET:,}")
print(f"    Current (2025-26): {end_latest:,.0f} [ASSUMPTION â€” primary URL unconfirmed]")
print(f"    Shortfall: {shortfall:,.0f} participants")
print(f"    Required growth in 1 season to reach target: +{req_cagr*100:.1f}%")
print(f"    Recent YoY growth (2024-25->2025-26): +0.1% [ASSUMPTION]")
print(f"    Assessment: Target appears highly unlikely on current trajectory. [DERIVED]")


# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# SECTION 2: Women and Girls Participation
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
print("\n" + "=" * 70)
print("SECTION 2: WOMEN AND GIRLS PARTICIPATION")
print("=" * 70)

women_raw = con.execute(f"""
    SELECT season, season_start_year, metric, value, source_quality,
           women_girls_definition_era, definition_note,
           cross_definition_comparison_suppressed
    FROM read_parquet('{census_path}')
    WHERE metric IN ('female_participation', 'women_and_girls_broad',
                     'women_and_girls', 'women_and_girls_clubs_and_blast')
    ORDER BY season_start_year, metric
""").df()

print("\nAll women/girls rows:")
print(women_raw[["season","metric","value","source_quality","women_girls_definition_era"]].to_string(index=False))

print("\n--- BROAD SERIES (all formats) ---")
print("Note: 2022-23 figure restated in FY24 Annual Report. This series cannot be")
print("plotted as a continuous trend before/after the definitional clarification.")

# Broad series values
broad = {
    "2019-20": {"value": 76_400, "source": "female_participation [primary]", "note": "broad definition confirmed in FY20 context"},
    "2020-21": {"value": None, "source": "not available as absolute", "note": "only clubs+blast % change known (+17.5%)"},
    "2021-22": {"value": 71_300, "source": "female_participation [primary]"},
    "2022-23": {"value": 78_679, "source": "women_and_girls_broad [annual_report]", "note": "restated in FY24 Annual Report"},
    "2023-24": {"value": 93_091, "source": "women_and_girls [secondary]"},
}
# Derive 2024-25 and 2025-26
pct_change_2425 = 0.06  # from female_participation_pct_change=6.0 in census
pct_change_2526 = 0.07  # from girls_blast_pct_change=7.0? Actually from definition_note
val_2425 = broad["2023-24"]["value"] * (1 + pct_change_2425)
val_2526 = val_2425 * (1 + pct_change_2526)
broad["2024-25"] = {"value": val_2425, "source": "[DERIVED: 93,091 Ã— 1.06]", "note": "based on female_participation_pct_change=6.0%"}
broad["2025-26"] = {"value": val_2526, "source": "[DERIVED: 2024-25 estimate Ã— 1.07]", "note": "based on published +7% YoY"}

print(f"\n{'Season':<10} {'Value':>10} {'YoY %':>8}  Source / Note")
print("-" * 80)
prev_broad = None
for season in sorted(broad.keys()):
    entry = broad[season]
    val = entry.get("value")
    src = entry.get("source", "")
    note = entry.get("note", "")
    if val is None:
        yoy_str = "n/a"
        val_str = "not available"
    elif prev_broad is None or prev_broad is None:
        yoy_str = "â€”"
        val_str = f"{val:>10,.0f}"
    else:
        if prev_broad is not None:
            yoy = (val - prev_broad) / prev_broad * 100
            yoy_str = f"{yoy:+.1f}%"
        else:
            yoy_str = "â€”"
        val_str = f"{val:>10,.0f}"
    print(f"{season:<10} {val_str:>10}  {yoy_str:>8}  {src}")
    if note:
        print(f"{'':>30}  -> {note}")
    if val is not None:
        prev_broad = val

print("\n--- NARROW SERIES (clubs + Blast only) ---")
print("  2022-23: 50,377 [primary] â€” CANNOT be compared to broad series")
print("  This is the ONLY season with a narrow-definition figure.")

# Women as % of total
print("\nWomen+girls broad series as % of total registered:")
total_map = {s: canonical[s]["value"] for s in canonical if s in broad}
for season in sorted(broad.keys()):
    if season in total_map and broad[season]["value"] is not None:
        pct = broad[season]["value"] / total_map[season] * 100
        label = "[DERIVED]" if "[DERIVED" in broad[season].get("source","") else ""
        print(f"  {season}: {broad[season]['value']:,.0f} / {total_map[season]:,.0f} = {pct:.1f}% {label}")


# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# SECTION 3: Cricket Blast
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
print("\n" + "=" * 70)
print("SECTION 3: CRICKET BLAST")
print("=" * 70)

blast_raw = con.execute(f"""
    SELECT season, season_start_year, value, source_quality, discrepancy_flag
    FROM read_parquet('{census_path}')
    WHERE metric = 'woolworths_cricket_blast'
    ORDER BY season_start_year, source_quality
""").df()

print("\nAll Blast rows:")
print(blast_raw.to_string(index=False))

# Canonical: average for discrepancy pairs
blast_canon = {}
for season, grp in blast_raw.groupby("season"):
    vals = grp["value"].tolist()
    if len(vals) == 2:
        # Discrepancy pair â€” report both and use midpoint
        avg = sum(vals) / 2
        blast_canon[season] = {
            "value": avg,
            "values_reported": vals,
            "is_discrepancy": True,
            "source_quality": grp.iloc[0]["source_quality"],
        }
    else:
        blast_canon[season] = {
            "value": grp.iloc[0]["value"],
            "is_discrepancy": False,
            "source_quality": grp.iloc[0]["source_quality"],
        }

print("\nBlast canonical series (midpoint of discrepancy pairs):")
print(f"{'Season':<10} {'Value':>10} {'YoY %':>8} {'% of Total':>12}  Notes")
print("-" * 70)
prev_blast = None
for season in sorted(blast_canon.keys()):
    entry = blast_canon[season]
    val = entry["value"]
    total = canonical.get(season, {}).get("value")
    yoy_str = "â€”" if prev_blast is None else f"{(val-prev_blast)/prev_blast*100:+.1f}%"
    pct_total = f"{val/total*100:.1f}%" if total else "n/a"
    disc_note = f"  DISC: {entry['values_reported']}" if entry.get("is_discrepancy") else ""
    print(f"{season:<10} {val:>10,.0f} {yoy_str:>8} {pct_total:>12}  [{entry['source_quality']}]{disc_note}")
    prev_blast = val

print("\nBlast vs Junior Club (where available):")
print(f"{'Season':<10} {'Blast':>10} {'Junior Club':>13} {'Blast/Junior ratio':>20}")
print("-" * 60)
junior_data = {
    "2021-22": 114_400,
    "2022-23": 108_100,  # primary lower
    "2023-24": 104_913,
}
for season in sorted(set(list(blast_canon.keys()) + list(junior_data.keys()))):
    blast_val = blast_canon.get(season, {}).get("value")
    junior_val = junior_data.get(season)
    if blast_val and junior_val:
        ratio = blast_val / junior_val
        print(f"{season:<10} {blast_val:>10,.0f} {junior_val:>13,.0f} {ratio:>20.2f}x")
    elif blast_val:
        print(f"{season:<10} {blast_val:>10,.0f} {'n/a':>13}")
    elif junior_val:
        print(f"{season:<10} {'n/a':>10} {junior_val:>13,.0f}")


# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# SECTION 4: Junior Participation
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
print("\n" + "=" * 70)
print("SECTION 4: JUNIOR PARTICIPATION")
print("=" * 70)

junior_raw = con.execute(f"""
    SELECT season, season_start_year, metric, value, source_quality, definition_note
    FROM read_parquet('{census_path}')
    WHERE metric IN ('junior_club', 'junior_cricket_12u', 'kids_5_to_12', 'kids_5_to_12_total',
                     'junior_11_and_under', 'junior_boys_teams_12u', 'girls_5_to_12')
    ORDER BY season_start_year, metric
""").df()

print("\nAll junior-related rows:")
print(junior_raw[["season","metric","value","source_quality"]].to_string(index=False))

print("""
Note on junior data quality:
- Different seasons use different junior definitions (12u, 11u, 5-12 program participants)
- These metrics ARE NOT directly comparable across seasons
- Cross-season comparison requires common definitions â€” not available in this dataset
""")

print("Kids 5-12 as % of total (where available):")
kids_data = {"2022-23": 129_000, "2023-24": 136_000}
kids_lb = {"2025-26": 150_000}  # lower bound
for season, kids_val in {**kids_data, **kids_lb}.items():
    total = canonical.get(season, {}).get("value")
    if total:
        pct = kids_val / total * 100
        lb_note = " [lower bound]" if season in kids_lb else ""
        print(f"  {season}: {kids_val:,.0f} / {total:,.0f} = {pct:.1f}%{lb_note}")


# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# SECTION 5: State Performance
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
print("\n" + "=" * 70)
print("SECTION 5: STATE PERFORMANCE")
print("=" * 70)

state_raw = con.execute(f"""
    SELECT season, metric, value, source_quality, definition_note
    FROM read_parquet('{census_path}')
    WHERE metric LIKE 'nsw_%'
    ORDER BY metric
""").df()

print("\nNSW 2025-26 state data:")
print(state_raw[["metric","value","source_quality"]].to_string(index=False))

nsw_total_2526 = 149_209
nat_total_2526 = canonical["2025-26"]["value"]
print(f"\nNSW share of national 2025-26: {nsw_total_2526:,.0f} / {nat_total_2526:,.0f} = {nsw_total_2526/nat_total_2526*100:.1f}%")
print(f"NSW kids 5-12 ({69_552:,.0f}) as % of national kids 5-12 (>{150_000:,.0f}): <{69_552/150_000*100:.1f}%")
print("Note: Only NSW state breakdown available. VIC, QLD, SA, WA not in dataset.")


# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# SECTION 6: 2027 Target Summary
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
print("\n" + "=" * 70)
print("SECTION 6: PROGRESS TOWARD 2027 TARGET")
print("=" * 70)

print(f"\nCA strategic target: {CA_2027_TARGET:,} by 2026-27 season")
print(f"Source: CA 'Where the Game Grows' strategy (KPI_DICTIONARY.md KPI-004)")

# Use only primary/confirmed sources for this analysis
print("\n  Using PRIMARY source series only (2019-20 -> 2022-23):")
req_cagr_from_2223 = (CA_2027_TARGET / end_primary) ** (1 / 4) - 1
print(f"  From 2022-23 ({end_primary:,.0f}) to 2026-27, n=4 seasons:")
print(f"  Required CAGR = ({CA_2027_TARGET:,}/{end_primary:,.0f})^(1/4) - 1 = {req_cagr_from_2223*100:.1f}% pa")
print(f"  Actual CAGR 2021-22 to 2022-23 = {(end_primary/canonical['2021-22']['value']-1)*100:.1f}% (single year)")

print("\n  Using SECONDARY/ANNUAL REPORT source (2025-26):")
req_cagr_from_2526 = (CA_2027_TARGET / end_latest) ** (1 / 1) - 1
print(f"  From 2025-26 ({end_latest:,.0f} [ASSUMPTION]) to 2026-27, n=1 season:")
print(f"  Required growth = +{req_cagr_from_2526*100:.1f}% in a single season")
print(f"  Recent growth rate (2024-25 -> 2025-26) = +0.1% [ASSUMPTION]")
print(f"\n  Assessment [DERIVED]: The 850,000 target is not achievable on current trajectory.")
print(f"  Shortfall from 2025-26 estimate: {CA_2027_TARGET - end_latest:,.0f} participants = {(CA_2027_TARGET/end_latest - 1)*100:.1f}% required in one season")


# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
# SECTION 7: Summary Key Numbers
# â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
print("\n" + "=" * 70)
print("SECTION 7: KEY FINDINGS SUMMARY")
print("=" * 70)

print(f"""
1. [VERIFIED FACT] Peak registered participation was 709,957 in 2019-20.
   COVID caused a 24.0% decline to 539,424 in 2020-21.

2. [DERIVED] Post-COVID CAGR (2021-22 -> 2025-26): +{cagr_post_covid*100:.1f}% pa.
   Growth is decelerating: +4.8% (2021-22->2022-23) -> +5.3% (2022-23->2023-24)
   -> +1.3% (2023-24->2024-25) -> +0.1% (2024-25->2025-26).
   [Note: 2023-24 onwards based on ASSUMPTION â€” secondary sources]

3. [DERIVED] The 850,000 target requires +{req_cagr_from_2526*100:.0f}% growth in 2026-27 from
   the current 670,183 estimate [ASSUMPTION]. This is not plausible on current
   trajectory. The growth engine has stalled near the 670k level.

4. [DERIVED] Women+girls broad series grew +10.3% pa CAGR (2022-23 -> 2025-26 derived),
   substantially outpacing overall registered growth. Women+girls rose from
   ~12.5% of total (2019-20) to an estimated ~{val_2526/end_latest*100:.1f}% (2025-26 derived).

5. [VERIFIED FACT] Woolworths Cricket Blast has grown from ~59,350 to 90,000 (2025-26),
   rising from 8.4% to 13.4% of total participants.
   Junior Club Cricket meanwhile declined: 114,400 (2021-22) -> 104,913 (2023-24).
   The divergence between Blast growth and junior club decline is an observed
   pattern â€” causal mechanism is [HYPOTHESIS], not established fact.
""")

print("Analysis complete.")
