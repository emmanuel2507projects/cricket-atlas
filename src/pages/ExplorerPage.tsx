import React, { useState, useEffect, useMemo, useCallback } from 'react'
import ReactECharts from 'echarts-for-react'

// ── Image paths ───────────────────────────────────────────────────────────────
const BASE = import.meta.env.BASE_URL
const img  = (f: string) => encodeURI(`${BASE}images/${f}`)

// ── Palette ───────────────────────────────────────────────────────────────────
const P = {
  bg:          '#111714',
  white:       '#FFFFFF',
  subtle:      '#EEF2EE',
  green:       '#174D36',   // deep field green (panel button, panel bg)
  navGreen:    '#203C2C',   // nav active underline
  chartStd:    '#169B70',   // standard data mark
  chartSel:    '#005B42',   // selected data mark
  chartHov:    '#34B984',   // hover highlight
  chartCmp:    '#B88A37',   // comparison accent (muted gold)
  sage:        '#86AD91',
  gold:        '#EACF92',
  heroLabel:   '#F1D291',   // hero eyebrow label
  ink:         '#171A18',
  textSec:     '#59605B',
  textLight:   '#D5E2D7',
  textMid:     '#8C9690',
  grid:        '#E2E7E2',
  divDark:     '#2E3830',
} as const

const SS = "'Inter', system-ui, sans-serif"
const SR = "'Newsreader', Georgia, serif"

// Tabular-numeral formatting for analytical numbers
const fmt    = (n: number) => Math.round(n).toLocaleString('en-AU')
const pctFmt = (n: number, d = 1) => `${(n * 100).toFixed(d)}%`

// ── Verified data ─────────────────────────────────────────────────────────────
const ADULTS_BY_AGE = [
  { age: '15-17', count: 86765  },
  { age: '18-24', count: 115469 },
  { age: '25-34', count: 136776 },
  { age: '35-44', count: 100119 },
  { age: '45-54', count: 69949  },
  { age: '55-64', count: 32595  },
  { age: '65+',   count: 14088  },
] as const

const ADULTS = { total: 555760, males: 470381, females: 83536, residual: 1843 } as const

const CHILDREN_BY_AGE = [
  { age: '0-4',   count: 9658  },
  { age: '5-8',   count: 40073 },
  { age: '9-11',  count: 53644 },
  { age: '12-14', count: 53447 },
] as const

const CHILDREN = { total: 156821, males: 127679, females: 29142 } as const

const ADULT_HISTORY = [
  { period: '2023-24', count: 541743 },
  { period: '2024-25', count: 545354 },
  { period: '2025-26', count: 555760 },
] as const

// Pre-2023 CATI and post-2023 online panel: never connected as a trend.
const CHILDREN_HISTORY = [
  { period: '2022-23', count: 183300, era: 'pre'  as const },
  { period: '2023-24', count: 156089, era: 'post' as const },
  { period: '2024-25', count: 162616, era: 'post' as const },
  { period: '2025-26', count: 156821, era: 'post' as const },
] as const

const BAND_NOTES: Record<string, string> = {
  '15-17':  '3-year band. Direct count comparisons to 10-year bands require per-year normalisation.',
  '18-24':  '7-year band.',
  '25-34':  '10-year band.',
  '35-44':  '10-year band.',
  '45-54':  '10-year band.',
  '55-64':  '10-year band.',
  '65+':    'Open-ended band spanning 20+ years. Per-year participation rate is considerably lower.',
  '0-4':    '5-year band. The AusPlay table does not explicitly designate this category as a preschool programme.',
  '5-8':    '4-year band.',
  '9-11':   '3-year band. Narrower than the 5-8 band; direct count comparisons require normalisation.',
  '12-14':  '3-year band. Narrower than the 5-8 band.',
}

function ordinal(n: number) {
  return n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`
}

function ageLabel(age: string) {
  return age === '65+' ? 'Ages 65 and over' : `Ages ${age}`
}

function participantType(pop: 'adults' | 'children') {
  return pop === 'adults' ? 'adult' : "children's"
}

// Y-axis meta with 12% headroom so the highest dot is never clipped
function computeYMeta(data: readonly { count: number }[], mode: 'count' | 'share', total: number) {
  const maxCount = Math.max(...data.map(d => d.count))
  if (mode === 'count') {
    const step     = maxCount > 80000 ? 50000 : 20000
    const yMaxTick = Math.ceil(maxCount / step) * step
    const yMax     = yMaxTick * 1.12  // headroom above highest bar
    const ticks: number[] = []
    for (let v = 0; v <= yMaxTick; v += step) ticks.push(v)
    return { yMax, ticks, fmtTick: (v: number) => v === 0 ? '0' : `${(v / 1000).toFixed(0)}k` }
  } else {
    const maxPct   = maxCount / total * 100
    const step     = maxPct <= 25 ? 5 : 10
    const pctTick  = Math.ceil(maxPct / step) * step
    const pctMax   = pctTick * 1.12
    const ticks: number[] = []
    for (let v = 0; v <= pctTick; v += step) ticks.push(v / 100)
    return { yMax: pctMax / 100, ticks, fmtTick: (v: number) => `${(v * 100).toFixed(0)}%` }
  }
}

// ── Types ─────────────────────────────────────────────────────────────────────
type Mode       = 'age' | 'gender' | 'history' | 'lens'
type Population = 'adults' | 'children'
type Measure    = 'count' | 'share'

// ── Component ─────────────────────────────────────────────────────────────────
export default function ExplorerPage() {
  const [windowWidth,   setWindowWidth]   = useState(typeof window !== 'undefined' ? window.innerWidth : 1200)
  const [mode,          setMode]          = useState<Mode>('age')
  const [population,    setPopulation]    = useState<Population>('adults')
  const [selectedAge,   setSelectedAge]   = useState('25-34')
  const [measure,       setMeasure]       = useState<Measure>('count')
  const [compareActive, setCompareActive] = useState(false)
  const [compareAge,    setCompareAge]    = useState<string | null>(null)
  const [hoverAge,      setHoverAge]      = useState<string | null>(null)
  const [openLens,      setOpenLens]      = useState<string | null>('methodology')
  const [mounted,       setMounted]       = useState(false)
  const [genderFocus,   setGenderFocus]   = useState<'male' | 'female' | null>(null)

  const reducedMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Entrance animation reset on population or mode change
  useEffect(() => {
    setMounted(false)
    const t = setTimeout(() => setMounted(true), 120)
    return () => clearTimeout(t)
  }, [population, mode])

  useEffect(() => {
    setSelectedAge(population === 'adults' ? '25-34' : '9-11')
    setCompareAge(null)
    setCompareActive(false)
  }, [population])

  const isMobile = windowWidth < 768
  const isTablet = windowWidth >= 768 && windowWidth < 1024

  const ageData = population === 'adults' ? ADULTS_BY_AGE : CHILDREN_BY_AGE
  const demo    = population === 'adults' ? ADULTS : CHILDREN

  const yMeta = useMemo(() => computeYMeta(ageData, measure, demo.total), [ageData, measure, demo.total])

  const sortedByCount = useMemo(() => [...ageData].sort((a, b) => b.count - a.count), [ageData])
  const selectedRow   = ageData.find(d => d.age === selectedAge) ?? ageData[0]
  const rank          = sortedByCount.findIndex(d => d.age === selectedAge) + 1
  const compareRow    = compareAge ? ageData.find(d => d.age === compareAge) : null

  const handleDotClick = useCallback((age: string) => {
    if (compareActive) { if (age !== selectedAge) setCompareAge(age) }
    else setSelectedAge(age)
  }, [compareActive, selectedAge])

  const toggleCompare = useCallback(() => {
    setCompareActive(p => !p)
    setCompareAge(null)
  }, [])

  // ── Shared panel background ───────────────────────────────────────────────
  // "Cricket Boundary in Golden Light" — AI-generated illustrative asset
  const PANEL_BG = `linear-gradient(rgba(17,23,20,0.47) 0%, rgba(17,23,20,0.52) 100%), url("${img('Cricket Boundary in Golden Light.webp')}")`
  const PANEL_BG_POS = 'center 70%'

  // ── Age lollipop chart ────────────────────────────────────────────────────
  const DOT_D    = 18
  const Y_AXIS_W = 50
  const X_AXIS_H = 36

  const renderAgeChart = () => (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `${Y_AXIS_W}px 1fr`, minHeight: 0 }}>

        {/* Y-axis */}
        <div style={{ position: 'relative' }}>
          {yMeta.ticks.map((v, i) => (
            <span key={i} style={{
              position: 'absolute',
              bottom: `${(v / yMeta.yMax) * 100}%`,
              right: 8,
              transform: 'translateY(50%)',
              fontSize: 10,
              fontFamily: SS,
              color: P.textMid,
              whiteSpace: 'nowrap',
              lineHeight: 1,
              userSelect: 'none',
            }}>
              {yMeta.fmtTick(v)}
            </span>
          ))}
        </div>

        {/* Plot area */}
        <div style={{ position: 'relative' }}>
          {/* Gridlines */}
          {yMeta.ticks.map((v, i) => (
            <div key={i} style={{
              position: 'absolute',
              bottom: `${(v / yMeta.yMax) * 100}%`,
              left: 0, right: 0, height: 1,
              background: i === 0 ? P.grid : 'rgba(0,0,0,0.08)',
              pointerEvents: 'none',
            }} />
          ))}

          {/* Lollipops */}
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, display: 'flex', alignItems: 'flex-end' }}>
            {ageData.map((d) => {
              const val    = measure === 'count' ? d.count : d.count / demo.total
              const barH   = Math.max(0.8, (val / yMeta.yMax) * 100)
              const isSel  = d.age === selectedAge
              const isCmp  = d.age === compareAge
              const isHov  = d.age === hoverAge
              const stemClr = isSel ? P.chartSel : isCmp ? P.chartCmp : P.chartStd
              const dotFill = isSel ? P.chartSel : isCmp ? P.chartCmp : isHov ? P.chartHov : P.chartStd
              const showLabel = mounted && (isSel || isHov || isCmp)

              return (
                <div key={d.age} style={{ flex: 1, position: 'relative', height: '100%' }}>
                  {/* Floating value label */}
                  {showLabel && (
                    <div aria-hidden="true" style={{
                      position: 'absolute',
                      bottom: `${barH}%`,
                      left: '50%',
                      transform: `translateX(-50%) translateY(calc(-100% - ${DOT_D / 2 + 5}px))`,
                      background: isSel ? P.chartSel : isCmp ? P.chartCmp : P.bg,
                      color: '#fff',
                      fontSize: 10,
                      fontFamily: SS,
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                      padding: '3px 8px',
                      borderRadius: 2,
                      whiteSpace: 'nowrap',
                      pointerEvents: 'none',
                      zIndex: 20,
                      boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                      letterSpacing: '0.01em',
                    }}>
                      {measure === 'count' ? fmt(d.count) : pctFmt(d.count / demo.total)}
                      <span style={{ position: 'absolute', bottom: -4, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '4px solid transparent', borderRight: '4px solid transparent', borderTop: `4px solid ${isSel ? P.chartSel : isCmp ? P.chartCmp : P.bg}` }} />
                    </div>
                  )}

                  {/* Stem + dot */}
                  <div aria-hidden="true" style={{
                    position: 'absolute',
                    bottom: 0, left: '50%',
                    transform: 'translateX(-50%)',
                    width: isSel || isCmp ? 2.5 : 2,
                    height: mounted ? `${barH}%` : '0%',
                    background: mounted ? stemClr : 'transparent',
                    transition: mounted && !reducedMotion
                      ? 'height 0.6s cubic-bezier(0.34,1.1,0.64,1), background 0.25s'
                      : 'none',
                    willChange: 'height',
                  }}>
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`Age group ${d.age}: ${fmt(d.count)} participants (${pctFmt(d.count / demo.total)}). ${isSel ? 'Currently selected.' : 'Press Enter to select.'}`}
                      aria-pressed={isSel}
                      onClick={() => handleDotClick(d.age)}
                      onMouseEnter={() => setHoverAge(d.age)}
                      onMouseLeave={() => setHoverAge(null)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleDotClick(d.age) } }}
                      style={{
                        position: 'absolute',
                        top: -(DOT_D / 2),
                        left: '50%',
                        transform: `translateX(-50%) scale(${isHov && !isSel ? 1.4 : 1})`,
                        width: DOT_D,
                        height: DOT_D,
                        borderRadius: '50%',
                        background: dotFill,
                        cursor: 'pointer',
                        outline: 'none',
                        transition: 'transform 0.2s cubic-bezier(0.34,1.4,0.64,1), background 0.2s, box-shadow 0.3s',
                        boxShadow: isSel
                          ? `0 0 0 4px rgba(0,91,66,0.22), 0 2px 8px rgba(0,91,66,0.3)`
                          : isCmp
                            ? `0 0 0 4px rgba(184,138,55,0.28), 0 2px 8px rgba(184,138,55,0.2)`
                            : isHov
                              ? `0 0 0 3px rgba(52,185,132,0.3)`
                              : 'none',
                        zIndex: isSel || isCmp ? 3 : isHov ? 2 : 1,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* X-axis */}
      <div style={{ display: 'grid', gridTemplateColumns: `${Y_AXIS_W}px 1fr`, height: X_AXIS_H, flexShrink: 0 }}>
        <div />
        <div style={{ display: 'flex' }}>
          {ageData.map(d => (
            <button key={d.age} onClick={() => handleDotClick(d.age)} style={{
              flex: 1, textAlign: 'center', paddingTop: 8,
              fontSize: d.age.length > 4 ? 9 : 10,
              fontFamily: SS,
              fontWeight: d.age === selectedAge ? 700 : 400,
              color: d.age === selectedAge ? P.chartSel : d.age === compareAge ? P.chartCmp : P.textSec,
              background: 'none', border: 'none', cursor: 'pointer',
              userSelect: 'none', transition: 'color 0.2s',
            }}>
              {d.age}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  // ── Gender donut (SVG for per-segment interactivity) ─────────────────────
  const renderGenderChart = () => {
    const dm      = population === 'adults' ? ADULTS : CHILDREN
    const malePct = dm.males / dm.total
    const femPct  = dm.females / dm.total
    const resid   = population === 'adults' ? ADULTS.residual : 0
    const maleDeg = malePct * 360
    const femDeg  = femPct  * 360

    // SVG donut arc path — clockwise from 12 o'clock
    const arcPath = (startDeg: number, endDeg: number, r = 80, ri = 52) => {
      const toRad = (d: number) => (d - 90) * Math.PI / 180
      const cx = 100, cy = 100
      const sx  = cx + r  * Math.cos(toRad(startDeg))
      const sy  = cy + r  * Math.sin(toRad(startDeg))
      const ex  = cx + r  * Math.cos(toRad(endDeg))
      const ey  = cy + r  * Math.sin(toRad(endDeg))
      const isx = cx + ri * Math.cos(toRad(endDeg))
      const isy = cy + ri * Math.sin(toRad(endDeg))
      const iex = cx + ri * Math.cos(toRad(startDeg))
      const iey = cy + ri * Math.sin(toRad(startDeg))
      const large = (endDeg - startDeg) > 180 ? 1 : 0
      return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} L ${isx.toFixed(2)} ${isy.toFixed(2)} A ${ri} ${ri} 0 ${large} 0 ${iex.toFixed(2)} ${iey.toFixed(2)} Z`
    }

    const focused = genderFocus
    const centreVal    = focused === 'female' ? pctFmt(femPct, 1) : pctFmt(malePct, 1)
    const centreLabel  = focused === 'female' ? 'female' : 'male'
    const centreColour = focused === 'female' ? P.chartStd : P.chartSel

    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: isMobile ? 24 : 48, padding: 24 }}>

        {/* SVG donut */}
        <div style={{ position: 'relative', flexShrink: 0, width: 200, height: 200 }}>
          <svg width={200} height={200} viewBox="0 0 200 200" role="img" aria-label="Gender breakdown donut chart" style={{ display: 'block' }}>
            <circle cx={100} cy={100} r={66} fill="none" stroke="rgba(226,231,226,0.5)" strokeWidth={28} />
            <path
              d={arcPath(0, Math.max(maleDeg - 1.8, 0.5))}
              fill={P.chartSel}
              opacity={focused === 'female' ? 0.3 : 1}
              tabIndex={0}
              role="button"
              aria-label={`Male: ${fmt(dm.males)} (${pctFmt(malePct, 1)})`}
              style={{ cursor: 'pointer', transition: 'opacity 0.22s, filter 0.22s', filter: focused === 'male' ? 'brightness(1.18)' : 'none', outline: 'none' }}
              onMouseEnter={() => setGenderFocus('male')}
              onMouseLeave={() => setGenderFocus(null)}
              onClick={() => setGenderFocus(focused === 'male' ? null : 'male')}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setGenderFocus(focused === 'male' ? null : 'male') } }}
            />
            <path
              d={arcPath(maleDeg + 1.8, maleDeg + Math.max(femDeg - 1.8, 0.5))}
              fill={P.chartStd}
              opacity={focused === 'male' ? 0.3 : 1}
              tabIndex={0}
              role="button"
              aria-label={`Female: ${fmt(dm.females)} (${pctFmt(femPct, 1)})`}
              style={{ cursor: 'pointer', transition: 'opacity 0.22s, filter 0.22s', filter: focused === 'female' ? 'brightness(1.18)' : 'none', outline: 'none' }}
              onMouseEnter={() => setGenderFocus('female')}
              onMouseLeave={() => setGenderFocus(null)}
              onClick={() => setGenderFocus(focused === 'female' ? null : 'female')}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setGenderFocus(focused === 'female' ? null : 'female') } }}
            />
          </svg>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <span style={{ fontSize: 22, fontFamily: SS, fontWeight: 700, color: centreColour, lineHeight: 1, fontVariantNumeric: 'tabular-nums', transition: 'color 0.2s' }}>{centreVal}</span>
            <span style={{ fontSize: 9, fontFamily: SS, color: P.textSec, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 3 }}>{centreLabel}</span>
          </div>
        </div>

        {/* Interactive legend rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {([
            { key: 'male'   as const, label: 'Male',   count: dm.males,   pct: malePct, clr: P.chartSel, hBg: 'rgba(0,91,66,0.07)',    hBd: 'rgba(0,91,66,0.22)'    },
            { key: 'female' as const, label: 'Female', count: dm.females, pct: femPct,  clr: P.chartStd, hBg: 'rgba(22,155,112,0.07)', hBd: 'rgba(22,155,112,0.22)' },
          ]).map(row => {
            const isFoc = focused === row.key
            return (
              <div
                key={row.key}
                onMouseEnter={() => setGenderFocus(row.key)}
                onMouseLeave={() => setGenderFocus(null)}
                onClick={() => setGenderFocus(focused === row.key ? null : row.key)}
                style={{
                  padding: '10px 14px', borderRadius: 3, cursor: 'pointer',
                  background: isFoc ? row.hBg : 'transparent',
                  border: `1px solid ${isFoc ? row.hBd : 'transparent'}`,
                  transition: 'background 0.2s, border-color 0.2s',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                  <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: row.clr, flexShrink: 0 }} />
                  <span style={{ fontSize: 10, fontFamily: SS, color: P.textSec, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{row.label}</span>
                </div>
                <p style={{ fontSize: 28, fontFamily: SS, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: row.clr, margin: 0, lineHeight: 1 }}>{fmt(row.count)}</p>
                <p style={{ fontSize: 11, fontFamily: SS, color: P.textMid, margin: '3px 0 0' }}>{pctFmt(row.pct, 1)} of total</p>
              </div>
            )
          })}
          {resid > 0 && (
            <p style={{ fontSize: 11, fontFamily: SS, color: P.textMid, fontStyle: 'italic', margin: '4px 14px 0', lineHeight: 1.5 }}>
              * {fmt(resid)} ({pctFmt(resid / dm.total, 2)}) unaccounted in source breakdown. Not assigned to a category.
            </p>
          )}
        </div>
      </div>
    )
  }

  // ── Survey history ─────────────────────────────────────────────────────────
  const renderHistoryChart = () => {
    if (population === 'adults') {
      const option = {
        textStyle: { fontFamily: SS, color: P.textSec },
        grid: { left: 16, right: 16, top: 24, bottom: 32, containLabel: true },
        xAxis: { type: 'category' as const, data: ADULT_HISTORY.map(d => d.period), axisLine: { lineStyle: { color: P.grid } }, axisTick: { show: false }, axisLabel: { fontSize: 11, color: P.textSec } },
        yAxis: { type: 'value' as const, min: 520000, axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: P.grid, type: 'dashed' as const } }, axisLabel: { fontSize: 10, color: P.textMid, formatter: (v: number) => `${(v / 1000).toFixed(0)}k` } },
        series: [{
          type: 'bar' as const,
          data: ADULT_HISTORY.map(d => ({
            value: d.count,
            itemStyle: { color: { type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: P.chartStd }, { offset: 1, color: P.chartSel }] }, borderRadius: [3, 3, 0, 0] as [number, number, number, number] },
          })),
          barWidth: '36%',
          label: { show: true, position: 'top' as const, fontSize: 10, fontFamily: SS, color: P.textSec, formatter: (p: { value: number }) => `${(p.value / 1000).toFixed(1)}k` },
        }],
      }
      return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <p style={{ fontSize: 11, fontFamily: SS, color: P.textMid, letterSpacing: '0.07em', textTransform: 'uppercase', margin: '12px 24px 4px', flexShrink: 0 }}>Post-2023 era only (3 seasons)</p>
          <ReactECharts option={option} style={{ flex: 1, minHeight: 200 }} />
        </div>
      )
    }
    const option = {
      textStyle: { fontFamily: SS, color: P.textSec },
      grid: { left: 16, right: 16, top: 24, bottom: 32, containLabel: true },
      xAxis: { type: 'category' as const, data: CHILDREN_HISTORY.map(d => d.period), axisLine: { lineStyle: { color: P.grid } }, axisTick: { show: false }, axisLabel: { fontSize: 11, color: P.textSec } },
      yAxis: { type: 'value' as const, min: 140000, axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: P.grid, type: 'dashed' as const } }, axisLabel: { fontSize: 10, color: P.textMid, formatter: (v: number) => `${(v / 1000).toFixed(0)}k` } },
      series: [{
        type: 'bar' as const,
        data: CHILDREN_HISTORY.map(d => ({
          value: d.count,
          itemStyle: {
            color: d.era === 'pre'
              ? { type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#E8C97A' }, { offset: 1, color: '#C4A020' }] }
              : { type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: P.chartStd }, { offset: 1, color: P.chartSel }] },
            borderRadius: [3, 3, 0, 0] as [number, number, number, number],
          },
        })),
        barWidth: '36%',
        label: { show: true, position: 'top' as const, fontSize: 10, fontFamily: SS, color: P.textSec, formatter: (p: { value: number }) => `${(p.value / 1000).toFixed(1)}k` },
      }],
    }
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div style={{ display: 'flex', gap: 20, margin: '12px 24px 0', flexShrink: 0 }}>
          <span style={{ fontSize: 11, fontFamily: SS, color: P.textSec, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: P.gold }} />CATI survey (pre-2023)
          </span>
          <span style={{ fontSize: 11, fontFamily: SS, color: P.textSec, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: P.chartStd }} />Online panel (post-2023)
          </span>
        </div>
        <ReactECharts option={option} style={{ flex: 1, minHeight: 200 }} />
        <p style={{ fontSize: 11, fontFamily: SS, color: P.textMid, fontStyle: 'italic', margin: '0 24px 12px', flexShrink: 0 }}>Bars are intentionally unconnected across the methodology break.</p>
      </div>
    )
  }

  // ── Data lens ──────────────────────────────────────────────────────────────
  const LENS_ITEMS = [
    { id: 'methodology', title: 'Survey methodology', body: 'AusPlay is a continuous survey run by Sport Australia. In July 2023, the survey method changed from telephone interviewing (CATI) to an online panel. This change affects response patterns and population coverage. Pre- and post-2023 estimates are not directly comparable and cannot form a continuous time series.' },
    { id: 'coverage',    title: 'Population coverage', body: 'The adult dataset covers people 15 years and over (not 18+). The 15-17 age group contributes 86,765 estimated participants to the adult total. The children dataset covers participation organised outside school hours, ages 0-14. The 0-4 age group is a standard AusPlay age-band category and is not explicitly labelled as a preschool programme by the source.' },
    { id: 'residual',    title: 'Adult gender residual', body: 'Adult gender categories: Male (470,381) + Female (83,536) = 553,917. The stated total is 555,760. The difference of 1,843 (0.33%) carries no explicit label in the source data extract. It is not assigned to a demographic group in this visualisation. Children gender counts reconcile exactly: 127,679 + 29,142 = 156,821.' },
    { id: 'uncertainty', title: 'Sampling uncertainty', body: 'AusPlay estimates carry sampling uncertainty. The specific confidence interval for cricket participation at the national level is not publicly disclosed. Relative comparisons between seasons within the same survey era are more meaningful than interpreting absolute figures precisely. Single-season estimates should not be treated as exact counts.' },
    { id: 'geo',         title: 'Victorian atlas geography', body: 'The Victorian Opportunity Atlas operates at SA2 (Statistical Area Level 2) granularity, covering 516 Victorian SA2s. Opportunity scores are composite indices using youth population density, facility proximity and IRSD socioeconomic indicators. These are proxy measures derived from administrative data, not direct participation observations.' },
  ] as const

  const renderDataLens = () => (
    <div style={{ flex: 1, overflowY: 'auto', padding: '8px 24px 24px' }}>
      {LENS_ITEMS.map(item => (
        <div key={item.id} style={{ borderBottom: `1px solid ${P.grid}` }}>
          <button onClick={() => setOpenLens(openLens === item.id ? null : item.id)} style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: '12px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontFamily: SS, fontWeight: 500, color: P.ink }}>{item.title}</span>
            <span style={{ fontSize: 10, color: P.textMid, transform: openLens === item.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}>&#9660;</span>
          </button>
          {openLens === item.id && (
            <p style={{ fontSize: 13, fontFamily: SS, color: P.textSec, lineHeight: 1.65, margin: '0 0 12px', paddingRight: 16 }}>{item.body}</p>
          )}
        </div>
      ))}
    </div>
  )

  // ── Selected-cohort panel (complete editorial redesign) ───────────────────
  // Rule elements
  const Rule = () => <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '16px 0' }} />

  const renderPanel = () => {
    const panelPad = { padding: isMobile ? '24px 20px' : '28px 26px' }

    // ─ Data lens: minimal sidebar ─
    if (mode === 'lens') return (
      <div style={panelPad}>
        <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: P.sage, fontFamily: SS, margin: '0 0 12px' }}>Data lens</p>
        <h3 style={{ fontSize: 20, fontFamily: SR, fontWeight: 400, color: P.white, margin: '0 0 12px', lineHeight: 1.2 }}>Methodology and data quality notes.</h3>
        <p style={{ fontSize: 12, fontFamily: SS, color: P.textLight, lineHeight: 1.55, margin: 0 }}>Expand each section to understand how data was collected, what it covers and known limitations to interpretation.</p>
      </div>
    )

    // ─ Survey history ─
    if (mode === 'history') {
      const isChildren = population === 'children'
      return (
        <div style={panelPad}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: P.sage, fontFamily: SS, margin: '0 0 12px' }}>Survey history</p>
          <h3 style={{ fontSize: 20, fontFamily: SR, fontWeight: 400, color: P.white, margin: '0 0 4px', lineHeight: 1.2 }}>{isChildren ? '4 seasons recorded' : '3 seasons recorded'}</h3>
          <p style={{ fontSize: 12, fontFamily: SS, color: P.textLight, margin: '0 0 20px' }}>{isChildren ? '1 pre-2023 (CATI), 3 post-2023 (online)' : 'Post-2023 era only (online panel)'}</p>
          <Rule />
          <p style={{ fontSize: 12, fontFamily: SS, color: P.textLight, lineHeight: 1.6, margin: '0 0 12px' }}>
            {isChildren
              ? 'The 2022-23 estimate (183,300) used CATI methodology. The three post-2023 estimates range from 156,089 to 162,616. Cross-era comparison is not supported.'
              : 'Adult data is available for three post-2023 seasons: 541,743 (2023-24) through 555,760 (2025-26).'}
          </p>
          {isChildren && <p style={{ fontSize: 11, fontFamily: SS, color: P.sage, lineHeight: 1.5, margin: 0, fontStyle: 'italic' }}>Post-2023 variance: approximately 2%. No reliable trend can be inferred from three data points.</p>}
        </div>
      )
    }

    // ─ Gender ─
    if (mode === 'gender') {
      const dm = population === 'adults' ? ADULTS : CHILDREN
      return (
        <div style={panelPad}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: P.sage, fontFamily: SS, margin: '0 0 12px' }}>Gender profile</p>
          <h3 style={{ fontSize: 20, fontFamily: SR, fontWeight: 400, color: P.white, margin: '0 0 4px', lineHeight: 1.2 }}>{population === 'adults' ? 'Adults 15 years and over' : 'Children 0-14 years'}</h3>
          <Rule />
          <p style={{ fontSize: 'clamp(48px,5vw,64px)', fontFamily: SS, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: P.gold, lineHeight: 0.9, margin: '0 0 6px' }}>
            {pctFmt(dm.males / dm.total, 1)}
          </p>
          <p style={{ fontSize: 12, fontFamily: SS, color: P.textLight, margin: '0 0 20px', lineHeight: 1.4 }}>
            share of estimated {participantType(population)} cricket participants are male
          </p>
          <Rule />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <p style={{ fontSize: 11, fontFamily: SS, color: P.sage, margin: '0 0 3px', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Male</p>
              <p style={{ fontSize: 20, fontFamily: SS, fontWeight: 600, color: P.white, fontVariantNumeric: 'tabular-nums', margin: 0, lineHeight: 1 }}>{fmt(dm.males)}</p>
            </div>
            <div>
              <p style={{ fontSize: 11, fontFamily: SS, color: P.sage, margin: '0 0 3px', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Female</p>
              <p style={{ fontSize: 20, fontFamily: SS, fontWeight: 600, color: P.white, fontVariantNumeric: 'tabular-nums', margin: 0, lineHeight: 1 }}>{fmt(dm.females)}</p>
            </div>
          </div>
          {population === 'adults' && (
            <>
              <Rule />
              <p style={{ fontSize: 11, fontFamily: SS, color: P.sage, lineHeight: 1.5, margin: 0, fontStyle: 'italic' }}>1,843 unaccounted in source data. Not assigned to a category.</p>
            </>
          )}
        </div>
      )
    }

    // ─ Age mode: compare awaiting selection ─
    if (compareActive && !compareRow) return (
      <div style={panelPad}>
        <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: P.gold, fontFamily: SS, margin: '0 0 12px' }}>Compare mode</p>
        <h3 style={{ fontSize: 18, fontFamily: SR, fontWeight: 400, color: P.white, margin: '0 0 16px', lineHeight: 1.2 }}>
          Select a second age group to compare with {ageLabel(selectedAge)}.
        </h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {ageData.filter(d => d.age !== selectedAge).map(d => (
            <button key={d.age} onClick={() => setCompareAge(d.age)} style={{ background: 'rgba(255,255,255,0.08)', border: `1px solid rgba(255,255,255,0.15)`, borderRadius: 2, color: P.white, fontSize: 12, fontFamily: SS, padding: '5px 12px', cursor: 'pointer', transition: 'background 0.15s' }}>
              {d.age}
            </button>
          ))}
        </div>
        <button onClick={toggleCompare} style={{ background: 'none', border: `1px solid rgba(255,255,255,0.15)`, borderRadius: 2, color: P.textLight, fontSize: 11, fontFamily: SS, padding: '5px 12px', cursor: 'pointer' }}>Cancel</button>
      </div>
    )

    // ─ Age mode: comparison active ─
    if (compareActive && compareRow) {
      const diff    = selectedRow.count - compareRow.count
      const absDiff = Math.abs(diff)
      const pctDiff = absDiff / Math.min(selectedRow.count, compareRow.count) * 100
      const larger  = diff >= 0 ? selectedAge : compareAge!
      const smaller = diff >= 0 ? compareAge! : selectedAge
      const selBarW  = (selectedRow.count / Math.max(selectedRow.count, compareRow.count)) * 100
      const cmpBarW  = (compareRow.count / Math.max(selectedRow.count, compareRow.count)) * 100

      return (
        <div style={panelPad}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: P.sage, fontFamily: SS, margin: '0 0 12px' }}>Comparison</p>

          {/* Dumbbell comparison */}
          <div style={{ marginBottom: 20 }}>
            {[
              { age: selectedAge, row: selectedRow, barW: selBarW, clr: P.chartStd, labelClr: P.white },
              { age: compareAge!, row: compareRow, barW: cmpBarW, clr: P.gold, labelClr: P.gold },
            ].map(({ age, row, barW, clr, labelClr }) => (
              <div key={age} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 11, fontFamily: SS, color: labelClr, fontWeight: 500 }}>{ageLabel(age)}</span>
                  <span style={{ fontSize: 11, fontFamily: SS, fontVariantNumeric: 'tabular-nums', color: labelClr }}>{fmt(row.count)}</span>
                </div>
                <div style={{ height: 5, background: 'rgba(255,255,255,0.1)', borderRadius: 3, position: 'relative' }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${barW}%`, background: clr, borderRadius: 3, transition: 'width 0.4s' }} />
                </div>
              </div>
            ))}
          </div>

          <Rule />
          <p style={{ fontSize: 13, fontFamily: SS, fontWeight: 500, color: P.white, margin: '0 0 6px' }}>
            {ageLabel(larger)} has {fmt(absDiff)} more participants than {ageLabel(smaller)}.
          </p>
          <p style={{ fontSize: 11, fontFamily: SS, color: P.textLight, lineHeight: 1.5, margin: '0 0 6px' }}>
            {pctDiff.toFixed(1)}% difference in estimated participant counts.
          </p>
          <p style={{ fontSize: 11, fontFamily: SS, color: P.sage, lineHeight: 1.5, margin: '0 0 20px', fontStyle: 'italic' }}>
            Unequal band widths and survey uncertainty limit direct comparison. These are estimates, not exact counts.
          </p>
          <button onClick={toggleCompare} style={{ background: 'none', border: `1px solid rgba(255,255,255,0.15)`, borderRadius: 2, color: P.textLight, fontSize: 11, fontFamily: SS, padding: '5px 12px', cursor: 'pointer' }}>Clear comparison</button>
        </div>
      )
    }

    // ─ Age mode: standard selected cohort ─
    const count = selectedRow.count
    const share = count / demo.total
    const popType = participantType(population)
    const bandNote = BAND_NOTES[selectedAge] || ''

    // Primary statistic depends on measure mode
    const primaryStat = measure === 'count' ? fmt(count) : pctFmt(share)
    const primaryFontSize = measure === 'count' ? 'clamp(50px,5.5vw,80px)' : 'clamp(58px,6.5vw,88px)'
    const primaryDesc = measure === 'count'
      ? `estimated ${popType} cricket participants`
      : `share of estimated ${popType} cricket participants`
    const secondaryStat = measure === 'count'
      ? `${pctFmt(share)} participant share`
      : `${fmt(count)} estimated participants`

    return (
      <div style={{ ...panelPad, display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' }}>

        {/* Label + age-group headline */}
        <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: P.sage, fontFamily: SS, margin: '0 0 6px' }}>
          Selected age group
        </p>
        <h2 style={{ fontSize: isMobile ? 20 : 24, fontFamily: SR, fontWeight: 400, color: P.white, margin: '0 0 16px', lineHeight: 1.1 }}>
          {ageLabel(selectedAge)}
        </h2>

        <Rule />

        {/* Primary statistic */}
        <p style={{
          fontSize: primaryFontSize,
          fontFamily: SS,
          fontWeight: 700,
          fontVariantNumeric: 'tabular-nums',
          color: P.gold,
          lineHeight: 0.9,
          margin: '0 0 6px',
          letterSpacing: measure === 'count' ? '-0.02em' : '0',
        }}>
          {primaryStat}
        </p>
        <p style={{ fontSize: 12, fontFamily: SS, color: P.textLight, margin: '0 0 14px', lineHeight: 1.4 }}>
          {primaryDesc}
        </p>

        <Rule />

        {/* Secondary stat */}
        <p style={{ fontSize: 14, fontFamily: SS, fontWeight: 600, color: P.white, fontVariantNumeric: 'tabular-nums', margin: '0 0 4px' }}>
          {secondaryStat}
        </p>

        {/* Rank */}
        <p style={{ fontSize: 13, fontFamily: SS, color: P.textLight, margin: '0 0 14px' }}>
          {ordinal(rank)} largest reported age group of {ageData.length}
        </p>

        {/* Band note */}
        {bandNote && (
          <p style={{ fontSize: 11, fontFamily: SS, color: P.sage, lineHeight: 1.5, margin: '0 0 20px', fontStyle: 'italic' }}>
            {bandNote}
          </p>
        )}

        <Rule />

        {/* Compare action — always visible, no spacer above */}
        <button
          onClick={toggleCompare}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            background: P.green,
            border: `1px solid ${P.gold}`,
            borderRadius: 2,
            color: P.white,
            fontSize: 12,
            fontFamily: SS,
            fontWeight: 600,
            padding: '10px 16px',
            cursor: 'pointer',
            transition: 'background 0.2s, box-shadow 0.2s',
            marginBottom: 14,
            width: '100%',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#1E6647'; (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 0 0 2px ${P.gold}` }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = P.green; (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none' }}
        >
          <span>Compare with another age group</span>
          <span style={{ fontSize: 14, lineHeight: 1 }}>&#8594;</span>
        </button>

        <p style={{ fontSize: 10, fontFamily: SS, color: 'rgba(255,255,255,0.3)', lineHeight: 1.4, margin: 0 }}>
          AusPlay, Sport Australia. Jul 2025-Jun 2026.
        </p>
      </div>
    )
  }

  // ── Render ────────────────────────────────────────────────────────────────
  const MODE_LABELS: Record<Mode, string> = { age: 'Age profile', gender: 'Gender', history: 'Survey history', lens: 'Data lens' }

  return (
    <div style={{ background: P.white }}>

      {/* ── Hero with cricket image ── */}
      <section style={{
        position: 'relative',
        backgroundImage: `
          linear-gradient(to right, rgba(17,23,20,0.90) 0%, rgba(17,23,20,0.75) 38%, rgba(17,23,20,0.38) 62%, rgba(17,23,20,0.08) 100%),
          linear-gradient(to bottom, transparent 55%, rgba(17,23,20,0.5) 80%, #111714 100%),
          url("${img('Sunny suburban cricket break.webp')}")
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center 25%',
        paddingTop: isMobile ? 88 : 96,
        paddingBottom: isMobile ? 32 : 40,
        paddingLeft: isMobile ? 24 : 'clamp(28px,4vw,52px)',
        paddingRight: isMobile ? 24 : 'clamp(28px,4vw,52px)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ width: 24, height: 1, background: P.heroLabel, flexShrink: 0 }} />
            <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: P.heroLabel, margin: 0, fontFamily: SS }}>
              Cricket Demographic Lab
            </p>
          </div>
          <h1 style={{ fontSize: isMobile ? 'clamp(1.8rem,6vw,2.4rem)' : 'clamp(2.2rem,3.2vw,2.8rem)', fontFamily: SR, fontWeight: 400, color: P.white, margin: '0 0 12px', lineHeight: 1.08 }}>
            Who plays cricket?
          </h1>
          <p style={{ fontSize: 14, fontFamily: SS, color: 'rgba(213,226,215,0.75)', margin: '0 0 28px', maxWidth: 500, lineHeight: 1.55 }}>
            AusPlay survey estimates for the 2025-26 season. Explore by age group, gender, and participation trend.
          </p>
          <div style={{ display: 'flex', gap: isMobile ? 20 : 52, flexWrap: 'wrap' }}>
            <div>
              <p style={{ fontSize: isMobile ? '1.6rem' : '2rem', fontFamily: SS, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: P.white, margin: 0, lineHeight: 1 }}>555,760</p>
              <p style={{ fontSize: 11, fontFamily: SS, color: 'rgba(213,226,215,0.65)', margin: '4px 0 0' }}>estimated adults 15 years and over</p>
            </div>
            <div>
              <p style={{ fontSize: isMobile ? '1.6rem' : '2rem', fontFamily: SS, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: P.gold, margin: 0, lineHeight: 1 }}>156,821</p>
              <p style={{ fontSize: 11, fontFamily: SS, color: 'rgba(213,226,215,0.65)', margin: '4px 0 0' }}>estimated children 0-14 years</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Control strip ── */}
      <div style={{ background: P.white, borderBottom: `1px solid ${P.grid}`, position: 'sticky', top: 60, zIndex: 20 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: `0 clamp(16px,4vw,52px)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', minHeight: 44 }}>
          <div style={{ display: 'flex' }}>
            {(['age', 'gender', 'history', 'lens'] as const).map(m => {
              const active = mode === m
              return (
                <button key={m} onClick={() => setMode(m)} style={{ background: 'none', border: 'none', borderBottom: active ? `2px solid ${P.navGreen}` : '2px solid transparent', padding: '12px 14px', cursor: 'pointer', fontSize: 12, fontFamily: SS, fontWeight: active ? 600 : 400, color: active ? P.navGreen : P.textSec, whiteSpace: 'nowrap', transition: 'color 0.2s, border-color 0.2s' }}>
                  {MODE_LABELS[m]}
                </button>
              )
            })}
          </div>
          <div style={{ display: 'flex', background: P.subtle, borderRadius: 3, padding: 2, flexShrink: 0 }}>
            {(['adults', 'children'] as const).map(pop => {
              const active = population === pop
              return (
                <button key={pop} onClick={() => setPopulation(pop)} style={{ background: active ? P.white : 'transparent', border: 'none', borderRadius: 2, padding: '5px 12px', cursor: 'pointer', fontSize: 11, fontFamily: SS, fontWeight: active ? 600 : 400, color: active ? P.ink : P.textSec, boxShadow: active ? '0 1px 3px rgba(0,0,0,0.12)' : 'none', transition: 'background 0.15s, box-shadow 0.15s', whiteSpace: 'nowrap' }}>
                  {pop === 'adults' ? 'Adults 15+' : 'Children 0-14'}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Workspace ── */}
      <section style={{ background: P.white }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: `0 clamp(16px,4vw,52px)`,
          display: isMobile ? 'block' : 'flex',
          height: isMobile ? 'auto' : 'calc(100vh - 180px)',
          minHeight: isMobile ? 'auto' : '480px',
        }}>

          {/* Chart panel */}
          <div style={{ flex: isMobile ? 'none' : '1 1 60%', borderRight: isMobile ? 'none' : `1px solid ${P.grid}`, borderBottom: isMobile ? `1px solid ${P.grid}` : 'none', display: 'flex', flexDirection: 'column', padding: '20px 0 0', overflow: mode === 'age' ? 'visible' : 'hidden', minHeight: isMobile ? 320 : 0 }}>
            {/* Sub-header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: mode === 'age' ? 24 : 0, marginBottom: 8, flexShrink: 0 }}>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: P.textMid, fontFamily: SS, margin: 0 }}>
                {mode === 'age'     && `Age profile: ${population === 'adults' ? '15 years and over' : '0-14 years'}`}
                {mode === 'gender'  && `Gender: ${population === 'adults' ? '15 years and over' : '0-14 years'}`}
                {mode === 'history' && 'Survey estimates across time'}
                {mode === 'lens'    && 'Data quality and methodology'}
              </p>
              {mode === 'age' && (
                <div style={{ display: 'flex', background: P.subtle, borderRadius: 3, padding: 2, flexShrink: 0 }}>
                  {(['count', 'share'] as const).map(m => (
                    <button key={m} onClick={() => setMeasure(m)} style={{ background: measure === m ? P.white : 'transparent', border: 'none', borderRadius: 2, padding: '4px 10px', cursor: 'pointer', fontSize: 10, fontFamily: SS, fontWeight: measure === m ? 600 : 400, color: measure === m ? P.ink : P.textSec, boxShadow: measure === m ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}>
                      {m === 'count' ? 'Count' : 'Share'}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Content — overflow visible so the age tooltip can escape upward */}
            <div style={{ flex: 1, minHeight: 0, overflow: mode === 'age' ? 'visible' : 'hidden', paddingRight: mode === 'age' ? 24 : 0, display: 'flex', flexDirection: 'column' }}>
              {mode === 'age'     && renderAgeChart()}
              {mode === 'gender'  && renderGenderChart()}
              {mode === 'history' && renderHistoryChart()}
              {mode === 'lens'    && renderDataLens()}
            </div>
          </div>

          {/* Insight panel — photographic background */}
          <div style={{
            flex: isMobile ? 'none' : '0 0 40%',
            backgroundImage: PANEL_BG,
            backgroundSize: 'cover',
            backgroundPosition: PANEL_BG_POS,
            overflowY: 'auto',
            minHeight: isMobile ? 260 : 0,
            display: 'flex',
            flexDirection: 'column',
          }}>
            {renderPanel()}
          </div>
        </div>
      </section>

      {/* ── Closing CTA ── */}
      <section style={{ background: P.bg, padding: isMobile ? '24px' : `28px clamp(28px,4vw,52px)`, borderTop: `1px solid ${P.divDark}` }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: P.sage, margin: '0 0 6px', fontFamily: SS }}>Victorian Opportunity Atlas</p>
            <p style={{ fontSize: isMobile ? 15 : 17, fontFamily: SR, color: P.textLight, margin: 0, lineHeight: 1.3 }}>Where are the strongest community cricket growth opportunities across 516 Victorian communities?</p>
          </div>
          <a href="#/atlas" style={{ display: 'inline-block', padding: '10px 20px', background: P.navGreen, color: P.textLight, textDecoration: 'none', fontSize: 12, fontFamily: SS, fontWeight: 600, letterSpacing: '0.03em', borderRadius: 2, flexShrink: 0 }}>
            Explore the Atlas
          </a>
        </div>
      </section>

    </div>
  )
}
