import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import ReactECharts from 'echarts-for-react'
import maplibregl from 'maplibre-gl'
import { useOpportunityData } from '../hooks/useOpportunityData'
import { recalculateScores, buildScoreMap, validateBaselineScores } from '../utils/scoreCalculation'

// ── Tokens ────────────────────────────────────────────────────────────────────
const C = {
  bg0: '#191B1A', bg1: '#252B29',
  text: '#F4F6F8', textSec: '#C4CBC7', textMut: '#7A8A8D',
  ink: '#181D20', inkSec: '#46515B', inkMut: '#8A9299',
  white: '#FFFFFF', cool: '#F4F6F8', coolD: '#E8EDF0',
  em: '#22AD76', blue: '#3988B7', gold: '#E5C878', red: '#C94040',
  div0: '#2E3634', divL: '#D8DFE4',
}
const SR = "'Newsreader', Georgia, serif"
const SS = "'Inter', system-ui, sans-serif"
const SM = "'JetBrains Mono', 'Fira Code', monospace"
const PHASE = 320

const CHAPTERS = [
  { id: 'intro',         label: 'Introduction',          short: 'Intro' },
  { id: 'participation', label: 'Participation records',  short: 'Participation' },
  { id: 'survey',        label: 'Survey evidence',        short: 'Survey' },
  { id: 'geography',     label: 'Geographic research',    short: 'Geography' },
  { id: 'scoring',       label: 'Scoring model',          short: 'Model' },
  { id: 'validation',    label: 'Research validation',    short: 'Validation' },
  { id: 'reference',     label: 'Technical reference',    short: 'Reference' },
]

// ── Verified data ─────────────────────────────────────────────────────────────
const SEASONS = [
  { s: '2019-20', v: 709957, covid: false, q: 'primary' },
  { s: '2020-21', v: 539424, covid: true,  q: 'primary' },
  { s: '2021-22', v: 598931, covid: false, q: 'primary' },
  { s: '2022-23', v: 627693, covid: false, q: 'primary' },
  { s: '2023-24', v: 661161, covid: false, q: 'secondary' },
  { s: '2024-25', v: 669642, covid: false, q: 'secondary' },
  { s: '2025-26', v: 670183, covid: false, q: 'annual_report' },
]

const SEASON_DETAILS: Record<string, { source: string; type: string; period: string; definition: string; note: string }> = {
  '2019-20': { source: 'Cricket Australia Annual Report 2019-20', type: 'Primary', period: 'Oct 2019 to Sep 2020', definition: 'Registered participants across club cricket, representative competitions, school competitions, indoor cricket and Woolworths Cricket Blast.', note: 'At 709,957, this season is higher than the 2025-26 figure described as an all-time high. The basis for the all-time high claim is not independently verified. A programme scope or definition change between releases may explain the discrepancy.' },
  '2020-21': { source: 'Cricket Australia Annual Report 2020-21', type: 'Primary', period: 'Oct 2020 to Sep 2021', definition: 'Registered participants across all programmes.', note: 'The 24.0% decline from 2019-20 reflects genuine COVID-19 disruption with many competitions cancelled or shortened.' },
  '2021-22': { source: 'Cricket Australia Annual Report 2021-22', type: 'Primary', period: 'Oct 2021 to Sep 2022', definition: 'Registered participants across all programmes.', note: 'Growth of approximately 11% from the COVID-19 low. The first full post-disruption season.' },
  '2022-23': { source: 'cricket.com.au, 22 August 2023', type: 'Primary', period: 'Oct 2022 to Sep 2023', definition: 'Registered participants across all programmes.', note: 'Sourced from the official release on cricket.com.au, independently retrieved for this project.' },
  '2023-24': { source: 'Secondary reporting, multiple outlets', type: 'Secondary', period: 'Oct 2023 to Sep 2024', definition: 'Registered participants. Sourced from syndicated wire reporting.', note: 'Primary Cricket Australia press release not independently retrieved. Source quality is lower than the 2019-23 series.' },
  '2024-25': { source: 'Wire reporting, syndicated', type: 'Secondary', period: 'Oct 2024 to Sep 2025', definition: 'Registered participants. Sourced from syndicated wire reporting.', note: 'Primary Cricket Australia press release not independently retrieved.' },
  '2025-26': { source: 'Cricket Australia FY26 Annual Report', type: 'Annual Report', period: 'Oct 2025 to Sep 2026', definition: 'Registered participants across all programmes.', note: 'Described by Cricket Australia as an all-time registered high. CricketAtlas notes the 2019-20 figure (709,957) is higher; this discrepancy is unresolved.' },
}

const AP_PRE  = [44200, 78000, 61200]
const AP_POST = [42106, 52478, 53218]
const AP_GROUPS = ['Ages 5-8', 'Ages 9-11', 'Ages 12-14']

// RPN verified from vic_opportunity_atlas_v2.json
const RPN = {
  code: '210051545', name: 'Roxburgh Park - North',
  centroid: [144.9248, -37.6189] as [number, number],
  youthShare: 0.213, youthShareNorm: 0.805,
  invFacilityNorm: 1.000, facilityCount: 0,
  invIrsdNorm: 0.7465, irsdDecile: 1,
  invIeoNorm: 0.6987, ieoDecile: 3,
  scoreBaseline: 98.3898, nearestKm: 0.7984,
  pop5to17: 3289, totalPop: 15440,
  highPriorityCount: 8,
}

const WEIGHT_CONFIGS = [
  { name: 'Baseline',       youth: 40, facility: 40, seifa: 20, rpnRank: 2  },
  { name: 'Youth heavy',    youth: 50, facility: 30, seifa: 20, rpnRank: 4  },
  { name: 'Facility heavy', youth: 30, facility: 50, seifa: 20, rpnRank: 2  },
  { name: 'Equal weights',  youth: 33, facility: 33, seifa: 34, rpnRank: 2  },
  { name: 'No SEIFA',       youth: 40, facility: 40, seifa: 0,  rpnRank: 12 },
  { name: 'Youth+facility', youth: 50, facility: 50, seifa: 0,  rpnRank: 12 },
  { name: 'SEIFA heavy',    youth: 40, facility: 20, seifa: 40, rpnRank: 2  },
  { name: 'Youth dominant', youth: 60, facility: 20, seifa: 20, rpnRank: 5  },
]

const RPN_BOUNDARY: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection', features: [{ type: 'Feature', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[144.91502,-37.62468],[144.91256,-37.61008],[144.94050,-37.61369],[144.93900,-37.62091],[144.93215,-37.62016],[144.93248,-37.62734],[144.91975,-37.62598],[144.91174,-37.63132],[144.91502,-37.62468]]] } }],
}
const NEAREST_FAC: [number, number] = [144.9334, -37.6211]
const RPN_FACILITIES: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection', features: [
    { type: 'Feature', properties: { name: 'Patullos Lane Reserve', nearest: true }, geometry: { type: 'Point', coordinates: NEAREST_FAC } },
    { type: 'Feature', properties: { name: 'Hothlyn Reserve', nearest: false }, geometry: { type: 'Point', coordinates: [144.9345, -37.6101] } },
    { type: 'Feature', properties: { name: 'Lakeside Reserve', nearest: false }, geometry: { type: 'Point', coordinates: [144.9330, -37.6312] } },
    { type: 'Feature', properties: { name: 'Rostron Reserve', nearest: false }, geometry: { type: 'Point', coordinates: [144.9175, -37.6318] } },
  ],
}
const RPN_CENTROID: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: RPN.centroid } }],
}
const PROXIMITY_LINE: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection', features: [{ type: 'Feature', properties: { label: `${RPN.nearestKm.toFixed(2)} km` },
    geometry: { type: 'LineString', coordinates: [RPN.centroid, NEAREST_FAC] } }],
}

const GEO_STAGES = [
  { id: 'unit',   title: 'Define the geographic unit', mapMode: 'boundary' as const },
  { id: 'data',   title: 'Join demographic and socioeconomic data', mapMode: 'data' as const },
  { id: 'fac',    title: 'Identify facility records', mapMode: 'facilities' as const },
  { id: 'dedup',  title: 'Resolve overlapping records', mapMode: 'dedup' as const },
  { id: 'prox',   title: 'Measure proximity', mapMode: 'proximity' as const },
  { id: 'limits', title: 'Understand the limitations', mapMode: 'all' as const },
]
type MapMode = typeof GEO_STAGES[0]['mapMode']

const SOURCES = [
  { name: 'ABS ASGS Edition 3 SA2 Boundaries (2021)', org: 'Australian Bureau of Statistics', url: 'https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs-edition-3', period: '2021', role: 'SA2 boundary polygons. Spatial framework for all Atlas calculations. 528 Victorian SA2s, 516 retained after removing sparsely populated areas.', transform: 'Filtered to Victoria. SA2s with total population below 100 removed from the analysis frame.', limit: 'SA2 centroids approximate community location. Actual service catchments differ from administrative boundaries.' },
  { name: 'ABS Census of Population and Housing (2021)', org: 'Australian Bureau of Statistics', url: 'https://www.abs.gov.au/census', period: '2021', role: 'Population counts by single year of age and total persons per SA2. Used to calculate youth population share (ages 5-17).', transform: 'Youth share = pop(5-17) / total_persons per SA2. Normalised to 0-1 range across the 516 eligible SA2s.', limit: '2021 snapshot may underestimate youth share in high-growth outer-urban corridors where population has grown since the Census.' },
  { name: 'ABS SEIFA 2021', org: 'Australian Bureau of Statistics', url: 'https://www.abs.gov.au/statistics/people/people-and-communities/socio-economic-indexes-areas-seifa-australia/latest-release', period: '2021', role: 'IRSD and IEO deciles and scores per SA2. IEO used in the Python pipeline baseline; IRSD used in the browser interactive model.', transform: 'Both indices normalised and inverted so disadvantage produces a higher opportunity indicator. Stored as inv_ieo_norm and inv_irsd_norm in the Atlas export.', limit: 'Area-level socioeconomic index. Does not support inference about individual households within the SA2.' },
  { name: 'DataVic Sport and Recreation Facilities', org: 'Victorian Government (DJSIR)', url: 'https://www.data.vic.gov.au/', period: '2022-23', role: 'Primary facility source. After entity resolution: 3,917 canonical cricket facility records across Victoria.', transform: 'Filtered to cricket-related facilities. Matched against OSM records using a 50-metre haversine threshold to flag duplicate candidates. Where overlap exists, the DataVic record is retained; the OSM record is superseded. 131 OSM records superseded.', limit: 'May omit school ovals, privately managed grounds and facilities not registered with the state government.' },
  { name: 'OpenStreetMap Cricket Victoria', org: 'OpenStreetMap Foundation', url: 'https://www.openstreetmap.org/', period: '2023', role: 'Supplementary facility source. Used to fill gaps in DataVic coverage.', transform: 'OSM records where a DataVic record exists within 50 metres are classified as duplicate candidates and superseded. 131 records superseded.', limit: 'Coverage varies by region. OSM contributions are volunteer-maintained and uneven across Victoria.' },
  { name: 'Cricket Australia Annual Census', org: 'Cricket Australia', url: 'https://www.cricket.com.au/', period: '2019-20 to 2025-26', role: 'Annual registered participation counts providing national context.', transform: 'Used as reported counts. No transformation applied.', limit: 'Counts registrations, not unique individuals. 2023-24 onwards from secondary reports only. Potential coverage and definition changes between seasons not fully documented.' },
  { name: 'AusPlay Participation Survey', org: 'Sport Australia', url: 'https://www.sportaus.gov.au/', period: '2022-23 and 2023-24', role: 'Survey-estimated participation rates and demographic breakdowns.', transform: 'No transformation. Age group estimates extracted directly from published reports.', limit: 'July 2023 methodology change (CATI to online panel) makes pre- and post-2023 estimates incomparable. Each estimate carries sampling uncertainty not shown in point estimates.' },
]

const SOURCE_META: { tag: 'score' | 'context'; col: string }[] = [
  { tag: 'score',   col: C.em },
  { tag: 'score',   col: C.em },
  { tag: 'score',   col: C.em },
  { tag: 'score',   col: C.em },
  { tag: 'score',   col: C.em },
  { tag: 'context', col: '#7A8A8D' },
  { tag: 'context', col: '#7A8A8D' },
]

// ── Hooks ─────────────────────────────────────────────────────────────────────
function useVisible(ref: { current: Element | null }) {
  const [v, setV] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setV(true); obs.disconnect() } }, { threshold: 0.1 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return v
}

function useCountUp(target: number, duration = 1200, trigger = true) {
  const [val, setVal] = useState(0)
  const rafRef = useRef<number | null>(null)
  useEffect(() => {
    if (!trigger) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    let start: number | null = null
    const step = (ts: number) => {
      if (start === null) start = ts
      const p = Math.min((ts - start) / duration, 1)
      setVal(target * (1 - Math.pow(1 - p, 3)))
      rafRef.current = p < 1 ? requestAnimationFrame(step) : null
      if (p >= 1) setVal(target)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [target, trigger, duration])
  return val
}

// ── Styles ────────────────────────────────────────────────────────────────────
function Styles() {
  return <style>{`
    @keyframes eL  { from{opacity:1;transform:translateX(0)} to{opacity:0;transform:translateX(-56px)} }
    @keyframes eR  { from{opacity:1;transform:translateX(0)} to{opacity:0;transform:translateX(56px)} }
    @keyframes iR  { from{opacity:0;transform:translateX(56px)} to{opacity:1;transform:translateX(0)} }
    @keyframes iL  { from{opacity:0;transform:translateX(-56px)} to{opacity:1;transform:translateX(0)} }
    @keyframes riseUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
    @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
    @keyframes fadeIn { from{opacity:0} to{opacity:1} }
    @keyframes numPop { 0%{opacity:0;transform:scale(.88)} 65%{transform:scale(1.05)} 100%{opacity:1;transform:scale(1)} }
    @keyframes barSlide { from{width:0} to{} }
    .hvr-lift{transition:transform .2s ease,box-shadow .2s ease}
    .hvr-lift:hover{transform:translateY(-2px);box-shadow:0 6px 24px rgba(0,0,0,.18)}
    .hvr-em{transition:background .15s,border-color .15s,color .15s}
    .intro-ch-btn{border-radius:3px;transition:color .18s,background .18s,border-color .18s;border:1px solid transparent!important}
    .intro-ch-btn:hover{color:${C.text}!important;background:rgba(255,255,255,.08)!important;border-color:${C.div0}!important}
    .nav-trigger{border-radius:5px;transition:background .15s}
    .nav-trigger:hover{background:rgba(255,255,255,.08)}
    .nav-dd-item{transition:background .15s,transform .18s,box-shadow .15s,color .15s}
    .nav-dd-item:hover{background:rgba(255,255,255,.09)!important;transform:translateX(3px);box-shadow:inset 3px 0 0 ${C.em}70}
    .sa{padding:0;border:none;background:none;cursor:pointer;display:flex;align-items:center;gap:10px;animation:fadeIn .35s ease both}
    .sa-circle{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(18px);flex-shrink:0;transition:transform .25s cubic-bezier(.34,1.56,.64,1),box-shadow .22s,background .2s,border-color .2s,color .2s}
    .sa-prev .sa-circle{background:rgba(37,43,41,.85);border:1.5px solid ${C.div0};color:${C.textSec}}
    .sa-next .sa-circle{background:rgba(34,173,118,.1);border:1.5px solid ${C.em};color:${C.em}}
    .sa-prev:hover .sa-circle{background:rgba(34,173,118,.14);border-color:${C.em};color:${C.em};transform:scale(1.14);box-shadow:0 0 0 6px rgba(34,173,118,.1),0 14px 42px rgba(0,0,0,.35)}
    .sa-next:hover .sa-circle{background:rgba(34,173,118,.22);transform:scale(1.14);box-shadow:0 0 0 6px rgba(34,173,118,.18),0 14px 42px rgba(34,173,118,.22)}
    .sa-label{opacity:0;pointer-events:none;transition:opacity .22s,transform .22s;line-height:1.3}
    .sa-label-prev{transform:translateX(-10px);text-align:left}
    .sa-label-next{transform:translateX(10px);text-align:right}
    .sa-prev:hover .sa-label,.sa-next:hover .sa-label{opacity:1;transform:translateX(0)}
    @keyframes bdFadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
    @keyframes bdSlideL{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:translateX(0)}}
    @keyframes bdSlideR{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:translateX(0)}}
    @keyframes bdBounce{0%,100%{transform:translateY(0)}55%{transform:translateY(9px)}}
    @keyframes bdBarScale{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    @keyframes bdNumIn{0%{opacity:0;transform:scale(.82)}60%{transform:scale(1.04)}100%{opacity:1;transform:scale(1)}}
    .bd-scroll-hint{animation:bdBounce 2s ease-in-out 1.6s infinite;cursor:default}
    .bd-src-card{transition:background .18s;border-radius:4px}
    .bd-src-card:hover{background:rgba(0,0,0,.025)}
    .bd-ws-row{transition:background .15s;border-radius:4px;cursor:default}
    .bd-ws-row:hover{background:rgba(0,0,0,.03)}
    .bd-limit-card{transition:background .2s;border-radius:4px;padding:14px 10px;margin:0 -10px}
    .bd-limit-card:hover{background:rgba(34,173,118,.04)}
    .bd-contact{transition:color .18s,letter-spacing .18s;text-decoration:none}
    .bd-contact:hover{color:${C.em}!important;letter-spacing:.02em}
    .ch-dot{transition:all .3s;padding:0}
    .ch-dot:hover{transform:scaleY(1.6)!important}
    .bd-ch-bar{transition:width .5s cubic-bezier(.4,0,.2,1)}
    input[type=range].sl{-webkit-appearance:none;appearance:none;height:3px;border-radius:2px;outline:none;cursor:pointer;width:100%}
    input[type=range].sl::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;border:2px solid ${C.bg0};cursor:pointer;transition:transform .15s}
    input[type=range].sl::-webkit-slider-thumb:hover{transform:scale(1.3)}
    input[type=range].sl::-moz-range-thumb{width:18px;height:18px;border-radius:50%;border:2px solid ${C.bg0};cursor:pointer}
    .strack{display:flex;gap:6px;overflow-x:auto;-ms-overflow-style:none;scrollbar-width:none;width:100%}
    .strack::-webkit-scrollbar{display:none}
    .noswipe,.maplibregl-canvas,input{touch-action:none!important}
    @media(prefers-reduced-motion:reduce){*,::before,::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}
  `}</style>
}

// ── Chapter nav ───────────────────────────────────────────────────────────────
function ChapterNav({ cur, total, label, prev, next, goto }: { cur: number; total: number; label: string; prev: () => void; next: () => void; goto: (i: number) => void }) {
  const [open, setOpen] = useState(false)
  useEffect(() => { const h = () => setOpen(false); document.addEventListener('click', h); return () => document.removeEventListener('click', h) }, [])
  return (
    <nav style={{ position: 'fixed', top: 56, left: 0, right: 0, zIndex: 30, background: `${C.bg0}EE`, backdropFilter: 'blur(16px)', borderBottom: `1px solid ${C.div0}`, height: 48, display: 'flex', alignItems: 'center' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 20px', width: '100%', display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={prev} disabled={cur === 0} aria-label="Previous chapter" style={{ background: 'none', border: `1px solid ${cur === 0 ? C.div0 : C.div0}`, borderRadius: 4, color: cur === 0 ? C.div0 : C.textSec, padding: '5px 12px', cursor: cur === 0 ? 'default' : 'pointer', fontFamily: SS, fontSize: 11, flexShrink: 0 }}>← Prev</button>
        <div style={{ position: 'relative', flex: 1, minWidth: 0 }} onClick={e => e.stopPropagation()}>
          <button className="nav-trigger" onClick={() => setOpen(o => !o)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <span style={{ fontFamily: SM, fontSize: 11, color: C.em, flexShrink: 0 }}>{String(cur + 1).padStart(2,'0')} / {total}</span>
            <span style={{ fontFamily: SS, fontSize: 13, fontWeight: 600, color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
            <span style={{ color: open ? C.em : C.textSec, fontSize: 16, flexShrink: 0, display: 'inline-block', transition: 'transform .2s, color .15s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)', lineHeight: 1 }}>▾</span>
          </button>
          {open && (
            <div style={{ position: 'absolute', top: '100%', left: 0, background: C.bg1, border: `1px solid ${C.div0}`, borderRadius: 8, minWidth: 260, padding: '6px 0', boxShadow: '0 12px 32px rgba(0,0,0,.6)', zIndex: 50, marginTop: 6 }}>
              {CHAPTERS.map((c, i) => (
                <button key={c.id} className="nav-dd-item" onClick={() => { goto(i); setOpen(false) }} style={{ display: 'block', width: '100%', textAlign: 'left', background: i === cur ? `${C.em}20` : 'none', border: 'none', cursor: 'pointer', padding: '10px 16px', fontFamily: SS, fontSize: 13, color: i === cur ? C.em : C.textSec }}>
                  <span style={{ fontFamily: SM, fontSize: 10, color: i === cur ? `${C.em}99` : C.textMut, marginRight: 10 }}>{String(i+1).padStart(2,'0')}</span>{c.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {CHAPTERS.map((_, i) => (
            <button key={i} className="ch-dot" onClick={() => goto(i)} style={{ width: i === cur ? 24 : 7, height: 7, borderRadius: 4, border: 'none', cursor: 'pointer', background: i === cur ? C.em : C.div0, transition: 'all .3s', padding: 0 }} aria-label={`Chapter ${i+1}`} />
          ))}
        </div>
        <button onClick={next} disabled={cur === total - 1} style={{ background: cur === total-1 ? 'none' : C.em, border: `1px solid ${cur === total-1 ? C.div0 : C.em}`, borderRadius: 4, color: cur === total-1 ? C.div0 : C.bg0, padding: '5px 12px', cursor: cur === total-1 ? 'default' : 'pointer', fontFamily: SS, fontSize: 11, fontWeight: 600, flexShrink: 0 }}>Next →</button>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: C.div0 }}>
        <div className="bd-ch-bar" style={{ height: '100%', background: C.em, width: `${(cur / Math.max(total - 1, 1)) * 100}%` }} />
      </div>
    </nav>
  )
}

// ── Ch0: Introduction ─────────────────────────────────────────────────────────
function IntroChapter({ goto }: { goto: (i: number) => void }) {
  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: "url('/images/Behind_the_data_page.webp')", backgroundSize: 'cover', backgroundPosition: 'center 25%', filter: 'brightness(.35)' }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${C.bg0} 18%, transparent 65%)` }} />
      <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto', padding: '0 48px 40px', width: '100%' }}>
        <div style={{ maxWidth: 600 }}>
          <p style={{ fontFamily: SM, fontSize: 11, letterSpacing: '.12em', color: C.em, margin: '0 0 20px', animation: 'fadeUp .6s ease .1s both' }}>CRICKETATLAS RESEARCH</p>
          <h1 style={{ fontFamily: SR, fontSize: 'clamp(52px, 8vw, 88px)', fontWeight: 600, lineHeight: 1.05, color: C.text, margin: '0 0 28px', animation: 'fadeUp .7s ease .2s both' }}>
            Behind<br /><em style={{ color: C.em, fontStyle: 'italic' }}>the Data</em>
          </h1>
          <p style={{ fontFamily: SS, fontSize: 17, lineHeight: 1.8, color: C.textSec, maxWidth: 520, margin: '0 0 20px', animation: 'fadeUp .6s ease .4s both' }}>
            How do we know how many Australians play cricket? What does it mean for a community to have access to cricket facilities? And how reliably can public data help us identify areas worth investigating?
          </p>
          <p style={{ fontFamily: SS, fontSize: 15, lineHeight: 1.7, color: C.textMut, maxWidth: 520, margin: '0 0 44px', animation: 'fadeUp .6s ease .55s both' }}>
            This is the research behind CricketAtlas: the sources, decisions, calculations and limitations that shape its findings.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, animation: 'fadeUp .5s ease .7s both' }}>
            <button onClick={() => goto(1)} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: SS, fontSize: 14, fontWeight: 600, color: C.bg0, background: C.em, border: 'none', borderRadius: 4, padding: '12px 28px', cursor: 'pointer' }}>
              Explore the research <span>→</span>
            </button>
            <div style={{ display: 'flex', gap: 16 }}>
              {CHAPTERS.slice(1).map((c, i) => (
                <button key={c.id} className="intro-ch-btn" onClick={() => goto(i + 1)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: SM, fontSize: 10, color: C.textMut, letterSpacing: '.06em', padding: '3px 7px' }}>
                  {String(i+2).padStart(2,'0')} {c.short.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="bd-scroll-hint" style={{ marginTop: 32, opacity: .5 }}>
            <svg width="24" height="13" viewBox="0 0 24 13" fill="none" aria-hidden="true"><path d="M2 2L12 11L22 2" stroke={C.textMut} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Ch1: Participation ────────────────────────────────────────────────────────
function ParticipationChapter() {
  const [selected, setSelected] = useState('2022-23')
  const detail = SEASON_DETAILS[selected]

  const chartOpt = useMemo(() => ({
    backgroundColor: 'transparent', animation: true, animationDuration: 800,
    grid: { top: 24, right: 16, bottom: 40, left: 60 },
    xAxis: { type: 'category', data: SEASONS.map(s => s.s), axisLabel: { fontFamily: SS, fontSize: 10, color: C.textMut, rotate: 0 }, axisLine: { lineStyle: { color: C.div0 } }, axisTick: { show: false } },
    yAxis: { type: 'value', min: 0, axisLabel: { fontFamily: SS, fontSize: 10, color: C.textMut, formatter: (v: number) => `${(v/1000).toFixed(0)}k` }, splitLine: { lineStyle: { color: C.div0, type: 'dashed', opacity: .4 } } },
    series: [{
      type: 'bar', barMaxWidth: 32,
      data: SEASONS.map(s => ({ value: s.v, itemStyle: { color: s.s === selected ? C.em : s.covid ? `${C.gold}60` : `${C.em}35`, borderRadius: [2,2,0,0] } })),
      label: { show: false },
    }],
    tooltip: { trigger: 'item', backgroundColor: C.bg1, borderColor: C.div0, textStyle: { fontFamily: SS, fontSize: 11, color: C.text }, formatter: (p: { name: string; value: number; dataIndex: number }) => {
      const s = SEASONS[p.dataIndex]; return `<b>${p.name}</b><br/>${p.value.toLocaleString()}<br/><span style="color:${C.textMut}">${s.covid ? 'COVID-19 disruption' : s.q === 'secondary' ? 'Secondary source' : 'Primary source'}</span>`
    }},
    markLine: { silent: true, symbol: 'none', data: [{ yAxis: 709957, label: { formatter: '709k peak', fontFamily: SS, fontSize: 9, color: `${C.gold}99` }, lineStyle: { color: `${C.gold}50`, type: 'dashed', width: 1 } }] },
  }), [selected])

  return (
    <div style={{ background: C.bg0, minHeight: 'calc(100vh - 104px)', padding: '0 0 80px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 48px 0' }}>
        <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.em, margin: '0 0 16px' }}>CHAPTER 01</p>
        <h2 style={{ fontFamily: SR, fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 600, color: C.text, margin: '0 0 20px', lineHeight: 1.2 }}>What counts as cricket participation?</h2>
        <p style={{ fontFamily: SS, fontSize: 15, lineHeight: 1.75, color: C.textSec, maxWidth: 720, margin: '0 0 48px' }}>
          Cricket Australia publishes a registration count each season. That number describes how many registrations were processed, not how many unique individuals played. A person enrolled in both a club competition and the Cricket Blast programme contributes two registrations to the total.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 56 }}>
          <div>
            <div style={{ borderTop: `1px solid ${C.div0}`, paddingTop: 20, marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <p style={{ fontFamily: SS, fontSize: 11, color: C.textMut, margin: 0 }}>Annual registrations, all formats and programmes</p>
              <p style={{ fontFamily: SS, fontSize: 11, color: C.textMut, margin: 0 }}>Select a bar or card below to inspect the source</p>
            </div>
            <ReactECharts option={chartOpt} style={{ height: 220 }} onEvents={{ click: (p: { name: string }) => setSelected(p.name) }} />
            <p style={{ fontFamily: SS, fontSize: 12, color: C.textMut, borderTop: `1px solid ${C.div0}`, paddingTop: 10, marginTop: 4 }}>
              Gold bars indicate COVID-19 affected seasons. Dashed line shows the 2019-20 total.
            </p>
          </div>

          <div>
            <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.08em', color: C.textMut, margin: '0 0 10px' }}>SELECT A SEASON TO INSPECT</p>
            <div className="strack" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
              {SEASONS.map(s => (
                <button key={s.s} onClick={() => setSelected(s.s)} style={{ flexShrink: 0, background: s.s === selected ? C.em : 'transparent', border: `1px solid ${s.s === selected ? C.em : C.div0}`, borderRadius: 3, padding: '7px 10px', cursor: 'pointer', textAlign: 'left', transition: 'all .15s' }}>
                  <p style={{ fontFamily: SM, fontSize: 9, color: s.s === selected ? `${C.bg0}99` : C.textMut, margin: 0 }}>{s.s}</p>
                  <p style={{ fontFamily: SS, fontSize: 13, fontWeight: 700, color: s.s === selected ? C.bg0 : C.text, margin: '2px 0 0' }}>{(s.v/1000).toFixed(0)}k</p>
                </button>
              ))}
            </div>
            {detail && (
              <div style={{ animation: 'riseUp .2s ease' }}>
                <div style={{ borderTop: `2px solid ${detail.type === 'Primary' ? C.em : detail.type === 'Annual Report' ? C.blue : C.gold}`, paddingTop: 16, marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 12 }}>
                    <span style={{ fontFamily: SR, fontSize: 28, fontWeight: 700, color: C.text }}>{SEASONS.find(s => s.s === selected)!.v.toLocaleString()}</span>
                    <span style={{ fontFamily: SM, fontSize: 10, color: detail.type === 'Primary' ? C.em : detail.type === 'Annual Report' ? C.blue : C.gold }}>{detail.type.toUpperCase()}</span>
                  </div>
                  {[{ k: 'Source', v: detail.source }, { k: 'Period', v: detail.period }, { k: 'Definition', v: detail.definition }].map(r => (
                    <div key={r.k} style={{ marginBottom: 10 }}>
                      <p style={{ fontFamily: SM, fontSize: 9, letterSpacing: '.08em', textTransform: 'uppercase', color: C.textMut, margin: '0 0 2px' }}>{r.k}</p>
                      <p style={{ fontFamily: SS, fontSize: 13, lineHeight: 1.6, color: C.textSec, margin: 0 }}>{r.v}</p>
                    </div>
                  ))}
                </div>
                <p style={{ fontFamily: SS, fontSize: 12, lineHeight: 1.65, color: C.textMut, borderLeft: `2px solid ${C.div0}`, paddingLeft: 12, margin: 0 }}>{detail.note}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Ch2: Survey ───────────────────────────────────────────────────────────────
function SurveyChapter() {
  const [era, setEra] = useState<'pre' | 'post'>('pre')
  const data = era === 'pre' ? AP_PRE : AP_POST
  const color = era === 'pre' ? C.blue : C.em
  const preRef = useRef<HTMLDivElement>(null)
  const postRef = useRef<HTMLDivElement>(null)
  const preVis = useVisible(preRef)
  const postVis = useVisible(postRef)
  const preCount = useCountUp(18, 1200, preVis)
  const postCount = useCountUp(75, 1200, postVis)

  const chartOpt = useMemo(() => ({
    backgroundColor: 'transparent', animation: true, animationDuration: 500,
    grid: { top: 12, right: 16, bottom: 32, left: 44 },
    xAxis: { type: 'category', data: AP_GROUPS, axisLabel: { fontFamily: SS, fontSize: 11, color: C.inkSec }, axisLine: { lineStyle: { color: C.divL } }, axisTick: { show: false } },
    yAxis: { type: 'value', min: 0, axisLabel: { fontFamily: SS, fontSize: 10, color: C.inkSec, formatter: (v: number) => `${(v/1000).toFixed(0)}k` }, splitLine: { lineStyle: { color: C.divL, type: 'dashed' } } },
    series: [{ type: 'bar', barMaxWidth: 60, data: data.map(v => ({ value: v, itemStyle: { color, borderRadius: [3,3,0,0] } })) }],
    tooltip: { trigger: 'item', backgroundColor: '#fff', borderColor: C.divL, textStyle: { fontFamily: SS, fontSize: 11, color: C.ink }, formatter: (p: { name: string; value: number }) => `<b>${p.name}</b><br/>${p.value.toLocaleString()} estimated participants` },
  }), [era, data, color])

  return (
    <div style={{ background: C.white, minHeight: 'calc(100vh - 104px)', padding: '0 0 80px' }}>
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '56px 48px 0' }}>
        <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.blue, margin: '0 0 16px' }}>CHAPTER 02</p>
        <h2 style={{ fontFamily: SR, fontSize: 'clamp(26px, 4vw, 38px)', fontWeight: 600, color: C.ink, margin: '0 0 24px', lineHeight: 1.2 }}>
          How do we estimate cricket participation beyond registration records?
        </h2>
        <p style={{ fontFamily: SS, fontSize: 15, lineHeight: 1.8, color: C.inkSec, margin: '0 0 12px' }}>
          Registration records tell us how many programme enrolments were processed each season. They cannot tell us how many Australians play cricket in informal, unregistered ways, or how participation rates vary across different communities.
        </p>
        <p style={{ fontFamily: SS, fontSize: 15, lineHeight: 1.8, color: C.inkSec, margin: 0 }}>
          Sport Australia's AusPlay survey attempts to fill this gap. It asks a sample of Australians whether they have participated in cricket in the past 12 months, then weights those responses to estimate participation across the broader population.
        </p>

        <div style={{ borderTop: `1px solid ${C.divL}`, margin: '48px 0 40px' }} />

        {/* Methodology — three-zone editorial layout */}
        <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.inkMut, margin: '0 0 0' }}>THE AUSPLAY METHODOLOGY</p>
        <div style={{ margin: '28px -48px 40px' }}>

          {/* Zone 1: Pre-2023 — white, authoritative */}
          <div ref={preRef} style={{ padding: '52px 72px 52px 52px', background: C.white, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 56, alignItems: 'start' }}>
            <div style={{ minWidth: 220 }}>
              <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.14em', color: C.blue, margin: '0 0 16px' }}>2016-17 TO 2022-23</p>
              <div style={{ lineHeight: 1 }}>
                <span style={{ fontFamily: SR, fontSize: 112, fontWeight: 700, color: C.blue, display: 'inline-block', animation: preVis ? 'bdNumIn .6s ease both' : 'none' }}>{Math.round(preCount)}</span>
                <span style={{ fontFamily: SR, fontSize: 48, fontWeight: 400, color: C.inkMut }}>,000</span>
              </div>
              <p style={{ fontFamily: SM, fontSize: 10, color: C.inkMut, margin: '8px 0 0', letterSpacing: '.06em' }}>RESPONSES PER YEAR · CATI</p>
            </div>
            <div>
              <p style={{ fontFamily: SR, fontSize: 22, fontStyle: 'italic', color: C.ink, lineHeight: 1.45, margin: '0 0 20px', maxWidth: 480 }}>"A randomly selected household sample. Survey participation is not self-determined."</p>
              <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.8, color: C.inkSec, margin: '0 0 24px', maxWidth: 540 }}>Computer-assisted telephone interviewing reached households that did not choose to respond to a sporting survey. This is methodologically significant: the absence of self-selection means the sample more reliably represents the actual population distribution of sport participation.</p>
              <div style={{ display: 'flex', gap: 32 }}>
                {[['Method', 'Random household sample'], ['Mode', 'Interviewer-administered'], ['Weighting', 'Population-weighted']].map(([k, v]) => (
                  <div key={k}>
                    <p style={{ fontFamily: SM, fontSize: 9, color: C.blue, letterSpacing: '.08em', margin: '0 0 4px' }}>{k.toUpperCase()}</p>
                    <p style={{ fontFamily: SS, fontSize: 13, color: C.inkSec, margin: 0 }}>{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Zone 2: Break moment — full-width dark bar */}
          <div style={{ background: '#181D20', padding: '36px 52px', display: 'grid', gridTemplateColumns: 'auto 1px 1fr', gap: 36, alignItems: 'center' }}>
            <div>
              <p style={{ fontFamily: SM, fontSize: 44, fontWeight: 700, color: C.gold, margin: 0, lineHeight: .95, letterSpacing: '.01em' }}>JULY<br/>2023</p>
            </div>
            <div style={{ background: '#ffffff20', alignSelf: 'stretch' }} />
            <div>
              <p style={{ fontFamily: SS, fontSize: 17, fontWeight: 700, color: C.text, margin: '0 0 10px' }}>Methodology change</p>
              <p style={{ fontFamily: SS, fontSize: 14, color: '#8A9299', lineHeight: 1.7, maxWidth: 600, margin: 0 }}>Sport Australia switched from telephone interviewing to an opt-in online panel. Response volume increased by a factor of four. Population representativeness did not follow. These two series cannot be compared.</p>
            </div>
          </div>

          {/* Zone 3: Post-2023 — amber-tinted, caveated */}
          <div ref={postRef} style={{ padding: '52px 72px 44px 52px', background: '#FDFAF4', borderTop: `4px solid ${C.gold}`, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 56, alignItems: 'start' }}>
            <div style={{ minWidth: 220 }}>
              <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.14em', color: '#A07820', margin: '0 0 16px' }}>2023-24 ONWARDS</p>
              <div style={{ lineHeight: 1 }}>
                <span style={{ fontFamily: SR, fontSize: 112, fontWeight: 700, color: '#A07820', display: 'inline-block', animation: postVis ? 'bdNumIn .6s ease both' : 'none' }}>{Math.round(postCount)}</span>
                <span style={{ fontFamily: SR, fontSize: 48, fontWeight: 400, color: C.inkMut }}>,000</span>
              </div>
              <p style={{ fontFamily: SM, fontSize: 10, color: C.inkMut, margin: '8px 0 0', letterSpacing: '.06em' }}>RESPONSES PER YEAR · ONLINE PANEL</p>
            </div>
            <div>
              <p style={{ fontFamily: SR, fontSize: 22, fontStyle: 'italic', color: C.ink, lineHeight: 1.45, margin: '0 0 20px', maxWidth: 480 }}>"An opt-in online panel. Survey participation is self-determined."</p>
              <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.8, color: C.inkSec, margin: '0 0 24px', maxWidth: 540 }}>The online panel attracts respondents who chose to join a research panel. People interested in sport may be more likely to join. This structural difference (not sampling error) is why pre- and post-2023 estimates cannot be compared directly. A larger panel does not eliminate the problem.</p>
              <div style={{ borderTop: `1px solid #A0782060`, paddingTop: 14 }}>
                <span style={{ fontFamily: SM, fontSize: 9, letterSpacing: '.12em', color: '#A07820' }}>ANALYTICAL CONSEQUENCE · </span>
                <span style={{ fontFamily: SS, fontSize: 13, lineHeight: 1.7, color: C.inkSec }}>Any apparent change in participation between 2022-23 and 2023-24 cannot be attributed to actual change. CricketAtlas does not combine or directly compare these series.</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${C.divL}`, margin: '0 0 40px' }} />

        <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.inkMut, margin: '0 0 20px' }}>AN EXAMPLE ESTIMATE</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              {[{ e: 'pre' as const, label: '2022-23 (telephone)', col: C.blue }, { e: 'post' as const, label: '2023-24 (online)', col: C.em }].map(item => (
                <button key={item.e} onClick={() => setEra(item.e)} style={{ fontFamily: SS, fontSize: 12, fontWeight: 600, color: era === item.e ? item.col : C.inkMut, background: 'none', border: 'none', borderBottom: era === item.e ? `2px solid ${item.col}` : '2px solid transparent', padding: '4px 0', cursor: 'pointer' }}>
                  {item.label}
                </button>
              ))}
            </div>
            <ReactECharts option={chartOpt} style={{ height: 180 }} />
            <p style={{ fontFamily: SS, fontSize: 12, lineHeight: 1.65, color: C.inkMut, marginTop: 12 }}>
              Estimated participants, Victoria, by age group. Source: Sport Australia, AusPlay {era === 'pre' ? '2022-23' : '2023-24'}.
            </p>
          </div>
          <div>
            <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.75, color: C.inkSec, margin: '0 0 16px' }}>
              The bars above show survey-estimated participation across three age groups. Each is a population estimate, not a registration count. The figures carry sampling uncertainty that is not reflected in the point estimates shown.
            </p>
            <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.75, color: C.inkSec, margin: '0 0 16px' }}>
              AusPlay estimates the number of Australians who play cricket, whether or not they are formally registered. This is a genuinely different question from the registration census, and the two should not be added together or treated as equivalent measures.
            </p>
            <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.75, color: C.inkSec, margin: 0 }}>
              CricketAtlas uses AusPlay data to understand the demographic shape of participation, not to substitute for or validate registration counts.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Ch3: Geography ────────────────────────────────────────────────────────────
function GeographyChapter() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const [activeStage, setActiveStage] = useState(0)
  const stageRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return
    const map = new maplibregl.Map({ container: mapContainer.current, style: 'https://tiles.openfreemap.org/styles/liberty', center: RPN.centroid, zoom: 12.4 })
    map.on('load', () => {
      map.addSource('boundary', { type: 'geojson', data: RPN_BOUNDARY })
      map.addSource('facilities', { type: 'geojson', data: RPN_FACILITIES })
      map.addSource('centroid', { type: 'geojson', data: RPN_CENTROID })
      map.addSource('prox-line', { type: 'geojson', data: PROXIMITY_LINE })
      map.addLayer({ id: 'bfill', type: 'fill', source: 'boundary', paint: { 'fill-color': C.em, 'fill-opacity': 0.1 } })
      map.addLayer({ id: 'bline', type: 'line', source: 'boundary', paint: { 'line-color': C.em, 'line-width': 2 } })
      map.addLayer({ id: 'fac-all', type: 'circle', source: 'facilities', paint: { 'circle-color': ['case', ['get', 'nearest'], C.em, C.blue], 'circle-radius': 7, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 }, layout: { visibility: 'none' } })
      map.addLayer({ id: 'centroid-pt', type: 'circle', source: 'centroid', paint: { 'circle-color': C.gold, 'circle-radius': 7, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 }, layout: { visibility: 'none' } })
      map.addLayer({ id: 'prox-line', type: 'line', source: 'prox-line', paint: { 'line-color': C.gold, 'line-width': 2, 'line-dasharray': [4, 3] }, layout: { visibility: 'none' } })
      setMapReady(true)
    })
    mapRef.current = map
    return () => { map.remove(); mapRef.current = null }
  }, [])

  useEffect(() => {
    if (!mapReady || !mapRef.current) return
    const m = mapRef.current
    const s = GEO_STAGES[activeStage]?.mapMode
    const show = (id: string, v: boolean) => { try { m.setLayoutProperty(id, 'visibility', v ? 'visible' : 'none') } catch {} }
    show('fac-all', s === 'facilities' || s === 'dedup' || s === 'proximity' || s === 'all')
    show('centroid-pt', s === 'proximity' || s === 'all')
    show('prox-line', s === 'proximity' || s === 'all')
  }, [activeStage, mapReady])

  useEffect(() => {
    const els = stageRefs.current.filter(Boolean) as HTMLDivElement[]
    if (!els.length) return
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { const idx = stageRefs.current.indexOf(e.target as HTMLDivElement); if (idx >= 0) setActiveStage(idx) } })
    }, { threshold: 0.4, rootMargin: '-10% 0px -50% 0px' })
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [mapReady])

  const GEO_CONTENT = [
    { body: 'CricketAtlas uses Statistical Area Level 2 (SA2) boundaries from the ABS ASGS Edition 3 (2021) as its spatial unit. SA2s are designed to represent functional communities of 3,000 to 25,000 residents. Victoria has 528 SA2s; 516 were retained after removing areas with fewer than 100 total persons.', stat: 'Roxburgh Park North (SA2 210051545) has a total population of 15,440 persons.' },
    { body: 'Each SA2 is linked to the 2021 Census of Population and Housing for youth population (persons aged 5-17) and the ABS SEIFA 2021 release for socioeconomic indicators. The model uses IRSD (Index of Relative Socio-economic Disadvantage) in the browser-interactive version and IEO (Index of Education and Occupation) in the Python pipeline baseline.', stat: `Roxburgh Park North: 3,289 persons aged 5-17 (21.3% of population). IRSD decile 1, IEO decile 3.` },
    { body: 'Facility records come from two sources: the DataVic Sport and Recreation Facilities dataset and OpenStreetMap (OSM). DataVic provides 1,624 records already filtered to cricket; OSM provides a further set extracted via the Overpass API for sport=cricket and leisure=pitch features.', stat: 'Four cricket facilities were identified within or immediately adjacent to Roxburgh Park North. None are within the SA2 boundary itself.' },
    { body: 'DataVic and OSM records within 50 metres of each other (measured by haversine distance) are classified as duplicate candidates. Where both sources describe the same physical location, the DataVic record is retained; the OSM record is superseded. This threshold is 50 metres, confirmed in scripts/pipeline/03_facilities.py (DIST_THRESHOLD_M = 50). Across Victoria, 131 OSM records were superseded, producing 3,917 canonical facility records.', stat: '3,917 canonical records. 131 OSM records superseded at the 50-metre threshold.' },
    { body: 'The model calculates the straight-line (haversine) distance from each SA2\'s geographic centroid to the nearest canonical facility. The centroid is the administrative centre of the SA2, not a household location. For Roxburgh Park North, the nearest facility is Patullos Lane Reserve, approximately 0.80 km from the centroid.', stat: `Centroid [${RPN.centroid[0]}, ${RPN.centroid[1]}]. Nearest facility: Patullos Lane Reserve, ${RPN.nearestKm.toFixed(2)} km.` },
    { body: 'Geographic proximity is a proxy for access, not access itself. The centroid-to-facility distance does not account for road routes, public transport, facility capacity, opening hours, junior programme availability or cost. The absence of a canonical record does not prove that no cricket facility exists; it may reflect gaps in the DataVic and OSM datasets. CricketAtlas uses proximity as one of three indicators in a composite model, not as a sole measure of opportunity.', stat: 'Facility_count_canonical = 0 for Roxburgh Park North. Inv_facility_norm = 1.0 (maximum).' },
  ]

  return (
    <div style={{ background: C.bg0, minHeight: 'calc(100vh - 104px)', display: 'grid', gridTemplateColumns: '58% 42%', gap: 0 }}>
      <div className="noswipe" style={{ position: 'sticky', top: 104, height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column' }}>
        <div ref={mapContainer} style={{ flex: 1 }} />
        <div style={{ padding: '10px 16px', background: C.bg0, borderTop: `1px solid ${C.div0}`, display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontFamily: SM, fontSize: 11, color: C.em }}>Roxburgh Park - North · 210051545</span>
          <div style={{ display: 'flex', gap: 12, marginLeft: 'auto' }}>
            {[{ col: C.em, label: 'SA2 boundary' }, { col: C.blue, label: 'Adjacent facilities' }, { col: C.gold, label: 'Centroid / proximity' }].map(l => (
              <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontFamily: SS, fontSize: 10, color: C.textMut }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: l.col, flexShrink: 0 }} />{l.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ borderLeft: `1px solid ${C.div0}`, overflowY: 'auto', padding: '48px 36px 80px' }}>
        <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.em, margin: '0 0 16px' }}>CHAPTER 03</p>
        <h2 style={{ fontFamily: SR, fontSize: 28, fontWeight: 600, color: C.text, margin: '0 0 20px', lineHeight: 1.2 }}>How is geographic evidence prepared?</h2>
        <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.75, color: C.textSec, margin: '0 0 40px' }}>
          The Opportunity Atlas relies on geographic data joined from three sources: ABS boundaries, ABS Census population data, and cricket facility records. The process involves several research decisions, each of which carries assumptions and limitations.
        </p>

        {GEO_STAGES.map((stage, i) => (
          <div key={stage.id} ref={el => { stageRefs.current[i] = el }} style={{ marginBottom: 40, paddingBottom: 40, borderBottom: i < GEO_STAGES.length - 1 ? `1px solid ${C.div0}` : 'none', opacity: activeStage === i ? 1 : 0.5, transition: 'opacity .3s' }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <span style={{ fontFamily: SM, fontSize: 11, color: activeStage === i ? C.em : C.textMut, flexShrink: 0, marginTop: 2 }}>{String(i + 1).padStart(2, '0')}</span>
              <div>
                <p style={{ fontFamily: SS, fontSize: 14, fontWeight: 700, color: C.text, margin: '0 0 12px' }}>{stage.title}</p>
                <p style={{ fontFamily: SS, fontSize: 13, lineHeight: 1.75, color: C.textSec, margin: '0 0 14px' }}>{GEO_CONTENT[i].body}</p>
                <p style={{ fontFamily: SM, fontSize: 11, color: C.textMut, lineHeight: 1.65 }}>{GEO_CONTENT[i].stat}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Ch4: Scoring ──────────────────────────────────────────────────────────────
function ScoringChapter({ sa2s }: { sa2s: Parameters<typeof recalculateScores>[0] | null }) {
  const [wy, setWy] = useState(40)
  const [wf, setWf] = useState(40)
  const [ws, setWs] = useState(20)
  const [showTop, setShowTop] = useState(false)
  const [displayScore, setDisplayScore] = useState(0)
  const hasAnimated = useRef(false)

  const applyPreset = (y: number, f: number, s: number) => { setWy(y); setWf(f); setWs(s) }

  const rpnRecord = useMemo(() => sa2s?.find(s => s.sa2_code === RPN.code) ?? null, [sa2s])

  const breakdown = useMemo(() => {
    const yn = rpnRecord?.youth_share_norm ?? RPN.youthShareNorm
    const fn = rpnRecord?.inv_facility_norm ?? RPN.invFacilityNorm
    const sn = rpnRecord?.inv_irsd_norm ?? RPN.invIrsdNorm
    const yw = wy / 100, fw = wf / 100, sw = ws / 100
    return { yn, fn, sn, yC: yw * yn, fC: fw * fn, sC: sw * sn, raw: yw * yn + fw * fn + sw * sn }
  }, [rpnRecord, wy, wf, ws])

  const rpnResult = useMemo(() => {
    if (!sa2s || !sa2s.length) return null
    const scores = recalculateScores(sa2s, { youth: wy/100, facility: wf/100, seifa: ws/100 }, 'irsd')
    const idx = scores.findIndex(s => s.sa2_code === RPN.code)
    return idx >= 0 ? { score: scores[idx].score, rank: idx + 1, total: scores.length } : null
  }, [sa2s, wy, wf, ws])

  useEffect(() => {
    if (!rpnResult) return
    if (!hasAnimated.current) {
      hasAnimated.current = true
      let start: number | null = null
      const target = rpnResult.score
      const raf = (ts: number) => {
        if (start === null) start = ts
        const p = Math.min((ts - start) / 1200, 1)
        setDisplayScore(target * (1 - Math.pow(1 - p, 3)))
        if (p < 1) requestAnimationFrame(raf)
        else setDisplayScore(target)
      }
      requestAnimationFrame(raf)
    } else {
      setDisplayScore(rpnResult.score)
    }
  }, [rpnResult])

  const top10 = useMemo(() => {
    if (!sa2s || !sa2s.length || !showTop) return []
    const scores = recalculateScores(sa2s, { youth: wy/100, facility: wf/100, seifa: ws/100 }, 'irsd')
    const nameMap = new Map(sa2s.map(r => [r.sa2_code, r.sa2_name]))
    return scores.slice(0, 10).map(s => ({ code: s.sa2_code, name: nameMap.get(s.sa2_code) ?? s.sa2_code, score: s.score }))
  }, [sa2s, wy, wf, ws, showTop])

  const Row = ({ label, source, norm, weight, contrib, col }: { label: string; source: string; norm: number; weight: number; contrib: number; col: string }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '170px 160px 1fr 64px 100px', gap: 0, padding: '17px 0', borderBottom: `1px solid ${C.div0}`, alignItems: 'center' }}>
      <span style={{ fontFamily: SS, fontSize: 14, fontWeight: 500, color: C.text }}>{label}</span>
      <span style={{ fontFamily: SM, fontSize: 11, color: C.textMut, lineHeight: 1.4 }}>{source}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 140, height: 7, background: C.div0, borderRadius: 4 }}>
          <div style={{ width: `${norm * 100}%`, height: '100%', background: col, borderRadius: 4, transformOrigin: 'left', animation: 'bdBarScale .9s cubic-bezier(.4,0,.2,1) .2s both' }} />
        </div>
        <span style={{ fontFamily: SM, fontSize: 11, color: C.textSec }}>{norm.toFixed(3)}</span>
      </div>
      <span style={{ fontFamily: SS, fontSize: 13, color: col, fontWeight: 700, textAlign: 'right' }}>{weight}%</span>
      <span style={{ fontFamily: SM, fontSize: 14, color: C.text, fontWeight: 700, textAlign: 'right' }}>{contrib.toFixed(3)}</span>
    </div>
  )

  return (
    <div style={{ background: C.bg0, minHeight: 'calc(100vh - 104px)', padding: '0 0 80px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 48px 0' }}>
        <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.em, margin: '0 0 16px' }}>CHAPTER 04</p>
        <h2 style={{ fontFamily: SR, fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 600, color: C.text, margin: '0 0 20px', lineHeight: 1.2 }}>How can we combine different indicators to identify communities worth investigating?</h2>
        <p style={{ fontFamily: SS, fontSize: 15, lineHeight: 1.75, color: C.textSec, maxWidth: 760, margin: '0 0 48px' }}>
          If we cannot directly observe unmet demand for community cricket, we need proxy indicators. CricketAtlas builds a composite opportunity score from three: the proportion of the population aged 5-17, the inverse of the canonical facility count, and the inverse of a socioeconomic disadvantage index. Each indicator is normalised to a 0-1 scale and combined as a weighted average, then rescaled to 0-100 within the 516 eligible Victorian SA2s.
        </p>

        <div style={{ marginBottom: 40, background: C.bg1, border: `1px solid ${C.div0}`, borderTop: `3px solid ${C.em}`, padding: '24px 24px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
            <div>
              <p style={{ fontFamily: SM, fontSize: 9, letterSpacing: '.12em', color: C.em, margin: '0 0 8px' }}>CASE STUDY</p>
              <p style={{ fontFamily: SR, fontSize: 17, fontWeight: 700, color: C.text, margin: '0 0 4px' }}>Roxburgh Park - North</p>
              <p style={{ fontFamily: SM, fontSize: 11, color: C.textMut, margin: 0 }}>SA2 210051545</p>
            </div>
            {rpnResult && (
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontFamily: SM, fontSize: 9, letterSpacing: '.1em', color: C.textMut, margin: '0 0 6px' }}>OPPORTUNITY SCORE · BROWSER MODEL · IRSD</p>
                <span style={{ fontFamily: SR, fontSize: 56, fontWeight: 700, color: C.em, lineHeight: 1, display: 'block', animation: 'numPop .6s ease both' }}>{displayScore.toFixed(1)}</span>
                <p style={{ fontFamily: SM, fontSize: 11, color: C.textSec, margin: '6px 0 0' }}>Rank #{rpnResult.rank} of {rpnResult.total}</p>
              </div>
            )}
          </div>

          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '170px 160px 1fr 64px 100px', gap: 0, padding: '8px 0', borderBottom: `1px solid ${C.div0}` }}>
              {['INDICATOR', 'SOURCE VALUE', 'NORMALISED (0-1)', 'WEIGHT', 'CONTRIBUTION'].map(h => (
                <span key={h} style={{ fontFamily: SM, fontSize: 9, letterSpacing: '.06em', color: C.textMut, textAlign: h === 'WEIGHT' || h === 'CONTRIBUTION' ? 'right' : 'left' }}>{h}</span>
              ))}
            </div>
            <Row label="Youth population" source={`${(RPN.youthShare * 100).toFixed(1)}% share`} norm={breakdown.yn} weight={wy} contrib={breakdown.yC} col={C.blue} />
            <Row label="Facility access" source="0 canonical records" norm={breakdown.fn} weight={wf} contrib={breakdown.fC} col={C.em} />
            <Row label="Socioeconomic (IRSD)" source="Decile 1 (most disadvantaged)" norm={breakdown.sn} weight={ws} contrib={breakdown.sC} col={C.gold} />
            <div style={{ padding: '14px 0', borderBottom: `1px solid ${C.div0}`, display: 'flex', justifyContent: 'flex-end', gap: 24 }}>
              <span style={{ fontFamily: SM, fontSize: 11, color: C.textMut }}>Raw score</span>
              <span style={{ fontFamily: SM, fontSize: 13, color: C.text, fontWeight: 700, minWidth: 60, textAlign: 'right' }}>{breakdown.raw.toFixed(3)}</span>
            </div>
            {rpnResult && (
              <div style={{ padding: '14px 0', display: 'flex', justifyContent: 'flex-end', gap: 24, alignItems: 'baseline' }}>
                <span style={{ fontFamily: SM, fontSize: 11, color: C.textMut }}>Rescaled (0-100, 516 SA2s)</span>
                <span style={{ fontFamily: SR, fontSize: 22, color: C.em, fontWeight: 700, minWidth: 60, textAlign: 'right' }}>{displayScore.toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.textMut, margin: 0 }}>ADJUST WEIGHTS</p>
              <div style={{ display: 'flex', gap: 6 }}>
                {[{ l: 'Baseline', y: 40, f: 40, s: 20 }, { l: 'Youth', y: 60, f: 25, s: 15 }, { l: 'Access', y: 25, f: 60, s: 15 }, { l: 'Equity', y: 25, f: 25, s: 50 }].map(p => {
                  const active = wy === p.y && wf === p.f && ws === p.s
                  return (
                    <button key={p.l} onClick={() => applyPreset(p.y, p.f, p.s)} style={{ fontFamily: SS, fontSize: 11, color: active ? C.em : C.textMut, background: active ? `${C.em}1A` : 'none', border: `1px solid ${active ? C.em : C.div0}`, borderRadius: 3, padding: '4px 10px', cursor: 'pointer' }}>{p.l}</button>
                  )
                })}
                <button onClick={() => applyPreset(40, 40, 20)} style={{ fontFamily: SS, fontSize: 11, color: C.textMut, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', paddingLeft: 4 }}>Reset</button>
              </div>
            </div>
            <div className="noswipe">
              {[
                { label: 'Youth population', val: wy, col: C.blue, setter: (v: number) => { setWy(v); const r = (100-v)/(wf+ws||1); setWf(Math.round(wf*r)); setWs(100-v-Math.round(wf*r)) } },
                { label: 'Facility access',   val: wf, col: C.em,   setter: (v: number) => { setWf(v); const r = (100-v)/(wy+ws||1); setWy(Math.round(wy*r)); setWs(100-v-Math.round(wy*r)) } },
                { label: 'Socioeconomic (IRSD)', val: ws, col: C.gold, setter: (v: number) => { setWs(v); const r = (100-v)/(wy+wf||1); setWy(Math.round(wy*r)); setWf(100-v-Math.round(wy*r)) } },
              ].map(sl => (
                <div key={sl.label} style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontFamily: SS, fontSize: 13, color: C.text }}>{sl.label}</span>
                    <span style={{ fontFamily: SM, fontSize: 13, color: sl.col }}>{sl.val}%</span>
                  </div>
                  <input type="range" className="sl" min={0} max={100} value={sl.val} onChange={e => sl.setter(parseInt(e.target.value))}
                    style={{ background: `linear-gradient(to right, ${sl.col} ${sl.val}%, ${C.div0} ${sl.val}%)` }} />
                </div>
              ))}
            </div>
            <p style={{ fontFamily: SS, fontSize: 12, lineHeight: 1.65, color: C.textMut, margin: '12px 0 0' }}>
              The browser model uses IRSD. The Python pipeline baseline uses IEO. IRSD measures general socioeconomic disadvantage; IEO measures educational attainment and occupation characteristics. They are related but not interchangeable. This explains the small difference between the browser score and the Python baseline score (98.4 vs 98.39).
            </p>
          </div>

          <div>
            <div style={{ borderTop: `1px solid ${C.div0}`, paddingTop: 20 }}>
              <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.textMut, margin: '0 0 16px' }}>MODEL SENSITIVITY (PYTHON PIPELINE, IEO)</p>
              <p style={{ fontFamily: SS, fontSize: 13, lineHeight: 1.65, color: C.textSec, margin: '0 0 20px' }}>
                CricketAtlas tested eight weight configurations. Roxburgh Park North was in the top two deciles across all eight, with ranks ranging from #2 to #12. This consistency suggests it is not an artefact of a single weighting choice.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {WEIGHT_CONFIGS.map((cfg, ci) => (
                  <div key={cfg.name} style={{ display: 'flex', alignItems: 'center', gap: 10, animation: `fadeUp .4s ease ${ci * 0.07}s both` }}>
                    <span style={{ fontFamily: SS, fontSize: 12, color: C.textSec, width: 110, flexShrink: 0 }}>{cfg.name}</span>
                    <div style={{ flex: 1, height: 8, background: C.div0, borderRadius: 4 }}>
                      <div style={{ width: `${100 - ((cfg.rpnRank - 1) / 15) * 100}%`, height: '100%', background: cfg.rpnRank <= 5 ? C.em : C.gold, borderRadius: 4, transition: 'width .3s', transformOrigin: 'left', animation: `bdBarScale .7s ease ${ci * 0.07}s both` }} />
                    </div>
                    <span style={{ fontFamily: SM, fontSize: 11, fontWeight: 700, color: cfg.rpnRank <= 5 ? C.em : C.gold, background: cfg.rpnRank <= 5 ? `${C.em}20` : `${C.gold}20`, padding: '1px 6px', borderRadius: 2, width: 36, textAlign: 'center', flexShrink: 0 }}>#{cfg.rpnRank}</span>
                    <span style={{ fontFamily: SM, fontSize: 9, color: C.textMut, width: 60, flexShrink: 0 }}>{cfg.youth}/{cfg.facility}/{cfg.seifa}</span>
                  </div>
                ))}
              </div>
              <p style={{ fontFamily: SS, fontSize: 12, color: C.textMut, lineHeight: 1.65, margin: '20px 0 0', borderTop: `1px solid ${C.div0}`, paddingTop: 16 }}>
                Roxburgh Park North was in the top two deciles across all {RPN.highPriorityCount} of 8 weight configurations. The score is a relative indicator for research prioritisation, not a prediction of participation growth, a measure of confirmed unmet demand or an investment recommendation.
              </p>
            </div>

            <div style={{ marginTop: 20 }}>
              <button onClick={() => setShowTop(v => !v)} style={{ fontFamily: SS, fontSize: 12, color: C.textSec, background: C.div0, border: 'none', borderRadius: 3, padding: '8px 16px', cursor: 'pointer' }}>
                {showTop ? 'Hide' : 'Show'} top 10 SA2s at current weights
              </button>
              {showTop && top10.length > 0 && (
                <div style={{ marginTop: 12, animation: 'riseUp .2s ease' }}>
                  {top10.map((s, i) => (
                    <div key={s.code} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: `1px solid ${C.div0}` }}>
                      <span style={{ fontFamily: SM, fontSize: 10, color: C.textMut, width: 20 }}>#{i+1}</span>
                      <span style={{ fontFamily: SS, fontSize: 12, color: s.code === RPN.code ? C.em : C.textSec, flex: 1 }}>{s.name}{s.code === RPN.code && ' ★'}</span>
                      <span style={{ fontFamily: SM, fontSize: 11, color: C.textMut }}>{s.score.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Ch5: Validation ───────────────────────────────────────────────────────────
function ValidationChapter({ sa2s }: { sa2s: Parameters<typeof validateBaselineScores>[0] | null }) {
  const result = useMemo(() => { if (!sa2s || !sa2s.length) return null; return validateBaselineScores(sa2s, 1.0) }, [sa2s])

  const residualOpt = useMemo(() => {
    if (!sa2s || !sa2s.length) return null
    const scores = recalculateScores(sa2s, { youth: 0.4, facility: 0.4, seifa: 0.2 }, 'ieo')
    const scoreMap = buildScoreMap(scores)
    const data = sa2s.map(s => {
      const baseline = s.score_baseline
      const computed = scoreMap.get(s.sa2_code)
      if (typeof baseline !== 'number' || !isFinite(baseline) || baseline <= 0 || !computed) return null
      return [parseFloat(baseline.toFixed(2)), parseFloat((computed.score - baseline).toFixed(4))]
    }).filter(Boolean) as [number, number][]
    return {
      backgroundColor: 'transparent', animation: false,
      grid: { top: 20, right: 20, bottom: 56, left: 68 },
      xAxis: { type: 'value', name: 'Python pipeline score', min: 0, max: 100, nameLocation: 'middle', nameGap: 38, nameTextStyle: { fontFamily: SS, fontSize: 11, color: C.inkSec }, axisLabel: { fontFamily: SS, fontSize: 10, color: C.inkSec }, splitLine: { lineStyle: { color: C.divL, type: 'dashed' } } },
      yAxis: { type: 'value', name: 'Browser minus Python', nameLocation: 'middle', nameGap: 52, nameTextStyle: { fontFamily: SS, fontSize: 11, color: C.inkSec }, axisLabel: { fontFamily: SS, fontSize: 10, color: C.inkSec, formatter: (v: number) => v.toFixed(3) }, splitLine: { lineStyle: { color: C.divL, type: 'dashed' } } },
      series: [
        { type: 'line', data: [[0,0],[100,0]], lineStyle: { color: `${C.em}70`, type: 'dashed', width: 1.5 }, symbol: 'none' },
        { type: 'scatter', data, symbolSize: 5, itemStyle: { color: C.blue, opacity: 0.5 } },
      ],
      tooltip: { trigger: 'item', backgroundColor: '#fff', borderColor: C.divL, textStyle: { fontFamily: SS, fontSize: 11, color: C.ink }, formatter: (p: { value: [number, number] }) => `Python: ${p.value[0]}<br/>Difference: ${p.value[1] > 0 ? '+' : ''}${p.value[1]}` },
    }
  }, [sa2s])

  return (
    <div style={{ background: C.white, minHeight: 'calc(100vh - 104px)', padding: '0 0 80px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '56px 48px 0' }}>
        <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.blue, margin: '0 0 16px' }}>CHAPTER 05</p>
        <h2 style={{ fontFamily: SR, fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 600, color: C.ink, margin: '0 0 24px', lineHeight: 1.2 }}>How was the research checked?</h2>
        <p style={{ fontFamily: SS, fontSize: 15, lineHeight: 1.8, color: C.inkSec, maxWidth: 760, margin: '0 0 48px' }}>
          Verification took four distinct forms. These are different questions and must not be conflated.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
          <div>
            {[
              { n: '01', title: 'Source documentation', body: 'All seven datasets were identified, attributed and version-tracked before analysis began. Source files are stored unmodified with provenance metadata. This establishes a chain from raw data to published outputs.' },
              { n: '02', title: 'Data engineering', body: `DataVic and OSM records were matched at the 50-metre threshold defined in scripts/pipeline/03_facilities.py (DIST_THRESHOLD_M = 50). 131 OSM records were superseded, producing 3,917 canonical facility records. The deduplication procedure and record counts are verifiable against the pipeline scripts.` },
              { n: '03', title: 'Computational agreement', body: result ? `The browser recalculates the baseline (40/40/20, IEO) for all ${sa2s?.length ?? '...'} eligible SA2s. Maximum absolute difference from the Python baseline: ${result.maxDiff.toFixed(4)} score points. Failures above a 1.0-point tolerance: ${result.failures}. This confirms the browser reproduces the Python calculation. It does not independently validate the model's real-world meaning.` : 'Awaiting data...' },
              { n: '04', title: 'Model sensitivity', body: `Eight weight configurations were tested using the Python pipeline. The 58 SA2s consistently in the top two deciles across all eight configurations are not an artefact of any single weighting choice. Roxburgh Park North was in the top two deciles across all 8 configurations (high_priority_count = 8).` },
            ].map((item, ii) => (
              <div key={item.n} style={{ marginBottom: 32, paddingBottom: 32, borderBottom: `1px solid ${C.divL}`, animation: `fadeUp .5s ease ${ii * 0.12}s both` }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <span style={{ fontFamily: SM, fontSize: 11, color: C.inkMut, flexShrink: 0, marginTop: 2 }}>{item.n}</span>
                  <div>
                    <p style={{ fontFamily: SS, fontSize: 14, fontWeight: 700, color: C.ink, margin: '0 0 10px' }}>{item.title}</p>
                    <p style={{ fontFamily: SS, fontSize: 13, lineHeight: 1.75, color: C.inkSec, margin: 0 }}>{item.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <p style={{ fontFamily: SS, fontSize: 12, fontWeight: 600, color: C.inkSec, margin: '0 0 4px' }}>Residual plot: browser minus Python (IEO baseline, 40/40/20)</p>
            <p style={{ fontFamily: SS, fontSize: 11, color: C.inkMut, margin: '0 0 12px' }}>Each dot is one SA2. The dashed line marks zero difference. All deviations should be small.</p>
            {residualOpt ? (
              <div style={{ background: C.cool, border: `1px solid ${C.divL}`, padding: '16px 12px 8px' }}>
                <ReactECharts option={residualOpt} style={{ height: 280 }} />
                <p style={{ fontFamily: SS, fontSize: 11, color: C.inkMut, margin: '8px 0 0', borderTop: `1px solid ${C.divL}`, paddingTop: 8 }}>
                  {result ? `Max absolute difference: ${result.maxDiff.toFixed(4)} points. Failures (tolerance 1.0): ${result.failures} of ${sa2s?.length ?? '...'}.` : 'Loading...'}
                </p>
              </div>
            ) : (
              <div style={{ height: 280, background: C.cool, border: `1px solid ${C.divL}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ fontFamily: SS, fontSize: 13, color: C.inkMut }}>Loading validation data...</p>
              </div>
            )}
            <div style={{ background: C.coolD, padding: '14px 18px', marginTop: 16 }}>
              <p style={{ fontFamily: SS, fontSize: 13, lineHeight: 1.7, color: C.inkSec, margin: 0 }}>
                Computational agreement confirms that the browser reproduces the Python calculation. It does not establish that the opportunity score measures real-world unmet demand. The score is derived from proxy indicators under a composite model; its validity rests on those design decisions, not on whether the arithmetic reproduces correctly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Ch6: Reference ────────────────────────────────────────────────────────────
function ReferenceChapter() {
  const [openSrc, setOpenSrc] = useState<string | null>(null)
  const [openWs, setOpenWs] = useState<string | null>(null)
  const limRef = useRef<HTMLDivElement>(null)
  const limVis = useVisible(limRef)
  const wsSecRef = useRef<HTMLDivElement>(null)
  const wsSecVis = useVisible(wsSecRef)

  const FOREST     = '#1B3D2F'
  const FOREST_MID = '#2D5A44'
  const FOREST_MUT = '#6A9A82'
  const FOREST_TEXT = '#F0F7F4'
  const FOREST_SUB = '#8FB0A0'

  const AREAS = [
    {
      title: 'Participation in Australia',
      desc: 'Two national sources describe cricket participation. They are used for context and trend analysis only; neither contributes to the opportunity score.',
      sources: [
        {
          id: 'ca',
          name: 'Cricket Australia Annual Census',
          publisher: 'Cricket Australia',
          period: '2019–20 to 2025–26',
          purpose: 'Annual registered participation counts across all CA programmes and competitions. Used to establish national participation trends and context for the Victorian analysis.',
          link: 'https://www.cricket.com.au/',
          linkLabel: 'cricket.com.au',
          vars: 'Total registered participants per season across club cricket, representative competitions, school competitions, indoor cricket and Woolworths Cricket Blast.',
          extract: 'Annual report releases and official press releases. Seasons 2019–20 through 2022–23 from primary CA publications. Seasons 2023–24 and 2024–25 from secondary wire reporting. Season 2025–26 from the FY26 Annual Report.',
          xform: 'Used as reported counts. No transformation applied.',
          limits: 'Counts registrations, not unique individuals. A person enrolled in multiple programmes contributes multiple registrations. Programme scope and definition may have changed between releases. The 2025–26 total is described by Cricket Australia as an all-time registered high; the 2019–20 figure of 709,957 is higher. This discrepancy is unresolved.',
        },
        {
          id: 'ausplay',
          name: 'AusPlay Participation Survey',
          publisher: 'Sport Australia',
          period: '2022–23 and 2023–24',
          purpose: 'Survey-estimated participation rates and demographic profiles. Provides context on the age and gender distribution of cricket participation that registration counts alone cannot supply.',
          link: 'https://www.sportaus.gov.au/',
          linkLabel: 'sportaus.gov.au',
          vars: 'Estimated participants by sport, age group, gender and state. Victorian and national estimates extracted for cricket.',
          extract: 'Published AusPlay reports for each reference period.',
          xform: 'No transformation applied. Estimates used as published.',
          limits: 'Sport Australia changed its methodology in July 2023, switching from computer-assisted telephone interviewing to an opt-in online panel. Response volume increased from approximately 18,000 to 75,000 per year. The opt-in design means people who chose to join a research panel are over-represented. Pre-2023 and post-2023 estimates are not directly comparable. CricketAtlas treats them as separate series and does not combine them.',
        },
      ],
    },
    {
      title: 'Understanding Victorian communities',
      desc: 'Three ABS datasets provide the population, geographic and socioeconomic information used to characterise every statistical area in Victoria.',
      sources: [
        {
          id: 'census',
          name: 'ABS Census of Population and Housing',
          publisher: 'Australian Bureau of Statistics',
          period: '2021',
          purpose: 'Population counts by single year of age and total persons per SA2. Used to calculate the youth population share (ages 5 to 17) for each community unit in the Atlas.',
          link: 'https://www.abs.gov.au/census',
          linkLabel: 'abs.gov.au/census',
          vars: 'Population by single year of age (B04 table) and total usual residents per SA2 (B01 table).',
          extract: 'ABS Census TableBuilder and DataPacks. Extracted at SA2 level for Victoria.',
          xform: 'Youth share = population aged 5 to 17 / total population per SA2. Normalised to a 0 to 1 scale across the 516 eligible Victorian SA2s.',
          limits: '2021 snapshot. High-growth outer-urban corridors may have higher youth populations than the Census records. Youth share cannot distinguish between different ages of youth or different family structures. It is a population proxy, not a measure of demand.',
        },
        {
          id: 'seifa',
          name: 'ABS SEIFA 2021',
          publisher: 'Australian Bureau of Statistics',
          period: '2021',
          purpose: 'Socioeconomic disadvantage and educational attainment indices per SA2. The Atlas uses IRSD (Index of Relative Socio-economic Disadvantage) in the browser model and IEO (Index of Education and Occupation) in the Python pipeline baseline.',
          link: 'https://www.abs.gov.au/statistics/people/people-and-communities/socio-economic-indexes-areas-seifa-australia/latest-release',
          linkLabel: 'abs.gov.au/seifa',
          vars: 'IRSD decile, IEO decile and their underlying scores per SA2.',
          extract: 'ABS SEIFA 2021 release, joined to SA2 boundaries by SA2 code.',
          xform: 'Decile scores inverted so that greater disadvantage produces a higher opportunity indicator. Normalised to a 0 to 1 scale across the 516 eligible Victorian SA2s and stored as inv_irsd_norm and inv_ieo_norm in the Atlas export.',
          limits: 'SEIFA is an area-level index. It describes the socioeconomic character of an area, not individual households within it. Using SEIFA as a proxy for financial barriers to participation assumes a relationship between area disadvantage and participation barriers that has not been directly tested in this project.',
        },
        {
          id: 'asgs',
          name: 'ABS Australian Statistical Geography Standard Edition 3',
          publisher: 'Australian Bureau of Statistics',
          period: '2021',
          purpose: 'SA2 boundary polygons defining the spatial frame for all Atlas calculations. Victoria has 528 SA2s. Twelve were removed for having fewer than 100 total residents, leaving 516 in the analysis.',
          link: 'https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs-edition-3',
          linkLabel: 'abs.gov.au/asgs',
          vars: 'SA2 boundary polygons, SA2 codes and SA2 names. Administrative boundary set, Edition 3 (2021 release).',
          extract: 'GeoJSON and Shapefile formats. Projected to GDA2020 / MGA Zone 55 for distance calculations.',
          xform: 'Filtered to Victoria. SA2s with total population below 100 removed. Geographic centroids computed for each retained SA2.',
          limits: 'SA2 centroids are administrative midpoints, not weighted population centres. The distance from an SA2 centroid to the nearest facility is a systematic approximation. It may overstate or understate proximity for residents at the edges of large or irregularly shaped SA2s.',
        },
      ],
    },
    {
      title: 'Mapping cricket facilities',
      desc: 'Two facility datasets are combined and deduplicated to produce a canonical set of cricket facility records across Victoria.',
      sources: [
        {
          id: 'datavic',
          name: 'DataVic Sport and Recreation Facilities',
          publisher: 'Victorian Government (DJSIR)',
          period: '2022–23',
          purpose: 'Primary facility source. After filtering to cricket-related facilities and entity resolution against OSM records, 3,917 canonical cricket facility records were produced for use in the Atlas.',
          link: 'https://www.data.vic.gov.au/',
          linkLabel: 'data.vic.gov.au',
          vars: 'Facility name, type, address and coordinates. Filtered to records classified as cricket-related facilities.',
          extract: 'DataVic open data platform. Filtered in scripts/pipeline/03_facilities.py.',
          xform: 'Matched against OSM records using a 50-metre haversine threshold. Where a DataVic record and an OSM record describe the same location, the DataVic record is retained as the canonical entry and the OSM record is marked as superseded. 131 OSM records were superseded in this process.',
          limits: 'May not include school ovals, privately managed grounds, facilities not registered with the Victorian government or facilities opened or closed after the reference period. The 50-metre matching threshold is a methodological parameter set by the project, not an independently established standard.',
        },
        {
          id: 'osm',
          name: 'OpenStreetMap',
          publisher: 'OpenStreetMap Foundation',
          period: '2023',
          purpose: 'Supplementary facility source used to identify cricket facilities not covered by DataVic. Extracted using the Overpass API for sport=cricket and leisure=pitch features across Victoria.',
          link: 'https://www.openstreetmap.org/',
          linkLabel: 'openstreetmap.org',
          vars: 'Node and way geometries tagged with sport=cricket or leisure=pitch from the OSM Victoria extract.',
          extract: 'Overpass API query. Executed in scripts/pipeline/03_facilities.py.',
          xform: 'OSM records within 50 metres of a DataVic record are classified as duplicates and superseded. 131 OSM records were superseded. The remaining OSM records are merged into the canonical facility set.',
          limits: 'OSM contributions are volunteer-maintained. Coverage varies by region and is generally better in metropolitan areas. An absent OSM record does not confirm the absence of a facility.',
        },
      ],
    },
  ]

  const WORKSTREAMS = [
    {
      id: 'ws-participation',
      title: 'National participation records',
      summary: 'Registration counts and survey estimates are treated as separate, non-comparable series and are never combined.',
      detail: 'Cricket Australia annual census counts are used as published. They are not adjusted for double-counting, programme overlap or definition changes between seasons. AusPlay estimates are extracted by age group and gender. The two series answer different questions: registered counts describe programme enrolment; AusPlay estimates describe self-reported sport participation. Presenting them alongside each other is valid; treating one as a cross-check on the other is not.',
    },
    {
      id: 'ws-geography',
      title: 'Victorian community geography',
      summary: 'Census, SEIFA and ASGS data are joined at SA2 level to characterise each Victorian community unit.',
      detail: 'ABS data are joined by SA2 code. Youth share is computed from Census population counts. IRSD and IEO deciles from SEIFA are inverted and normalised. SA2 centroids are calculated from the boundary polygons. All values are stored in a single row per SA2 in the processed data export (data/processed/vic_opportunity_atlas_v2.json).',
    },
    {
      id: 'ws-facilities',
      title: 'Cricket facility matching',
      summary: 'DataVic and OSM facility records are merged and deduplicated using a 50-metre haversine threshold.',
      detail: 'Each DataVic and OSM record is compared by geographic distance. Pairs within 50 metres are classified as duplicates. The DataVic record is retained; the OSM record is superseded. The deduplication threshold is set in scripts/pipeline/03_facilities.py and was selected after inspecting the distribution of pairwise distances, confirmed by manual review of a sample of matched pairs. After deduplication, the nearest canonical facility to each SA2 centroid is found by haversine distance, producing the inv_facility_norm indicator.',
    },
    {
      id: 'ws-scoring',
      title: 'Indicator construction and composite scoring',
      summary: 'Three normalised indicators are combined as a weighted average and rescaled to 0 to 100 across 516 Victorian SA2s.',
      detail: 'Youth share, inv_facility_norm and the SEIFA indicator are each normalised to a 0 to 1 scale. The composite score is computed as a weighted average with baseline weights of 40% youth share, 40% facility access and 20% socioeconomic index. The raw score is then min-max rescaled to 0 to 100 within the 516 eligible Victorian SA2s. Eight weight configurations were tested in the Python pipeline. SA2s consistently scoring in the top two deciles across all eight configurations are flagged as high priority. The browser model uses IRSD; the Python baseline uses IEO.',
    },
  ]

  const LIMITS = [
    {
      q: 'What do we observe?',
      a: 'Registered participant counts as reported by Cricket Australia. Geographic boundaries as defined by the ABS. Population counts from the 2021 Census. Facility locations as recorded by DataVic and OpenStreetMap contributors. These are real data points with known provenance and are the most reliable inputs in the project.',
    },
    {
      q: 'What do we estimate?',
      a: 'AusPlay participation rates are survey estimates, not observed counts. Each carries sampling uncertainty not shown in the published figures. The opportunity score is a model output, not an observation. It reflects how three normalised indicators relate to each other across 516 SA2s. Population figures outside the 2021 Census reference period are estimates.',
    },
    {
      q: 'What do we assume?',
      a: 'That ages 5 to 17 is the appropriate population window for cricket recruitment. That SA2 centroids are acceptable geographic anchors for proximity calculations. That a 50-metre matching threshold appropriately distinguishes duplicate from distinct facility records. That equal initial weighting of IRSD decile bands is a reasonable baseline. These are methodological decisions, not independently verified facts.',
    },
    {
      q: 'What remains unknown?',
      a: 'Whether communities with high opportunity scores have genuine unmet demand for cricket. Greater youth population, socioeconomic disadvantage and fewer recorded facilities do not independently establish unmet demand. What the actual utilisation and capacity of identified facilities is. What specific barriers beyond geography and recorded socioeconomic indices operate in particular communities.',
    },
  ]

  return (
    <div style={{ background: C.white, minHeight: 'calc(100vh - 104px)' }}>

      {/* 1. Editorial opening */}
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '64px 48px 0' }}>
        <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.em, margin: '0 0 20px' }}>CHAPTER 06</p>
        <h2 style={{ fontFamily: SR, fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 600, color: C.ink, margin: '0 0 20px', lineHeight: 1.1 }}>
          Research sources and methodology
        </h2>
        <p style={{ fontFamily: SS, fontSize: 15, lineHeight: 1.85, color: C.inkSec, margin: 0, maxWidth: 680 }}>
          Seven publicly accessible datasets underpin CricketAtlas. This chapter records what each dataset contains, how it was prepared and where its usefulness ends.
        </p>
      </div>

      {/* 2. Source register */}
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '56px 48px 0' }}>
        {AREAS.map((area, ai) => (
          <div key={area.title} style={{ marginBottom: ai < AREAS.length - 1 ? 52 : 0 }}>
            <div style={{ borderTop: `2px solid ${C.ink}`, paddingTop: 20, marginBottom: 4 }}>
              <h3 style={{ fontFamily: SR, fontSize: 21, fontWeight: 600, color: C.ink, margin: '0 0 6px' }}>{area.title}</h3>
              <p style={{ fontFamily: SS, fontSize: 14, color: C.inkSec, margin: 0, lineHeight: 1.6 }}>{area.desc}</p>
            </div>

            {area.sources.map(src => (
              <div key={src.id} className="bd-src-card" style={{ borderTop: `1px solid ${C.divL}`, paddingTop: 20, paddingBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 7, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: SR, fontSize: 17, fontWeight: 700, color: C.ink }}>{src.name}</span>
                  <span style={{ fontFamily: SS, fontSize: 12, color: C.inkMut }}>{src.publisher} · {src.period}</span>
                </div>
                <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.75, color: C.inkSec, margin: '0 0 12px', maxWidth: 640 }}>{src.purpose}</p>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  <a href={src.link} target="_blank" rel="noopener noreferrer"
                    style={{ fontFamily: SS, fontSize: 12, fontWeight: 600, color: C.em, textDecoration: 'none' }}>
                    {src.linkLabel} ↗
                  </a>
                  <button
                    onClick={() => setOpenSrc(openSrc === src.id ? null : src.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: SS, fontSize: 12, color: C.inkMut, padding: 0 }}>
                    {openSrc === src.id ? 'Hide details ↑' : 'Show details ↓'}
                  </button>
                </div>

                <div style={{ maxHeight: openSrc === src.id ? '640px' : '0', overflow: 'hidden', transition: 'max-height .4s cubic-bezier(.4,0,.2,1)', opacity: openSrc === src.id ? 1 : 0 }}>
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.divL}`, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 40px' }}>
                    {[
                      { label: 'Variables used', text: src.vars },
                      { label: 'Extraction', text: src.extract },
                      { label: 'Transformations', text: src.xform },
                      { label: 'Limitations', text: src.limits },
                    ].map(d => (
                      <div key={d.label} style={{ marginBottom: 16 }}>
                        <p style={{ fontFamily: SS, fontSize: 11, fontWeight: 700, color: C.inkMut, letterSpacing: '.04em', margin: '0 0 4px', textTransform: 'uppercase' as const }}>{d.label}</p>
                        <p style={{ fontFamily: SS, fontSize: 13, lineHeight: 1.7, color: C.inkSec, margin: 0 }}>{d.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* 3. Research preparation */}
      <div style={{ background: C.cool, margin: '56px 0 0', padding: '52px 0' }}>
        <div ref={wsSecRef} style={{ maxWidth: 920, margin: '0 auto', padding: '0 48px', transition: 'opacity .6s ease, transform .6s ease', opacity: wsSecVis ? 1 : 0, transform: wsSecVis ? 'none' : 'translateY(16px)' }}>
          <h3 style={{ fontFamily: SR, fontSize: 24, fontWeight: 600, color: C.ink, margin: '0 0 6px' }}>From source data to analytical output</h3>
          <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.75, color: C.inkSec, margin: '0 0 32px', maxWidth: 680 }}>
            CricketAtlas operates across four research workstreams. Each applies different methods to its sources.
          </p>

          {WORKSTREAMS.map(ws => (
            <div key={ws.id} className="bd-ws-row" style={{ borderTop: `1px solid ${C.divL}`, paddingTop: 18, paddingBottom: 18 }}>
              <div style={{ marginBottom: 6 }}>
                <span style={{ fontFamily: SR, fontSize: 16, fontWeight: 700, color: C.ink }}>{ws.title}</span>
              </div>
              <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.7, color: C.inkSec, margin: '0 0 8px' }}>{ws.summary}</p>
              <button
                onClick={() => setOpenWs(openWs === ws.id ? null : ws.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: SS, fontSize: 12, color: C.inkMut, padding: 0 }}>
                {openWs === ws.id ? 'Hide detail ↑' : 'Show detail ↓'}
              </button>
              <div style={{ maxHeight: openWs === ws.id ? '320px' : '0', overflow: 'hidden', transition: 'max-height .4s cubic-bezier(.4,0,.2,1)', opacity: openWs === ws.id ? 1 : 0 }}>
                <p style={{ fontFamily: SS, fontSize: 13, lineHeight: 1.75, color: C.inkSec, margin: '12px 0 0', maxWidth: 680, paddingTop: 12, borderTop: `1px solid ${C.divL}` }}>{ws.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Where the evidence ends */}
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '56px 48px 0' }}>
        <h3 style={{ fontFamily: SR, fontSize: 24, fontWeight: 600, color: C.ink, margin: '0 0 6px' }}>Where the evidence ends</h3>
        <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.75, color: C.inkSec, margin: '0 0 36px', maxWidth: 680 }}>
          Not all claims in CricketAtlas have the same evidential standing. The following section distinguishes observations, estimates, working assumptions and open questions.
        </p>

        <div ref={limRef} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 48px', transition: 'opacity .65s ease, transform .65s ease', opacity: limVis ? 1 : 0, transform: limVis ? 'none' : 'translateY(20px)' }}>
          {LIMITS.map((lim, i) => (
            <div key={i} style={{ marginBottom: 32 }}>
              <div className="bd-limit-card" style={{ borderTop: `2px solid ${i === 0 ? C.em : C.inkMut}`, paddingTop: 16 }}>
                <p style={{ fontFamily: SR, fontSize: 16, fontWeight: 700, color: C.ink, margin: '0 0 10px', lineHeight: 1.3 }}>{lim.q}</p>
                <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.75, color: C.inkSec, margin: 0 }}>{lim.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Conclusion */}
      <div style={{ background: FOREST, margin: '56px 0 0', padding: '64px 0' }}>
        <div style={{ maxWidth: 920, margin: '0 auto', padding: '0 48px' }}>

          {/* Two-column: prose + module nav */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '48px 72px', marginBottom: 52 }}>

            {/* Left: direct closing statement */}
            <div>
              <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.12em', color: FOREST_MUT, margin: '0 0 20px' }}>ABOUT THIS RESEARCH</p>
              <p style={{ fontFamily: SR, fontSize: 'clamp(17px, 2.2vw, 21px)', fontWeight: 400, color: FOREST_TEXT, lineHeight: 1.6, margin: '0 0 18px' }}>
                Seven public datasets. 516 Victorian communities. One attempt to map where community cricket could grow next.
              </p>
              <p style={{ fontFamily: SS, fontSize: 14, lineHeight: 1.8, color: FOREST_SUB, margin: 0 }}>
                The numbers point to patterns. They cannot replace talking to the communities themselves. CricketAtlas identifies questions worth asking, not answers that substitute for local knowledge.
              </p>
            </div>

            {/* Right: numbered editorial module links */}
            <div>
              <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.12em', color: FOREST_MUT, margin: '0 0 4px' }}>EXPLORE THE MODULES</p>
              {[
                { n: '01', label: 'Participation Records', desc: 'Registered counts and survey estimates', href: '#/participation' },
                { n: '02', label: 'Participation Explorer', desc: 'Demographic breakdowns by age and gender', href: '#/explorer' },
                { n: '03', label: 'Opportunity Atlas', desc: 'Victorian community opportunity model', href: '#/atlas' },
                { n: '04', label: 'Behind the Data', desc: 'Sources, methods and limitations', href: '#/behind-the-data' },
              ].map(l => (
                <a key={l.n} href={l.href}
                  style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0', borderTop: `1px solid ${FOREST_MID}`, textDecoration: 'none', transition: 'opacity .18s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.opacity = '.65' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.opacity = '1' }}>
                  <span style={{ fontFamily: SM, fontSize: 10, color: FOREST_MUT, flexShrink: 0, width: 20 }}>{l.n}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontFamily: SS, fontSize: 13, fontWeight: 600, color: '#A8D5BC', margin: '0 0 1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.label}</p>
                    <p style={{ fontFamily: SS, fontSize: 11, color: FOREST_MUT, margin: 0, lineHeight: 1.3 }}>{l.desc}</p>
                  </div>
                  <span style={{ fontFamily: SM, fontSize: 11, color: FOREST_MUT, flexShrink: 0 }}>→</span>
                </a>
              ))}
              <div style={{ borderTop: `1px solid ${FOREST_MID}` }} />
            </div>
          </div>

          {/* Bottom: contact + wordmark */}
          <div style={{ paddingTop: 28, borderTop: `1px solid ${FOREST_MID}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.12em', color: FOREST_MUT, margin: '0 0 8px' }}>GET IN TOUCH</p>
              <a href="mailto:emmanuelmartin772023@gmail.com" className="bd-contact" style={{ fontFamily: SS, fontSize: 15, fontWeight: 500, color: '#A8D5BC' }}>
                emmanuelmartin772023@gmail.com
              </a>
            </div>
            <div style={{ textAlign: 'right', paddingBottom: 2 }}>
              <p style={{ fontFamily: SR, fontSize: 14, fontStyle: 'italic', color: FOREST_TEXT, margin: '0 0 3px', opacity: .6 }}>CricketAtlas</p>
              <p style={{ fontFamily: SM, fontSize: 9, letterSpacing: '.1em', color: FOREST_MUT, margin: 0 }}>COMMUNITY CRICKET GROWTH INTELLIGENCE</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
type NavState = { cur: number; pending: number; phase: 'idle' | 'exit' | 'enter'; dir: 'forward' | 'back' }

export default function BehindTheDataPage() {
  const [params, setParams] = useSearchParams()
  const { sa2s } = useOpportunityData()
  const initIdx = Math.max(0, CHAPTERS.findIndex(c => c.id === (params.get('chapter') ?? 'intro')))
  const [nav, setNav] = useState<NavState>({ cur: initIdx, pending: initIdx, phase: 'idle', dir: 'forward' })
  const navRef = useRef(nav)
  navRef.current = nav
  const pref = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion:reduce)').matches, [])

  const goto = useCallback((to: number) => {
    const n = navRef.current
    if (n.phase !== 'idle' || to < 0 || to >= CHAPTERS.length || to === n.cur) return
    const dir = to > n.cur ? 'forward' : 'back'
    if (pref) { setNav({ cur: to, pending: to, phase: 'idle', dir }); setParams({ chapter: CHAPTERS[to].id }); window.scrollTo({ top: 0 }); return }
    setNav({ cur: n.cur, pending: to, phase: 'exit', dir })
    setTimeout(() => { window.scrollTo({ top: 0 }); setNav({ cur: to, pending: to, phase: 'enter', dir }); setParams(p => { const q = new URLSearchParams(p); q.set('chapter', CHAPTERS[to].id); return q }) }, PHASE)
    setTimeout(() => setNav(s => s.phase === 'enter' ? { ...s, phase: 'idle' } : s), PHASE * 2)
  }, [pref, setParams])

  const touch = useRef({ x: 0, y: 0 })
  const anim = nav.phase === 'idle' ? 'none' : nav.phase === 'exit' ? (nav.dir === 'forward' ? `eL ${PHASE}ms ease forwards` : `eR ${PHASE}ms ease forwards`) : (nav.dir === 'forward' ? `iR ${PHASE}ms ease forwards` : `iL ${PHASE}ms ease forwards`)

  useEffect(() => {
    const kh = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') goto(navRef.current.cur+1); if (e.key === 'ArrowLeft') goto(navRef.current.cur-1) }
    window.addEventListener('keydown', kh)
    return () => window.removeEventListener('keydown', kh)
  }, [goto])

  const chapters = [
    <IntroChapter goto={goto} />,
    <ParticipationChapter />,
    <SurveyChapter />,
    <GeographyChapter />,
    <ScoringChapter sa2s={sa2s} />,
    <ValidationChapter sa2s={sa2s} />,
    <ReferenceChapter />,
  ]

  return (
    <>
      <Styles />
      <ChapterNav cur={nav.cur} total={CHAPTERS.length} label={CHAPTERS[nav.cur].label} prev={() => goto(nav.cur-1)} next={() => goto(nav.cur+1)} goto={goto} />
      {nav.cur > 0 && (
        <button className="sa sa-prev" onClick={() => goto(nav.cur - 1)} aria-label={`Previous: ${CHAPTERS[nav.cur - 1].label}`}
          style={{ position: 'fixed', left: 16, top: '50vh', transform: 'translateY(-50%)', zIndex: 25 }}>
          <div className="sa-circle">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 5L7 10L12 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <span className="sa-label sa-label-prev">
            <span style={{ fontFamily: SM, fontSize: 9, color: C.textMut, display: 'block', marginBottom: 2 }}>{String(nav.cur).padStart(2,'0')}</span>
            <span style={{ fontFamily: SS, fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: C.textSec }}>{CHAPTERS[nav.cur - 1].short.toUpperCase()}</span>
          </span>
        </button>
      )}
      {nav.cur < CHAPTERS.length - 1 && (
        <button className="sa sa-next" onClick={() => goto(nav.cur + 1)} aria-label={`Next: ${CHAPTERS[nav.cur + 1].label}`}
          style={{ position: 'fixed', right: 16, top: '50vh', transform: 'translateY(-50%)', zIndex: 25, flexDirection: 'row-reverse' }}>
          <div className="sa-circle">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M8 5L13 10L8 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <span className="sa-label sa-label-next">
            <span style={{ fontFamily: SM, fontSize: 9, color: C.textMut, display: 'block', marginBottom: 2 }}>{String(nav.cur + 2).padStart(2,'0')}</span>
            <span style={{ fontFamily: SS, fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: C.em }}>{CHAPTERS[nav.cur + 1].short.toUpperCase()}</span>
          </span>
        </button>
      )}
      <div
        style={{ paddingTop: 48, animation: anim }}
        onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
        onTouchEnd={e => {
          const dx = e.changedTouches[0].clientX - touch.current.x
          const dy = e.changedTouches[0].clientY - touch.current.y
          if (Math.abs(dx) > Math.abs(dy)*1.5 && Math.abs(dx) > 55 && !(e.target as Element).closest('.noswipe,input')) {
            if (dx < 0) goto(navRef.current.cur+1); else goto(navRef.current.cur-1)
          }
        }}
      >
        {chapters[nav.cur]}
      </div>
    </>
  )
}
