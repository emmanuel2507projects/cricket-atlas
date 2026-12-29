import { describe, it, expect } from 'vitest'
import {
  calculateGap,
  calculateRequiredRate,
  projectGrowth,
  calculateGrowthRate,
  calculateIndex,
  GAP_FROM_2024_25,
  SIM_BASELINE,
  PARTICIPATION_TARGET,
} from '../src/utils/participationCalculations'

// ── Verified source values ────────────────────────────────────────────────────
const VALUE_2024_25   = 669_642    // secondary source (ANI wire, confirmed multiple outlets)
const VALUE_2025_26   = 670_183    // CA FY26 Annual Report (primary census article unconfirmed)
const WG_2019_20      = 76_400     // broad era, primary
const WG_2021_22      = 71_300     // broad era, primary (NOTE: below 2019-20 — COVID dip)
const WG_2022_23_B    = 78_679     // broad era, annual_report
const WG_2023_24      = 93_091     // broad era, secondary
const BLAST_2019_20   = 59_300     // primary (body text figure)
const BLAST_2021_22   = 56_547     // primary
const BLAST_2025_26   = 90_000     // primary (April 2026 press release, pre-census estimate)
const COVID_2020_21   = 539_424    // primary, COVID-affected
const VALUE_2021_22   = 598_931    // primary

// ── GAP_FROM_2024_25 constant ──────────────────────────────────────────────────
describe('GAP_FROM_2024_25 constant', () => {
  it('is 850,000 minus 669,642', () => {
    expect(GAP_FROM_2024_25).toBe(180_358)
    expect(PARTICIPATION_TARGET - VALUE_2024_25).toBe(180_358)
  })
})

// ── calculateGap ──────────────────────────────────────────────────────────────
describe('calculateGap', () => {
  it('returns 180,358 from 2024-25 confirmed figure', () => {
    expect(calculateGap(VALUE_2024_25)).toBe(180_358)
  })

  it('returns 179,817 from 2025-26 provisional figure', () => {
    expect(calculateGap(VALUE_2025_26)).toBe(179_817)
  })

  it('returns 310,576 from COVID low (2020-21)', () => {
    expect(calculateGap(COVID_2020_21)).toBe(310_576)
  })

  it('returns negative (target achieved) when value exceeds target', () => {
    expect(calculateGap(900_000)).toBe(-50_000)
  })
})

// ── calculateRequiredRate ──────────────────────────────────────────────────────
describe('calculateRequiredRate', () => {
  it('requires ~26.83% from 2025-26 provisional with 1 season remaining', () => {
    const rate = calculateRequiredRate(VALUE_2025_26, PARTICIPATION_TARGET, 1)
    expect(rate).toBeCloseTo(0.2683, 3)
  })

  it('requires ~12.67% CAGR from 2024-25 with 2 seasons remaining', () => {
    const rate = calculateRequiredRate(VALUE_2024_25, PARTICIPATION_TARGET, 2)
    expect(rate).toBeCloseTo(0.1267, 3)
  })

  it('verifies 11% COVID recovery rate is below required (2025-26 baseline)', () => {
    const required = calculateRequiredRate(VALUE_2025_26, PARTICIPATION_TARGET, 1)
    expect(0.11).toBeLessThan(required)
  })

  it('verifies 11% COVID recovery rate is below required (2024-25 baseline, 2 seasons)', () => {
    const required = calculateRequiredRate(VALUE_2024_25, PARTICIPATION_TARGET, 2)
    expect(0.11).toBeLessThan(required)
  })
})

// ── projectGrowth ─────────────────────────────────────────────────────────────
describe('projectGrowth', () => {
  it('projects 2025-26 baseline at +2% for 1 season to 683,587', () => {
    expect(Math.round(projectGrowth(VALUE_2025_26, 0.02, 1))).toBe(683_587)
  })

  it('projects 2024-25 baseline at +2% for 2 seasons to 696,696', () => {
    // 669,642 × 1.02² = 669,642 × 1.0404 = 696,695.54 → rounds to 696,696
    expect(Math.round(projectGrowth(VALUE_2024_25, 0.02, 2))).toBe(696_696)
  })

  it('projects 2025-26 at required rate reaches 850,000', () => {
    const rate = calculateRequiredRate(VALUE_2025_26, PARTICIPATION_TARGET, 1)
    expect(Math.round(projectGrowth(VALUE_2025_26, rate, 1))).toBe(PARTICIPATION_TARGET)
  })

  it('projects 2024-25 at required CAGR reaches 850,000 after 2 seasons', () => {
    const rate = calculateRequiredRate(VALUE_2024_25, PARTICIPATION_TARGET, 2)
    expect(Math.round(projectGrowth(VALUE_2024_25, rate, 2))).toBe(PARTICIPATION_TARGET)
  })

  it('projects zero growth returns baseline unchanged', () => {
    expect(projectGrowth(VALUE_2025_26, 0, 1)).toBe(VALUE_2025_26)
  })
})

// ── calculateGrowthRate ───────────────────────────────────────────────────────
describe('calculateGrowthRate', () => {
  it('women & girls broad: 2019-20 to 2023-24 is ~21.84% (not 32%)', () => {
    const rate = calculateGrowthRate(WG_2019_20, WG_2023_24)
    expect(rate).toBeCloseTo(0.2184, 3)
    expect(rate).not.toBeCloseTo(0.32, 1)  // explicitly not 32%
  })

  it('women & girls: 2022-23 to 2023-24 is ~18.3% (CA annual report basis)', () => {
    const rate = calculateGrowthRate(WG_2022_23_B, WG_2023_24)
    expect(rate).toBeCloseTo(0.1832, 3)
  })

  it('women & girls: 2021-22 was BELOW 2019-20 (COVID dip, not growth)', () => {
    const rate = calculateGrowthRate(WG_2019_20, WG_2021_22)
    expect(rate).toBeLessThan(0)  // negative — a decline
    expect(rate).toBeCloseTo(-0.0666, 3)  // -6.7%
  })

  it('maximum historical growth: COVID recovery 2020-21 to 2021-22 is ~11.0%', () => {
    const rate = calculateGrowthRate(COVID_2020_21, VALUE_2021_22)
    expect(rate).toBeCloseTo(0.1103, 3)
  })

  it('2024-25 YoY growth is ~+1.3%', () => {
    const VALUE_2023_24 = 661_161
    const rate = calculateGrowthRate(VALUE_2023_24, VALUE_2024_25)
    expect(rate).toBeCloseTo(0.0128, 3)
  })

  it('Cricket Blast growth 2019-20 to 2025-26 estimate is ~52%', () => {
    const rate = calculateGrowthRate(BLAST_2019_20, BLAST_2025_26)
    expect(rate).toBeCloseTo(0.5177, 3)
  })
})

// ── calculateIndex ────────────────────────────────────────────────────────────
describe('calculateIndex', () => {
  it('base season returns 100', () => {
    expect(calculateIndex(BLAST_2019_20, BLAST_2019_20)).toBe(100)
  })

  it('2025-26 Blast indexed to 2019-20 is ~151.8', () => {
    expect(calculateIndex(BLAST_2025_26, BLAST_2019_20)).toBeCloseTo(151.77, 1)
  })

  it('2021-22 Blast is below 2019-20 (indexed < 100)', () => {
    expect(calculateIndex(BLAST_2021_22, BLAST_2019_20)).toBeLessThan(100)
  })
})

// ── Consistency: not hardcoding vs computing ───────────────────────────────────
describe('SIM_BASELINE constant consistency', () => {
  it('SIM_BASELINE matches 2025-26 provisional value', () => {
    expect(SIM_BASELINE).toBe(VALUE_2025_26)
  })

  it('gap from SIM_BASELINE to target is 179,817', () => {
    expect(calculateGap(SIM_BASELINE)).toBe(179_817)
  })
})
