"""
AusPlay Participation Analysis  -  CricketAtlas Phase 3 Workstream 2
===================================================================
Exploratory analysis of validated AusPlay datasets (9 Excel files,
pre-processed into ausplay.parquet by pipeline step 02_ausplay.py).

CRITICAL CONSTRAINT: pre_2023_cati and post_2023_online series
represent different survey methodologies. Cross-era comparisons
are NEVER drawn in this analysis.

Usage:
    python -I scripts/analysis/ausplay_analysis.py
"""

import sys
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

import duckdb
import pandas as pd

PARQUET = ROOT / "data" / "processed" / "staging" / "ausplay.parquet"


def pct(num, denom):
    return round(num / denom * 100, 1) if denom else None


def main():
    con = duckdb.connect(":memory:")
    con.execute(f"CREATE VIEW ausplay AS SELECT * FROM read_parquet('{PARQUET}')")

    print("=" * 70)
    print("AusPlay Cricket Participation  -  CricketAtlas Phase 3 Analysis")
    print("=" * 70)

    # ----------------------------------------------------------------
    # 1. DATA STRUCTURE
    # ----------------------------------------------------------------
    print("\n--- 1. DATA STRUCTURE ---")
    rows = con.execute("""
        SELECT methodology_era, file_type, geography, period_label, COUNT(*) n
        FROM ausplay
        GROUP BY methodology_era, file_type, geography, period_label
        ORDER BY methodology_era, file_type, geography, period_label
    """).fetchall()
    for r in rows:
        print(f"  {r[0]:<22} | {r[1]:<12} | {r[2]:<4} | {r[3]:<22} | n={r[4]}")

    print("\n  Table descriptions available:")
    for r in con.execute("SELECT DISTINCT table_description FROM ausplay ORDER BY 1").fetchall():
        print(f"    - {r[0]}")

    # ----------------------------------------------------------------
    # 2. NATIONAL ADULT PARTICIPATION  -  POST-2023 ONLINE
    # ----------------------------------------------------------------
    print("\n--- 2. NATIONAL ADULT PARTICIPATION: POST-2023 ONLINE PANEL ---")
    print("  [VERIFIED FACT  -  from AusPlay national Excel files, online panel era]")

    post = con.execute("""
        SELECT period_label, demographic_label, metric_type, value
        FROM ausplay
        WHERE table_description = 'Participation by activity (adults)'
          AND methodology_era = 'post_2023_online'
          AND file_type = 'national'
          AND demographic_label IN ('Total#', 'Males', 'Females')
        ORDER BY period_label, metric_type, demographic_label
    """).df()

    for period in ["Jul 2023-Jun 2024", "Jul 2024-Jun 2025", "Jul 2025-Jun 2026"]:
        sub = post[post.period_label == period]
        if sub.empty:
            # Check if only Total is available (Jul 2024-Jun 2025)
            total_row = con.execute(f"""
                SELECT value FROM ausplay
                WHERE period_label = '{period}' AND metric_type = 'estimated_participants'
                  AND demographic_label IN ('Total#', 'Total', 'Total | Total')
            """).fetchone()
            if total_row:
                print(f"\n  {period}: Total = {total_row[0]:,.0f} [single data point only]")
            continue
        total_e = sub[(sub.demographic_label == "Total#") & (sub.metric_type == "estimated_participants")]["value"].values
        male_e = sub[(sub.demographic_label == "Males") & (sub.metric_type == "estimated_participants")]["value"].values
        fem_e = sub[(sub.demographic_label == "Females") & (sub.metric_type == "estimated_participants")]["value"].values
        total_r = sub[(sub.demographic_label == "Total#") & (sub.metric_type == "participation_rate")]["value"].values
        male_r = sub[(sub.demographic_label == "Males") & (sub.metric_type == "participation_rate")]["value"].values
        fem_r = sub[(sub.demographic_label == "Females") & (sub.metric_type == "participation_rate")]["value"].values
        if len(total_e):
            t, m, f = (total_e[0], male_e[0] if len(male_e) else None, fem_e[0] if len(fem_e) else None)
            tr = total_r[0] * 100 if len(total_r) else None
            mr = male_r[0] * 100 if len(male_r) else None
            fr = fem_r[0] * 100 if len(fem_r) else None
            print(f"\n  {period} (online panel):")
            print(f"    Total estimated participants: {t:,.0f}  (rate {tr:.2f}%)" if tr else f"    Total: {t:,.0f}")
            if m:
                print(f"    Males:  {m:,.0f}  (rate {mr:.2f}%)")
                print(f"    Females:{f:,.0f}  (rate {fr:.2f}%)")
                print(f"    Female share of adult participants: {pct(f, t):.1f}%")
                print(f"    Male:Female ratio: {m/f:.1f}:1")

    print("\n  *** METHODOLOGY BREAK  -  Jul 2023 ***")
    print("  Pre-2023 CATI and post-2023 online panel estimates CANNOT be compared.")

    # ----------------------------------------------------------------
    # 3. NATIONAL ADULT PARTICIPATION  -  PRE-2023 CATI (separate section)
    # ----------------------------------------------------------------
    print("\n--- 3. NATIONAL ADULT PARTICIPATION: PRE-2023 TELEPHONE CATI ---")
    print("  [VERIFIED FACT  -  from AusPlay national Excel file, CATI era]")
    print("  Reference period: Jul 2022-Jun 2023 ONLY")

    cati = con.execute("""
        SELECT demographic_label, metric_type, value
        FROM ausplay
        WHERE table_description = 'Participation by activity (adults)'
          AND methodology_era = 'pre_2023_cati'
          AND file_type = 'national'
          AND demographic_label IN ('Total | Total', 'Males | Total', 'Females | Total')
    """).fetchall()
    for r in cati:
        lab = r[0].replace(" | Total", "")
        if r[1] == "estimated_participants":
            print(f"  {lab}: {r[2]:,.0f}")
        else:
            print(f"  {lab} rate: {r[2]*100:.2f}%")

    cati_age = con.execute("""
        SELECT demographic_label, metric_type, value
        FROM ausplay
        WHERE table_description = 'Participation by activity (adults)'
          AND methodology_era = 'pre_2023_cati'
          AND file_type = 'national'
          AND demographic_label NOT IN ('Total | Total', 'Males | Total', 'Females | Total')
          AND metric_type = 'estimated_participants'
        ORDER BY demographic_label
    """).fetchall()
    print("  Age breakdown (Jul 2022-Jun 2023 CATI, estimated participants):")
    for r in cati_age:
        print(f"    {r[0]}: {r[2]:,.0f}")

    # ----------------------------------------------------------------
    # 4. ORGANISED vs TOTAL ADULT PARTICIPATION
    # ----------------------------------------------------------------
    print("\n--- 4. ORGANISED vs TOTAL ADULT PARTICIPATION (post-2023) ---")
    for period in ["Jul 2023-Jun 2024", "Jul 2025-Jun 2026"]:
        total_v = con.execute(f"""
            SELECT value FROM ausplay
            WHERE table_description = 'Participation by activity (adults)'
              AND methodology_era = 'post_2023_online'
              AND file_type = 'national'
              AND period_label = '{period}'
              AND demographic_label = 'Total#'
              AND metric_type = 'estimated_participants'
        """).fetchone()
        org_v = con.execute(f"""
            SELECT value FROM ausplay
            WHERE table_description = 'Organised participation by activity (adults)'
              AND methodology_era = 'post_2023_online'
              AND file_type = 'national'
              AND period_label = '{period}'
              AND demographic_label LIKE 'Total organised%'
              AND metric_type = 'estimated_participants'
        """).fetchone()
        if total_v and org_v:
            t, o = total_v[0], org_v[0]
            print(f"  {period}:")
            print(f"    Total adult participants: {t:,.0f}")
            print(f"    Organised participants:   {o:,.0f} ({pct(o, t):.1f}% of total)")
            print(f"    Informal participants:    {t-o:,.0f} ({pct(t-o, t):.1f}% of total)")

    org_gender_2526 = con.execute("""
        SELECT demographic_label, value
        FROM ausplay
        WHERE table_description = 'Organised participation by activity (adults)'
          AND methodology_era = 'post_2023_online'
          AND file_type = 'national'
          AND period_label = 'Jul 2025-Jun 2026'
          AND demographic_label IN ('Males', 'Females', 'Total organised# | col_1')
          AND metric_type = 'estimated_participants'
    """).fetchall()
    print("  Organised by gender (Jul 2025-Jun 2026):")
    for r in org_gender_2526:
        print(f"    {r[0]}: {r[1]:,.0f}")

    # ----------------------------------------------------------------
    # 5. AGE BREAKDOWN (post-2023 adults)
    # ----------------------------------------------------------------
    print("\n--- 5. ADULT AGE BREAKDOWN (post-2023 online panel) ---")
    print("  [PROXY MEASURE: cross-sectional snapshot  -  cannot infer longitudinal retention]")
    age_rows = con.execute("""
        SELECT period_label, demographic_label, value
        FROM ausplay
        WHERE table_description = 'Participation by activity (adults)'
          AND methodology_era = 'post_2023_online'
          AND file_type = 'national'
          AND metric_type = 'estimated_participants'
          AND demographic_label NOT IN ('Total#', 'Males', 'Females', 'Total')
        ORDER BY period_label, demographic_label
    """).fetchall()
    print(f"  {'Age group':<20} {'Jul 2023-Jun 2024':>18} {'Jul 2025-Jun 2026':>18}")
    print(f"  {'-'*60}")
    # Collect by age
    age_dict = {}
    for r in age_rows:
        ag = r[1]
        if ag not in age_dict:
            age_dict[ag] = {}
        age_dict[ag][r[0]] = r[2]
    for ag, periods in sorted(age_dict.items()):
        v2324 = periods.get("Jul 2023-Jun 2024", None)
        v2526 = periods.get("Jul 2025-Jun 2026", None)
        s2324 = f"{v2324:>18,.0f}" if v2324 else f"{'n/a':>18}"
        s2526 = f"{v2526:>18,.0f}" if v2526 else f"{'n/a':>18}"
        print(f"  {ag:<20}{s2324}{s2526}")

    # ----------------------------------------------------------------
    # 6. CHILDREN PARTICIPATION
    # ----------------------------------------------------------------
    print("\n--- 6. CHILDREN PARTICIPATION ---")
    print("  [VERIFIED FACT  -  AusPlay 'children' = 0-14 years, any participation in past year]")
    print("  Post-2023 online: total children including unorganised school activities.")
    print("  Pre-2023 CATI: 'organised' participation only.")
    print("  These series are NOT comparable. Historical context provided from pre-2023.")

    print("\n  Post-2023 online panel (national):")
    child_post = con.execute("""
        SELECT period_label, demographic_label, value
        FROM ausplay
        WHERE base_population = 'Child population'
          AND methodology_era = 'post_2023_online'
          AND file_type = 'national'
          AND metric_type = 'estimated_participants'
          AND table_description IN (
              'Participation by activity (children)',
              'Participation by activity (children) '
          )
        ORDER BY period_label, demographic_label
    """).fetchall()
    cdict = {}
    for r in child_post:
        if r[0] not in cdict:
            cdict[r[0]] = {}
        cdict[r[0]][r[1]] = r[2]
    for period in ["Jul 2023-Jun 2024", "Jul 2025-Jun 2026"]:
        if period in cdict:
            d = cdict[period]
            print(f"\n  {period}:")
            for key in ["Total#", "Males", "Females", "5-8", "9-11", "12-14", "Age group | 0-4"]:
                if key in d:
                    print(f"    {key}: {d[key]:,.0f}")

    print("\n  Pre-2023 CATI (Jul 2022-Jun 2023  -  ORGANISED children only, different methodology):")
    child_cati = con.execute("""
        SELECT demographic_label, value
        FROM ausplay
        WHERE base_population = 'Child population'
          AND methodology_era = 'pre_2023_cati'
          AND file_type = 'national'
          AND metric_type = 'estimated_participants'
          AND table_description = 'Organised participation by activity (children)'
        ORDER BY demographic_label
    """).fetchall()
    for r in child_cati:
        print(f"    {r[0]}: {r[1]:,.0f}")

    print("\n  Historical organised children (pre-2023 CATI trend  -  same methodology):")
    hist = con.execute("""
        SELECT demographic_label, value
        FROM ausplay
        WHERE base_population = 'Child population'
          AND methodology_era = 'pre_2023_cati'
          AND file_type = 'national'
          AND metric_type = 'estimated_participants'
          AND table_description LIKE 'Organised participation by activity - top 10%'
          AND demographic_label NOT LIKE 'AUSTRALIA%'
        ORDER BY demographic_label
    """).fetchall()
    for r in hist:
        print(f"    {r[0]}: {r[1]:,.0f}")

    # ----------------------------------------------------------------
    # 7. GENDER ANALYSIS (post-2023)
    # ----------------------------------------------------------------
    print("\n--- 7. GENDER ANALYSIS (post-2023, within-era only) ---")
    print("  [VERIFIED FACT for participation estimates; PROXY MEASURE for gender gap framing]")
    print("\n  Adult female participation (post-2023 online):")
    print(f"  {'Period':<25} {'Total':>10} {'Male':>10} {'Female':>10} {'F-share':>8} {'M rate':>8} {'F rate':>8}")
    print(f"  {'-'*80}")
    for period in ["Jul 2023-Jun 2024", "Jul 2025-Jun 2026"]:
        total_e = con.execute(f"""
            SELECT value FROM ausplay WHERE table_description = 'Participation by activity (adults)'
            AND methodology_era = 'post_2023_online' AND file_type = 'national'
            AND period_label = '{period}' AND demographic_label = 'Total#' AND metric_type = 'estimated_participants'
        """).fetchone()
        male_e = con.execute(f"""
            SELECT value FROM ausplay WHERE table_description = 'Participation by activity (adults)'
            AND methodology_era = 'post_2023_online' AND file_type = 'national'
            AND period_label = '{period}' AND demographic_label = 'Males' AND metric_type = 'estimated_participants'
        """).fetchone()
        fem_e = con.execute(f"""
            SELECT value FROM ausplay WHERE table_description = 'Participation by activity (adults)'
            AND methodology_era = 'post_2023_online' AND file_type = 'national'
            AND period_label = '{period}' AND demographic_label = 'Females' AND metric_type = 'estimated_participants'
        """).fetchone()
        mr = con.execute(f"""
            SELECT value FROM ausplay WHERE table_description = 'Participation by activity (adults)'
            AND methodology_era = 'post_2023_online' AND file_type = 'national'
            AND period_label = '{period}' AND demographic_label = 'Males' AND metric_type = 'participation_rate'
        """).fetchone()
        fr = con.execute(f"""
            SELECT value FROM ausplay WHERE table_description = 'Participation by activity (adults)'
            AND methodology_era = 'post_2023_online' AND file_type = 'national'
            AND period_label = '{period}' AND demographic_label = 'Females' AND metric_type = 'participation_rate'
        """).fetchone()
        if total_e and male_e and fem_e:
            t, m, f = total_e[0], male_e[0], fem_e[0]
            mrv = mr[0] * 100 if mr else 0
            frv = fr[0] * 100 if fr else 0
            print(f"  {period:<25} {t:>10,.0f} {m:>10,.0f} {f:>10,.0f} {pct(f,t):>7.1f}% {mrv:>7.2f}% {frv:>7.2f}%")

    print("\n  Children female participation (post-2023 online, national):")
    for period in ["Jul 2023-Jun 2024", "Jul 2025-Jun 2026"]:
        tc = con.execute(f"""
            SELECT value FROM ausplay
            WHERE base_population = 'Child population' AND methodology_era = 'post_2023_online'
            AND file_type = 'national' AND period_label = '{period}'
            AND demographic_label = 'Total#' AND metric_type = 'estimated_participants'
            AND table_description LIKE 'Participation by activity (children)%'
        """).fetchone()
        fc = con.execute(f"""
            SELECT value FROM ausplay
            WHERE base_population = 'Child population' AND methodology_era = 'post_2023_online'
            AND file_type = 'national' AND period_label = '{period}'
            AND demographic_label = 'Females' AND metric_type = 'estimated_participants'
            AND table_description LIKE 'Participation by activity (children)%'
        """).fetchone()
        if tc and fc:
            print(f"    {period}: Total {tc[0]:,.0f}, Females {fc[0]:,.0f} ({pct(fc[0],tc[0]):.1f}%)")

    print("\n  IMPORTANT NOTE: AusPlay estimates measure any participation in past 12 months.")
    print("  Registered women+girls (Census 2023-24: 93,091 / 661,161 = 14.1%) and AusPlay")
    print("  female share (~15%) are from DIFFERENT populations and measurement approaches.")
    print("  They CANNOT be subtracted or combined to estimate an 'unregistered female pool'.")

    # ----------------------------------------------------------------
    # 8. STATE PARTICIPATION
    # ----------------------------------------------------------------
    print("\n--- 8. STATE PARTICIPATION (post-2023, Jul 2025-Jun 2026) ---")
    print("  [PROXY MEASURE: state samples are smaller; confidence intervals not published here]")
    state_data = {
        "AUS": {"rate": None, "total_adults": None, "total_children": None},
        "VIC": {"rate": None, "total_adults": None, "total_children": None},
        "NSW": {"rate": None, "total_adults": None, "total_children": None},
    }
    for geo in ["AUS", "VIC", "NSW"]:
        adult_r = con.execute(f"""
            SELECT value FROM ausplay
            WHERE geography = '{geo}' AND period_label = 'Jul 2025-Jun 2026'
              AND metric_type = 'participation_rate' AND base_population = 'Adult population'
              AND demographic_label = 'Total#'
              AND table_description = 'Participation by activity (adults)'
        """).fetchone()
        adult_e = con.execute(f"""
            SELECT value FROM ausplay
            WHERE geography = '{geo}' AND period_label = 'Jul 2025-Jun 2026'
              AND metric_type = 'estimated_participants' AND base_population = 'Adult population'
              AND demographic_label = 'Total#'
              AND table_description = 'Participation by activity (adults)'
        """).fetchone()
        child_e = con.execute(f"""
            SELECT value FROM ausplay
            WHERE geography = '{geo}' AND period_label = 'Jul 2025-Jun 2026'
              AND metric_type = 'estimated_participants' AND base_population = 'Child population'
              AND demographic_label = 'Total#'
        """).fetchone()
        if adult_r:
            state_data[geo]["rate"] = adult_r[0] * 100
        if adult_e:
            state_data[geo]["total_adults"] = adult_e[0]
        if child_e:
            state_data[geo]["total_children"] = child_e[0]

    print(f"\n  {'Geography':<8} {'Adult rate':>12} {'Adult est.':>12} {'Child est.':>12}")
    print(f"  {'-'*50}")
    for geo in ["AUS", "VIC", "NSW"]:
        d = state_data[geo]
        r = f"{d['rate']:.2f}%" if d["rate"] else "n/a"
        ae = f"{d['total_adults']:,.0f}" if d["total_adults"] else "n/a"
        ce = f"{d['total_children']:,.0f}" if d["total_children"] else "n/a"
        print(f"  {geo:<8} {r:>12} {ae:>12} {ce:>12}")

    if state_data["VIC"]["rate"] and state_data["AUS"]["rate"]:
        diff = state_data["VIC"]["rate"] - state_data["AUS"]["rate"]
        print(f"\n  VIC adult rate is {abs(diff):.2f}pp {'above' if diff > 0 else 'below'} national average.")
        print("  CAUTION: State-level samples have larger confidence intervals than national estimates.")
        print("  Treat state comparisons as indicative only. Point estimates may not be significant.")

    # ----------------------------------------------------------------
    # 9. VOLUNTEERS
    # ----------------------------------------------------------------
    print("\n--- 9. VOLUNTEER AND NON-PLAYING ROLES ---")
    print("  [VERIFIED FACT  -  from AusPlay volunteers table, national]")
    vol_data = con.execute("""
        SELECT period_label, methodology_era, demographic_label, value
        FROM ausplay
        WHERE table_description LIKE 'Volunteers in non-playing roles by activity - top 10%'
          AND file_type = 'national'
          AND metric_type = 'estimated_participants'
          AND demographic_label IN ('Total#', 'Total | Total', 'Males', 'Females',
                                     'Males | Total', 'Females | Total')
        ORDER BY methodology_era, period_label, demographic_label
    """).fetchall()
    for r in vol_data:
        print(f"  {r[0]} [{r[1]}] | {r[2]}: {r[3]:,.0f}")

    vol_roles = con.execute("""
        SELECT period_label, demographic_label, value
        FROM ausplay
        WHERE table_description LIKE 'Volunteers in non-playing roles by activity - top roles%'
          AND file_type = 'national'
          AND metric_type = 'estimated_participants'
          AND methodology_era = 'post_2023_online'
          AND demographic_label LIKE '%Participation rate%' OR demographic_label IN ('Coach, instructor, trainer or teacher | Participation rate')
        ORDER BY period_label, demographic_label
    """).fetchall()
    print("\n  Volunteer roles by type (Jul 2025-Jun 2026, post-2023):")
    roles_2526 = con.execute("""
        SELECT demographic_label, value
        FROM ausplay
        WHERE table_description LIKE 'Volunteers in non-playing roles by activity - top roles%'
          AND file_type = 'national'
          AND metric_type = 'estimated_participants'
          AND methodology_era = 'post_2023_online'
          AND period_label = 'Jul 2025-Jun 2026'
        ORDER BY value DESC
    """).fetchall()
    for r in roles_2526:
        print(f"    {r[0]}: {r[1]:,.0f}")

    # ----------------------------------------------------------------
    # 10. SUMMARY
    # ----------------------------------------------------------------
    print("\n--- 10. KEY ANALYSIS SUMMARY ---")
    print("""
  POST-2023 ONLINE PANEL KEY FINDINGS:
  - Adult participants (Jul 2025-Jun 2026): 555,760 (rate 2.43%)
  - Organised adults: 352,152 (63.3% of all adult participants)
  - Female adult share: ~15.0% (Jul 2025) vs ~15.5% (Jul 2023-24)
  - Male:Female adult ratio: ~5.6:1
  - Children participants: 156,821 (Jul 2025-Jun 2026)
  - Female children share: 18.6% (Jul 2025) vs 17.3% (Jul 2023-24)  -  small improvement
  - VIC adult rate (2.57%) above national average (2.43%)
  - Total volunteers: ~186,613 (consistent across two online periods)

  PRE-2023 CATI KEY FACTS (NOT COMPARABLE WITH ABOVE):
  - Adult participants (Jul 2022-Jun 2023): 648,800 (rate 2.96%)
  - Female share: 76,300 / 648,800 = 11.8%
  - Organised children: 183,300

  CANNOT BE CONCLUDED:
  - Cross-era trend (648,800 to 541,743 is a methodology artefact, not a real decline)
  - Individual retention rates
  - Whether unregistered-AusPlay participants are an acquisition opportunity
  - Age distribution as evidence of longitudinal retention pipeline
    """)

    print("Analysis complete.")


if __name__ == "__main__":
    main()
