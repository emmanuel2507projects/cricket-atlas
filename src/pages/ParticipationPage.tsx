// ═══════════════════════════════════════════════════════════════════════════════
// ParticipationPage.tsx — CricketAtlas
// Direction D v2 — Production implementation
// ═══════════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import ReactECharts from 'echarts-for-react'

import { ChevronDown } from 'lucide-react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useParticipationData } from '../hooks/useParticipationData'
import {
  calculateGap,
  calculateRequiredRate,
  projectGrowth,
  GAP_FROM_2024_25,
  SIM_BASELINE,
  PARTICIPATION_TARGET,
} from '../utils/participationCalculations'
import type { ParticipationRecord, WomenGirlsRecord, ProgrammeRecord } from '../types'

// ── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  // ── Backgrounds ─────────────────────────────────────────────────────────
  bg:            '#F5F3ED',    // warm ivory (editorial light base)
  bgWarm:        '#EDE9DF',    // warm stone (section alternates)
  bgChampagne:   '#EDE9DF',    // compat alias
  bgEucalyptus:  '#EDE9DF',    // junior section warm stone
  bgForest:      '#141914',    // forest charcoal (dark sections)
  bgSurface:     '#20271F',    // elevated dark surface
  bgLavender:    '#F5F3ED',    // women section
  bgArchive:     '#EDE9DF',    // methodology appendix
  // ── Typography ──────────────────────────────────────────────────────────
  textPrimary:   '#20251F',    // primary charcoal
  textSecondary: '#4A4A45',    // warm neutral mid
  textMuted:     '#626960',    // muted grey
  textInverse:   '#F5F3ED',    // warm ivory on dark
  // ── Brand / data ────────────────────────────────────────────────────────
  brandGreen:    '#5FAD82',    // muted eucalyptus (analytical accent)
  brandDark:     '#20251F',
  blue:          '#5FAD82',    // muted eucalyptus
  gold:          '#C4AA72',    // heritage gold (dark surfaces)
  goldLight:     '#806A3D',    // antique bronze (light surfaces / eyebrow labels)
  teal:          '#5FAD82',    // muted eucalyptus (interactive states)
  amber:         '#A0563C',    // burnt terracotta (COVID, decline)
  emerald:       '#5FAD82',
  indigo:        '#5FAD82',
  terra:         '#A0563C',
  sage:          '#86A497',    // secondary sage
  // ── UI ──────────────────────────────────────────────────────────────────
  border:        'rgba(245,243,237,0.15)',
  borderLine:    'rgba(32,37,31,0.07)',
  fontSans:      "'Inter', system-ui, sans-serif",
  fontSerif:     "'Newsreader', Georgia, serif",
} as const

// ── Trends story local design tokens (white-surface editorial) ──────────────
const T = {
  bgDark:   '#151917',   // charcoal narrative header
  bgWhite:  '#FFFFFF',   // main analytical surface
  bgSubtle: '#F1F2F1',   // subtle neutral surface
  textPrim: '#171A18',   // primary text on light
  textSec:  '#59605B',   // secondary text on light
  textDark: '#D0D6D1',   // secondary text on dark
  green:    '#34664E',   // primary analytical green
  brass:    '#CDB47D',   // brass brand accent
  terra:    '#A05A42',   // negative / pandemic
  divLight: '#D9DEDA',   // light divider
  divDark:  '#414A42',   // dark divider
} as const

const NAV_HEIGHT = 56   // matches Navigation.tsx h-14 (3.5rem at 16px base)

// ── Shared ECharts tooltip config ─────────────────────────────────────────────
const tooltipBase = {
  backgroundColor: '#1D2320',
  borderColor: 'rgba(245,243,237,0.15)',
  borderWidth: 1,
  padding: [10, 14] as [number, number],
  textStyle: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#F5F3ED' },
  extraCssText: 'box-shadow:0 8px 24px rgba(0,0,0,0.45);border-radius:6px;',
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-AU')
}

function dedupBySeasonPreferPrimary(rows: ParticipationRecord[]): ParticipationRecord[] {
  const map = new Map<string, ParticipationRecord>()
  for (const row of rows) {
    const ex = map.get(row.season)
    if (!ex || (ex.source_quality !== 'primary' && row.source_quality === 'primary')) {
      map.set(row.season, row)
    }
  }
  return Array.from(map.values()).sort((a, b) => a.season_start_year - b.season_start_year)
}

function getBlastFirstSeen(rows: ProgrammeRecord[]): Map<string, ProgrammeRecord> {
  const map = new Map<string, ProgrammeRecord>()
  for (const r of rows.filter(r => r.metric === 'woolworths_cricket_blast')) {
    if (!map.has(r.season)) map.set(r.season, r)
  }
  return map
}

function symbolStyle(sq: string, isCovid: boolean, light?: boolean) {
  if (isCovid)                return { symbol: 'circle',  symbolSize: 11, itemStyle: { color: light ? T.terra  : '#A0563C', borderColor: light ? T.bgSubtle : '#FFFFFF', borderWidth: 2 } }
  if (sq === 'annual_report') return { symbol: 'diamond', symbolSize: 11, itemStyle: { color: light ? T.bgSubtle : '#fff', borderColor: light ? T.brass  : '#C4AA72', borderWidth: 2 } }
  if (sq === 'secondary')     return { symbol: 'circle',  symbolSize: 8,  itemStyle: { color: light ? T.bgSubtle : '#fff', borderColor: light ? T.green  : '#5FAD82', borderWidth: 2 } }
  return                             { symbol: 'circle',  symbolSize: 9,  itemStyle: { color: light ? T.green : '#5FAD82' } }
}

function sourceLabel(sq: string): string {
  const labels: Record<string, string> = {
    primary:      'Primary: cricket.com.au census',
    secondary:    'Secondary: press syndication',
    annual_report:'CA Annual Report (census article unconfirmed)',
  }
  return labels[sq] ?? sq
}

// ── Small shared components ───────────────────────────────────────────────────
function PillBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} style={{
      padding: '5px 14px', borderRadius: 20, fontSize: 11, fontWeight: 600,
      cursor: 'pointer', border: `1px solid ${active ? C.teal : C.border}`,
      background: active ? 'rgba(72,109,92,0.08)' : 'transparent',
      color: active ? C.teal : C.textMuted, fontFamily: C.fontSans, transition: 'all 0.15s',
    }}>
      {children}
    </button>
  )
}

function LegendDot({ type, color, label, light }: { type: 'dot' | 'ring' | 'diamond' | 'line'; color: string; label: string; light?: boolean }) {
  const ringBg = light ? T.bgSubtle : '#fff'
  const symbol = type === 'diamond'
    ? <span style={{ width: 10, height: 10, background: 'transparent', border: `2px solid ${color}`, transform: 'rotate(45deg)', display: 'inline-block', flexShrink: 0 }} />
    : type === 'ring'
    ? <span style={{ width: 10, height: 10, borderRadius: '50%', background: ringBg, border: `2px solid ${color}`, display: 'inline-block', flexShrink: 0 }} />
    : type === 'line'
    ? <span style={{ width: 24, height: 2.5, background: color, display: 'inline-block', borderRadius: 2, flexShrink: 0 }} />
    : <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, display: 'inline-block', flexShrink: 0 }} />
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: light ? T.textSec : 'rgba(245,243,237,0.52)' }}>
      {symbol}
      {label}
    </div>
  )
}

// ── Animated value hook for simulator counter ─────────────────────────────────
function useAnimatedValue(target: number, duration: number): number {
  const [display, setDisplay] = useState(target)
  const prevRef  = useRef(target)
  const frameRef = useRef<number>()

  useEffect(() => {
    if (duration === 0) { setDisplay(target); prevRef.current = target; return }
    const from = prevRef.current
    const startTime = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(from + (target - from) * eased))
      if (t < 1) frameRef.current = requestAnimationFrame(tick)
      else prevRef.current = target
    }
    frameRef.current = requestAnimationFrame(tick)
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current) }
  }, [target, duration])

  return display
}


// ── Editorial story index ─────────────────────────────────────────────────────
const STORIES = [
  {
    slug: 'trends',
    label: 'Participation trends',
    headline: 'Has Australian cricket recovered to pre-pandemic levels?',
    desc: 'Examining the national participation trajectory.',
    darkBg: true,
    visual: (
      <svg viewBox="0 0 200 100" style={{ width: '100%', height: '100%' }} aria-hidden="true">
        <rect fill="#141914" width="200" height="100" />
        <text x="8" y="13" fill="rgba(245,243,237,0.5)" fontSize="7.5" fontFamily="Inter, sans-serif">Registered participation</text>
        <text x="8" y="27" fill="rgba(196,170,114,0.9)" fontSize="10" fontFamily="Inter, sans-serif" fontWeight="bold">710k</text>
        <polyline points="20,12 52,86 84,62 116,43 148,33 176,30" fill="none" stroke="#C4AA72" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="20" cy="12" r="3" fill="#C4AA72" />
        <circle cx="176" cy="30" r="3" fill="#C4AA72" />
        <text x="8" y="97" fill="rgba(245,243,237,0.4)" fontSize="7.5" fontFamily="Inter, sans-serif">2019–20</text>
        <text x="145" y="97" fill="rgba(245,243,237,0.4)" fontSize="7.5" fontFamily="Inter, sans-serif">2024–25*</text>
        <text x="180" y="30" fill="rgba(245,243,237,0.75)" fontSize="9" fontFamily="Inter, sans-serif">670k</text>
      </svg>
    ),
  },
  {
    slug: 'junior',
    label: 'Junior cricket',
    headline: "Where will cricket's next generation come from?",
    desc: 'A closer look at participation in entry-level junior programmes.',
    darkBg: false,
    visual: (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <img src="/images/participation-junior-cricket.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(20,25,20,0.45) 0%, transparent 55%)' }} />
      </div>
    ),
  },
  {
    slug: 'women',
    label: "Women's cricket",
    headline: "How is women's participation changing?",
    desc: 'Investigating participation among women and girls.',
    darkBg: false,
    visual: (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <img src="/images/women_cricket_cover_tile.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
      </div>
    ),
  },
  {
    slug: 'target',
    label: '2027 target',
    headline: 'How far is cricket from its 2027 ambition?',
    desc: 'The remaining gap and what growth scenarios would look like.',
    darkBg: true,
    visual: (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <img src="/images/2027_target_cover_image.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
      </div>
    ),
  },
  {
    slug: 'findings',
    label: 'Analytical findings',
    headline: 'What do the participation figures actually tell us?',
    desc: 'Connecting national findings to local research questions.',
    darkBg: false,
    visual: (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <img src="/images/Community Cricket Beyond the Boundary.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(20,25,20,0.5) 0%, transparent 60%)' }} />
        <div style={{ position: 'absolute', bottom: 12, left: 16 }}>
          <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)', fontStyle: 'italic', margin: 0, fontFamily: 'Inter, sans-serif' }}>From national trends to local questions</p>
        </div>
      </div>
    ),
  },
  {
    slug: 'methodology',
    label: 'Methodology',
    headline: 'What actually counts as a cricket participant?',
    desc: 'Understanding the evidence, definitions and limitations.',
    darkBg: true,
    visual: (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <img src="/images/methodology_tile_mage.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
      </div>
    ),
  },
]

function StoryBreadcrumb({ story }: { story: string }) {
  return (
    <div style={{ background: T.bgDark, borderBottom: '1px solid rgba(255,255,255,0.09)' }}>
      <div style={{ overflowX: 'auto', scrollbarWidth: 'none' }}>
        <div style={{ padding: '0 clamp(20px,4vw,52px)', display: 'flex', alignItems: 'stretch', width: 'max-content' }}>
          <Link to="/participation" style={{
            fontSize: 11, fontWeight: 500, color: 'rgba(245,243,237,0.42)',
            textDecoration: 'none', fontFamily: C.fontSans,
            padding: '9px 16px 9px 0', marginRight: 8,
            borderRight: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', alignItems: 'center', whiteSpace: 'nowrap',
            letterSpacing: '0.01em',
          }}>
            ← All stories
          </Link>
          {STORIES.map(s => {
            const active = s.slug === story
            return (
              <Link key={s.slug} to={`/participation/${s.slug}`} style={{
                fontSize: 11, fontWeight: active ? 600 : 400,
                color: active ? '#FFFFFF' : 'rgba(245,243,237,0.48)',
                textDecoration: 'none', fontFamily: C.fontSans,
                padding: '9px 13px', whiteSpace: 'nowrap',
                display: 'flex', alignItems: 'center',
                borderBottom: `2px solid ${active ? T.brass : 'transparent'}`,
                marginBottom: -1,
                letterSpacing: active ? '0.01em' : '0',
              }}>
                {s.label}
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StoryNav({ story }: { story: string }) {
  const idx = STORIES.findIndex(s => s.slug === story)
  const prev = idx > 0 ? STORIES[idx - 1] : null
  const next = idx < STORIES.length - 1 ? STORIES[idx + 1] : null
  const lk = (active: boolean): React.CSSProperties => ({
    fontSize: 12, fontWeight: active ? 600 : 400,
    color: active ? 'rgba(245,243,237,0.72)' : 'rgba(245,243,237,0.35)',
    textDecoration: 'none', fontFamily: C.fontSans,
    letterSpacing: '0.01em',
  })
  return (
    <div style={{ background: T.bgDark, borderTop: '1px solid rgba(255,255,255,0.09)', padding: `14px clamp(20px,4vw,52px)` }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {prev
          ? <Link to={`/participation/${prev.slug}`} style={lk(true)}>← {prev.label}</Link>
          : <Link to="/participation" style={lk(false)}>← All stories</Link>
        }
        {next
          ? <Link to={`/participation/${next.slug}`} style={lk(true)}>{next.label} →</Link>
          : <Link to="/participation" style={lk(false)}>All stories →</Link>
        }
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function ParticipationPage() {
  const { story } = useParams<{ story?: string }>()
  const navigate = useNavigate()
  const storyIdx = story ? STORIES.findIndex(s => s.slug === story) : -1
  const prevStory = storyIdx > 0 ? STORIES[storyIdx - 1] : null
  const nextStory = storyIdx >= 0 && storyIdx < STORIES.length - 1 ? STORIES[storyIdx + 1] : null
  const { total, womenGirls, programmes, loading, error } = useParticipationData()

  // ── Processed data ────────────────────────────────────────────────────────
  const totalData = useMemo(
    () => (total ? dedupBySeasonPreferPrimary(total) : []),
    [total],
  )
  const seasons = useMemo(() => totalData.map(d => d.season), [totalData])

  const blastMap = useMemo(
    () => (programmes ? getBlastFirstSeen(programmes) : new Map<string, ProgrammeRecord>()),
    [programmes],
  )

  // Women & girls — broad era (connected line)
  const wgBroad = useMemo((): (WomenGirlsRecord | null)[] => {
    if (!womenGirls) return [null, null, null, null, null]
    const broadSeasons = ['2019-20', '2020-21', '2021-22', '2022-23', '2023-24']
    const map = new Map<string, WomenGirlsRecord>()
    for (const r of womenGirls.filter(r => r.women_girls_definition_era === 'broad')) {
      const ex = map.get(r.season)
      if (!ex || (ex.source_quality !== 'primary' && r.source_quality === 'primary')) {
        map.set(r.season, r)
      }
    }
    return broadSeasons.map(s => map.get(s) ?? null)
  }, [womenGirls])

  const wgNarrow2223 = useMemo(
    () => womenGirls?.find(r => r.women_girls_definition_era === 'narrow' && r.season === '2022-23') ?? null,
    [womenGirls],
  )

  // ── UI state ──────────────────────────────────────────────────────────────
  const [timelineView, setTimelineView]   = useState<'total' | 'growth'>('total')
  const [selectedIdx, setSelectedIdx]     = useState<number | null>(null)
  const [cmpFromSeason, setCmpFromSeason] = useState<string>('2019-20')
  const [cmpToSeason,   setCmpToSeason]   = useState<string>('2024-25')
  const [simRate, setSimRate]             = useState(1.3)
  const [targetView, setTargetView]       = useState<'gap' | 'projections'>('gap')
  const [juniorView, setJuniorView]       = useState<'counts' | 'indexed'>('counts')
  const [openAccordion, setOpenAccordion] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState('overview')
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isMobile, setIsMobile]           = useState(() => typeof window !== 'undefined' && window.innerWidth <= 768)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [showBackToTop, setShowBackToTop]   = useState(false)
  const [heroScrolled, setHeroScrolled]     = useState(false)
  const [hoveredIdx, setHoveredIdx]         = useState<number | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const h = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])

  // Scroll to top when navigating between stories
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [story])

  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth <= 768)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])

  // Scroll tracking: progress bar + back-to-top + hero indicator
  useEffect(() => {
    const onScroll = () => {
      const scrollY   = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(docHeight > 0 ? (scrollY / docHeight) * 100 : 0)
      setShowBackToTop(scrollY > 500)
      const heroEl = document.getElementById('overview')
      setHeroScrolled(heroEl ? scrollY > heroEl.offsetHeight * 0.7 : false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])


  // Scrollspy for section nav active state
  useEffect(() => {
    const ids = ['overview', 'timeline', 'junior', 'women', 'targets', 'closing', 'methodology']
    const obs = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveSection(e.target.id)
        }
      },
      { rootMargin: `-${NAV_HEIGHT + 46 + 32}px 0px -55% 0px`, threshold: 0 },
    )
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  // ── Derived recovery stats (D1) ─────────────────────────────────────────
  const prePandemicPeak  = useMemo(() => totalData.length ? Math.max(...totalData.map(d => d.value)) : 709_957, [totalData])
  const pandemicLow      = useMemo(() => totalData.length ? Math.min(...totalData.map(d => d.value)) : 539_424, [totalData])
  const latestTotalValue = useMemo(() => totalData.length ? totalData[totalData.length - 1].value : 669_642, [totalData])

  // ── Animation config ──────────────────────────────────────────────────────
  const anim = reducedMotion
    ? { animation: false }
    : { animation: true, animationDuration: 400, animationEasing: 'cubicOut' as const }

  // ── Simulator ─────────────────────────────────────────────────────────────
  const simProjected = projectGrowth(SIM_BASELINE, simRate / 100, 1)
  const simGap       = calculateGap(simProjected)
  const simVerdict   = simGap <= 0 ? 'achieved' : simGap <= 25_000 ? 'close' : 'miss'
  const animatedProjected = useAnimatedValue(simProjected, reducedMotion ? 0 : 320)

  const SIM_REQUIRED_RATE = calculateRequiredRate(SIM_BASELINE, PARTICIPATION_TARGET, 1)

  // ═══ TIMELINE CHART ═══════════════════════════════════════════════════════
  const timelineOption = useMemo(() => {
    if (!seasons.length) return {}

    if (timelineView === 'growth') {
      const gd = totalData.slice(1).map((d, i) => ({
        season: d.season,
        pct: parseFloat((((d.value - totalData[i].value) / totalData[i].value) * 100).toFixed(1)),
        covid: d.is_covid_affected || totalData[i].is_covid_affected,
        crossSource: d.source_quality !== 'primary' && totalData[i].source_quality !== 'primary' && d.source_quality !== totalData[i].source_quality,
      }))
      const hasCrossSource = gd.some(d => d.crossSource)
      const vals2 = gd.map(d => d.pct)
      const gdMin = Math.min(...vals2)
      const gdMax = Math.max(...vals2)
      const yMin2 = Math.floor((gdMin - 4) / 2) * 2
      const yMax2 = Math.ceil((gdMax + 4) / 2) * 2
      const latestGIdx = gd.length - 1
      return {
        ...anim,
        textStyle: { fontFamily: "'Inter', sans-serif" },
        grid: { left: 0, right: 0, top: 32, bottom: 0, containLabel: true },
        xAxis: { type: 'category', data: gd.map(d => d.season), axisLine: { lineStyle: { color: T.divLight } }, axisTick: { show: false }, axisLabel: { fontSize: 11, color: T.textSec } },
        yAxis: { type: 'value', min: yMin2, max: yMax2, axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: 'rgba(0,0,0,0.07)', type: 'dashed' as const } }, axisLabel: { fontSize: 11, color: T.textSec, formatter: (v: number) => `${v > 0 ? '+' : ''}${v}%` } },
        series: [{
          type: 'bar', barMaxWidth: 44,
          data: gd.map((d, i) => {
            const isNeg    = d.pct < 0
            const isLatest = i === latestGIdx
            const color    = d.covid ? T.terra : isLatest ? T.green : isNeg ? '#9BA8A0' : T.green
            const opacity  = d.crossSource ? 0.45 : ((!d.covid && !isLatest) ? 0.72 : 1)
            return {
              value: d.pct,
              itemStyle: { color, opacity, borderRadius: isNeg ? [0, 0, 3, 3] : [3, 3, 0, 0] },
              label: {
                show: true,
                position: isNeg ? 'bottom' as const : 'top' as const,
                distance: 4,
                formatter: () => `${d.pct > 0 ? '+' : ''}${d.pct.toFixed(1)}%`,
                fontSize: 10,
                fontWeight: 700,
                color: d.crossSource ? '#9BA8A0' : d.covid ? T.terra : isLatest ? T.green : T.textSec,
                fontFamily: "'Inter', sans-serif",
              },
            }
          }),
          markLine: { silent: true, symbol: 'none', data: [{ yAxis: 0 }], lineStyle: { color: 'rgba(23,26,24,0.18)', width: 1 }, label: { show: false } },
        }],
        tooltip: { trigger: 'axis', ...tooltipBase, formatter: (p: any[]) => `<strong>${p[0].axisValue}</strong><br/>${p[0].value > 0 ? '+' : ''}${p[0].value}% year-on-year` },
        // carry cross-source flag through for JSX note
        _hasCrossSource: hasCrossSource,
      } as any
    }

    // Total view — data-driven y-axis with direct labels
    const vals = totalData.map(d => d.value).filter(v => v != null) as number[]
    const dataMin = vals.length ? Math.min(...vals) : 500_000
    const dataMax = vals.length ? Math.max(...vals) : 730_000
    const pad = (dataMax - dataMin) * 0.14
    const yMin = Math.floor((dataMin - pad) / 10_000) * 10_000
    const yMax = Math.ceil((dataMax + pad) / 10_000) * 10_000

    const seriesA = totalData.map((d, i) => i <= 1 ? d.value : null)
    const seriesB = totalData.map((d, i) => {
      if (i < 1) return null
      const isFirst    = i === 1
      const isCovidLow = d.is_covid_affected && d.value === dataMin
      const isLatest   = i === totalData.length - 1
      const isSelected = i === selectedIdx
      const ss = symbolStyle(d.source_quality, d.is_covid_affected, true)

      const labelBlock = (isFirst || isCovidLow || isLatest) ? {
        label: {
          show: true,
          position: isCovidLow ? 'left' as const : 'top' as const,
          distance: isCovidLow ? 10 : 6,
          fontSize: 10,
          fontWeight: 600,
          fontFamily: "'Inter', sans-serif",
          color: isCovidLow ? T.terra : T.textPrim,
          formatter: isLatest
            ? () => `{season|${d.season}}\n{val|${Math.round(d.value).toLocaleString('en-AU')}}`
            : () => Math.round(d.value).toLocaleString('en-AU'),
          ...(isLatest ? {
            rich: {
              season: { fontSize: 9,  color: T.textSec,  fontFamily: "'Inter', sans-serif" },
              val:    { fontSize: 10, fontWeight: 700, color: T.textPrim, fontFamily: "'Inter', sans-serif" },
            },
          } : {}),
        },
      } : {}

      return {
        value: d.value,
        symbol: isSelected ? 'circle' : (ss.symbol ?? 'circle'),
        symbolSize: isSelected ? 14 : (ss.symbolSize ?? 9),
        itemStyle: isSelected
          ? { color: T.textPrim, borderColor: T.green, borderWidth: 3, shadowBlur: 6, shadowColor: 'rgba(52,100,78,0.20)' }
          : ss.itemStyle,
        ...labelBlock,
      }
    })

    return {
      ...anim,
      textStyle: { fontFamily: "'Inter', sans-serif" },
      grid: { left: 0, right: 90, top: 44, bottom: 0, containLabel: true },
      xAxis: {
        type: 'category', data: seasons, boundaryGap: false,
        axisLine: { lineStyle: { color: T.divLight } }, axisTick: { show: false },
        axisLabel: { fontSize: 11, color: T.textSec, interval: 0 },
        axisPointer: { type: 'line', lineStyle: { color: 'rgba(23,26,24,0.10)', type: 'solid' as const, width: 1 } },
      },
      yAxis: {
        type: 'value', min: yMin, max: yMax,
        axisLine: { show: false }, axisTick: { show: false },
        splitLine: { lineStyle: { color: 'rgba(0,0,0,0.07)', type: 'dashed' as const } },
        axisLabel: { fontSize: 11, color: T.textSec, formatter: (v: number) => `${(v / 1000).toFixed(0)}k` },
      },
      series: [
        { type: 'line', silent: true, z: 1, data: seriesA, lineStyle: { color: T.terra, width: 1.5, type: 'dashed' as const }, showSymbol: false },
        {
          type: 'line', z: 2, data: seriesB,
          lineStyle: { color: T.green, width: 2.5 },
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(52,100,78,0.08)' }, { offset: 1, color: 'rgba(52,100,78,0)' }] } },
          markArea: {
            silent: true,
            itemStyle: { color: 'rgba(160,90,66,0.04)' },
            data: [[{ xAxis: '2019-20' }, { xAxis: '2020-21' }]],
            label: { position: 'insideTop', formatter: 'COVID-19', fontSize: 10, color: T.terra },
          },
          markPoint: {
            silent: true,
            data: [{
              type: 'min',
              name: 'Pandemic low',
              label: {
                formatter: 'Pandemic low',
                color: T.terra,
                fontSize: 9,
                fontWeight: 700,
                fontFamily: "'Inter', sans-serif",
                position: 'bottom' as const,
                offset: [0, 8] as [number, number],
              },
              itemStyle: { color: 'transparent' },
              symbol: 'arrow',
              symbolSize: [10, 8] as [number, number],
              symbolRotate: 180,
              symbolOffset: [0, '50%'] as [number, string],
            }],
          },
          markLine: {
            silent: true, symbol: 'none',
            data: [{ yAxis: dataMax }],
            lineStyle: { color: T.terra, width: 1, type: 'dashed' as const, opacity: 0.35 },
            label: {
              show: true,
              formatter: `Pre-pandemic (${dataMax.toLocaleString('en-AU')})`,
              position: 'insideEndBottom' as const,
              fontSize: 9,
              color: T.terra,
              fontFamily: "'Inter', sans-serif",
              opacity: 0.65,
            },
          },
        },
      ],
      tooltip: {
        trigger: 'axis', ...tooltipBase,
        formatter: (params: any[]) => {
          const p = params.find((x: any) => x.seriesIndex === 1 && x.value != null)
          if (!p || p.value == null) return ''
          const row = totalData[p.dataIndex]
          if (!row) return ''
          const prev = p.dataIndex > 0 ? totalData[p.dataIndex - 1] : null
          const yoy = prev ? `${(((row.value - prev.value) / prev.value) * 100).toFixed(1)}%` : 'baseline'
          return `<strong>${p.axisValue}</strong><br/><span style="font-size:16px;font-weight:800;color:#5FAD82;font-variant-numeric:tabular-nums">${fmt(p.value)}</span><br/>YoY: ${yoy}<br/><small style="color:rgba(245,243,237,0.52)">${sourceLabel(row.source_quality)}</small>`
        },
      },
    }
  }, [totalData, seasons, timelineView, selectedIdx, anim])

  const handleTimelineClick = useCallback((params: any) => {
    if (params.seriesIndex !== 1 || params.value == null) return
    const clicked = params.dataIndex
    setSelectedIdx(prev => prev === clicked ? null : clicked)
    if (totalData[clicked]) setCmpFromSeason(totalData[clicked].season)
  }, [totalData])

  // ═══ JUNIOR CHART ═════════════════════════════════════════════════════════
  const blastSeasons = ['2019-20', '2020-21', '2021-22', '2022-23', '2023-24', '2024-25', '2025-26']
  const blastValues  = blastSeasons.map(s => blastMap.get(s)?.value ?? null)
  const blastBase    = blastValues[0] ?? 59_300

  const juniorOption = useMemo(() => {
    if (juniorView === 'indexed') {
      // Indexed dot plot: each season plotted at (value / baseline) * 100
      const data = blastSeasons.map((s, i) => {
        const v = blastValues[i]
        if (v === null) return { value: null }
        const idx = parseFloat(((v / blastBase) * 100).toFixed(1))
        const isEst = s === '2025-26'
        return {
          value: idx,
          symbolSize: 12,
          itemStyle: isEst
            ? { color: T.bgWhite, borderColor: T.green, borderWidth: 2.5 }
            : { color: T.green },
          label: {
            show: true,
            position: 'top' as const,
            distance: 6,
            fontSize: 10,
            fontWeight: 600,
            fontFamily: "'Inter', sans-serif",
            color: isEst ? T.terra : T.textSec,
            formatter: () => isEst ? `${idx}*` : `${idx}`,
          },
        }
      })
      return {
        ...anim,
        textStyle: { fontFamily: "'Inter', sans-serif" },
        grid: { left: 8, right: 8, top: 36, bottom: 8, containLabel: true },
        xAxis: {
          type: 'category', data: blastSeasons,
          axisLine: { lineStyle: { color: T.divLight } }, axisTick: { show: false },
          axisLabel: { fontSize: 11, color: T.textSec, interval: 0 },
        },
        yAxis: {
          type: 'value', min: 60, max: 220,
          axisLine: { show: false }, axisTick: { show: false },
          splitLine: { lineStyle: { color: 'rgba(0,0,0,0.07)', type: 'dashed' as const } },
          axisLabel: { fontSize: 11, color: T.textSec },
        },
        series: [{
          type: 'line',
          data,
          lineStyle: { color: T.green, width: 1.5 },
          connectNulls: false,
          showSymbol: true,
          markLine: {
            silent: true, symbol: 'none',
            data: [{ yAxis: 100 }],
            lineStyle: { color: T.textSec, width: 1, type: 'dashed' as const, opacity: 0.65 },
            label: { formatter: '2019-20 baseline = 100', position: 'insideEndBottom' as const, fontSize: 10, color: T.textSec, fontFamily: "'Inter', sans-serif" },
          },
        }],
        tooltip: {
          trigger: 'axis', ...tooltipBase,
          formatter: (params: any[]) => {
            const p = params[0]
            if (!p || p.value == null) return `<strong>${p?.axisValue ?? ''}</strong><br/><span style="color:rgba(245,243,237,0.52)">Not available in published sources</span>`
            const raw = blastValues[p.dataIndex]
            const isEst = blastSeasons[p.dataIndex] === '2025-26'
            return `<strong>${p.axisValue}</strong>${isEst ? ' <span style="color:#CDB47D">(estimate)</span>' : ''}<br/><span style="font-size:15px;font-weight:800;color:#5FAD82;font-variant-numeric:tabular-nums">${p.value}</span> <span style="color:rgba(245,243,237,0.52)">(2019-20 = 100)</span>${raw ? `<br/><span style="color:rgba(245,243,237,0.52)">${fmt(raw)} enrolled</span>` : ''}`
          },
        },
      }
    }

    // Season counts — zero-based column chart
    return {
      ...anim,
      textStyle: { fontFamily: "'Inter', sans-serif" },
      grid: { left: 8, right: 8, top: 28, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category', data: blastSeasons,
        axisLine: { lineStyle: { color: T.divLight } }, axisTick: { show: false },
        axisLabel: { fontSize: 11, color: T.textSec, interval: 0 },
      },
      yAxis: {
        type: 'value', min: 0, max: 100_000,
        axisLine: { show: false }, axisTick: { show: false },
        splitLine: { lineStyle: { color: 'rgba(0,0,0,0.07)', type: 'dashed' as const } },
        axisLabel: { fontSize: 11, color: T.textSec, formatter: (v: number) => `${(v / 1000).toFixed(0)}k` },
      },
      series: [{
        type: 'bar', barMaxWidth: 52,
        data: blastSeasons.map((s, i) => {
          const v = blastValues[i]
          const isEst = s === '2025-26'
          if (v !== null) {
            return { value: v, itemStyle: { color: isEst ? 'rgba(52,100,78,0.55)' : T.green, borderRadius: [4, 4, 0, 0] } }
          }
          return {
            value: 7_000,
            itemStyle: { color: 'transparent', borderColor: T.divLight, borderWidth: 1.5, borderRadius: [3, 3, 0, 0] },
            label: {
              show: true,
              position: 'top' as const,
              distance: 4,
              formatter: () => 'No data',
              fontSize: 10,
              color: T.textSec,
              fontFamily: "'Inter', sans-serif",
            },
          }
        }),
      }],
      tooltip: {
        trigger: 'axis', ...tooltipBase,
        formatter: (params: any[]) => {
          const p = params[0]
          if (!p) return ''
          const raw = blastValues[p.dataIndex]
          if (raw === null) return `<strong>${p.axisValue}</strong><br/><span style="color:rgba(245,243,237,0.52)">Not available in published sources</span>`
          const isEst = blastSeasons[p.dataIndex] === '2025-26'
          return `<strong>${p.axisValue}</strong>${isEst ? ' <span style="color:#CDB47D">(pre-census estimate)</span>' : ''}<br/><span style="font-size:16px;font-weight:800;color:#5FAD82;font-variant-numeric:tabular-nums">${fmt(raw)}</span>`
        },
      },
    }
  }, [juniorView, blastValues, blastBase, anim])

  // ═══ WOMEN & GIRLS CHART ══════════════════════════════════════════════════
  const wgSeasons    = ['2019-20', '2020-21', '2021-22', '2022-23', '2023-24']
  const wgBroadVals  = wgBroad.map(r => r?.value ?? null)

  const wgOption = useMemo(() => {
    const narrowPt = wgNarrow2223 ? [['2022-23', wgNarrow2223.value]] : []
    return {
      ...anim,
      textStyle: { fontFamily: "'Inter', sans-serif" },
      grid: { left: 8, right: 32, top: 24, bottom: 8, containLabel: true },
      xAxis: { type: 'category', data: wgSeasons, boundaryGap: false, axisLine: { lineStyle: { color: 'rgba(245,243,237,0.15)' } }, axisTick: { show: false }, axisLabel: { fontSize: 11, color: 'rgba(245,243,237,0.55)' } },
      yAxis: { type: 'value', min: 40_000, max: 110_000, axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: 'rgba(245,243,237,0.08)', type: 'dashed' as const } }, axisLabel: { fontSize: 11, color: 'rgba(245,243,237,0.55)', formatter: (v: number) => `${(v / 1000).toFixed(0)}k` } },
      series: [
        {
          type: 'line', name: 'Broad era',
          data: wgBroadVals.map(v => v !== null ? { value: v, symbol: 'circle', symbolSize: 8, itemStyle: { color: '#5FAD82' } } : null),
          lineStyle: { color: '#5FAD82', width: 2.5 },
          connectNulls: false,
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(95,173,130,0.30)' }, { offset: 1, color: 'rgba(95,173,130,0)' }] } },
        },
        {
          type: 'scatter', name: 'Narrow 2022-23',
          data: narrowPt,
          symbol: 'circle', symbolSize: 10,
          itemStyle: { color: '#fff', borderColor: '#D9B46B', borderWidth: 2 },
          label: { show: true, formatter: () => wgNarrow2223 ? `Narrow\n${fmt(wgNarrow2223.value)}` : 'Narrow', position: 'bottom', distance: 8, fontSize: 10, color: 'rgba(245,243,237,0.55)', fontFamily: "'Inter', sans-serif" },
        },
      ],
      tooltip: {
        trigger: 'item', ...tooltipBase,
        formatter: (p: any) => {
          if (p.value == null || (typeof p.value === 'number' && p.value === 0)) return `<strong>${p.name ?? p.axisValue}</strong><br/><span style="color:rgba(245,243,237,0.52)">Not published</span>`
          const val = Array.isArray(p.value) ? p.value[1] : p.value
          const seriesName = p.seriesName === 'Narrow 2022-23' ? 'Narrow definition (clubs & Blast only)' : 'Broad era (all formats)'
          return `<strong>${Array.isArray(p.value) ? p.value[0] : p.name}</strong><br/><span style="font-size:16px;font-weight:800;color:#5FAD82;font-variant-numeric:tabular-nums">${fmt(val)}</span><br/><small style="color:rgba(245,243,237,0.52)">${seriesName}</small>`
        },
      },
    }
  }, [wgBroad, wgNarrow2223, anim])

  // ═══ WOMEN SLOPE CHART ════════════════════════════════════════════════════
  const wgSlopeOption = useMemo(() => {
    const broad2223Val = wgBroad.find(r => r?.season === '2022-23')?.value ?? 78_679
    const broad2324Val = wgBroad.find(r => r?.season === '2023-24')?.value ?? 93_091
    const pctChange    = (((broad2324Val - broad2223Val) / broad2223Val) * 100).toFixed(1)
    return {
      ...anim,
      backgroundColor: 'transparent',
      textStyle: { fontFamily: "'Inter', sans-serif" },
      grid: { left: 88, right: 96, top: 16, bottom: 28 },
      xAxis: {
        type: 'category', data: ['2022-23', '2023-24'], boundaryGap: true,
        axisLine: { lineStyle: { color: T.divLight } }, axisTick: { show: false },
        axisLabel: { fontSize: 12, color: T.textSec, fontWeight: 600, fontFamily: "'Inter', sans-serif" },
      },
      yAxis: {
        type: 'value', min: 60_000, max: 110_000,
        axisLine: { show: false }, axisTick: { show: false },
        splitLine: { lineStyle: { color: 'rgba(0,0,0,0.06)', type: 'dashed' as const } },
        axisLabel: { show: false },
      },
      series: [
        {
          type: 'line', name: 'Broad definition',
          data: [broad2223Val, broad2324Val],
          lineStyle: { color: T.green, width: 2.5 },
          symbol: 'circle', symbolSize: 10,
          itemStyle: { color: T.green },
          label: {
            show: true,
            formatter: (p: any) => p.dataIndex !== 0 ? '' : `{val|${broad2223Val.toLocaleString('en-AU')}}`,
            rich: {
              val: { fontSize: 15, fontWeight: 800, color: T.textPrim, fontVariantNumeric: 'tabular-nums', fontFamily: "'Inter', sans-serif" },
            },
            position: 'left' as const,
            distance: 14,
          },
          endLabel: {
            show: true,
            formatter: `{val|${broad2324Val.toLocaleString('en-AU')}}\n{pct|+${pctChange}%}`,
            rich: {
              val: { fontSize: 15, fontWeight: 800, color: T.textPrim, fontVariantNumeric: 'tabular-nums', fontFamily: "'Inter', sans-serif" },
              pct: { fontSize: 12, fontWeight: 700, color: T.green, fontFamily: "'Inter', sans-serif", lineHeight: 18 },
            },
          },
        },
      ],
      tooltip: {
        ...tooltipBase, trigger: 'item',
        formatter: (p: any) => {
          const val = Array.isArray(p.value) ? p.value[1] : p.value
          return `<strong>${p.name}</strong><br/><span style="font-size:16px;font-weight:800;color:#5FAD82;font-variant-numeric:tabular-nums">${fmt(val)}</span><br/><small style="color:rgba(245,243,237,0.52)">Broad definition (all formats)</small>`
        },
      },
    }
  }, [wgBroad, anim])

  // ═══ SCENARIO FAN CHART ═══════════════════════════════════════════════════
  const scenarioFanOption = useMemo(() => {
    const baseline  = SIM_BASELINE          // 670,183
    const reqOut    = PARTICIPATION_TARGET   // 850,000
    const histBest  = Math.round(baseline * 1.11) // 743,903
    const userOut   = Math.round(animatedProjected)
    return {
      animation: !reducedMotion,
      animationDuration: 400,
      animationEasing: 'cubicOut' as const,
      backgroundColor: 'transparent',
      textStyle: { fontFamily: "'Inter', sans-serif" },
      grid: { left: 16, right: 148, top: 20, bottom: 36, containLabel: true },
      xAxis: {
        type: 'category',
        data: ['2025-26 est.', '2026-27 scenarios'],
        axisLine: { lineStyle: { color: T.divLight } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: T.textSec, fontFamily: "'Inter', sans-serif" },
        boundaryGap: true,
      },
      yAxis: {
        type: 'value', min: 500_000, max: 920_000,
        axisLine: { show: false }, axisTick: { show: false },
        splitLine: { lineStyle: { color: 'rgba(0,0,0,0.07)', type: 'dashed' as const } },
        axisLabel: { fontSize: 11, color: T.textSec, formatter: (v: number) => `${(v / 1000).toFixed(0)}k`, fontFamily: "'Inter', sans-serif" },
      },
      series: [
        {
          type: 'line', name: 'Target 850,000',
          data: [baseline, reqOut],
          lineStyle: { color: '#C4AA72', width: 1.5, type: 'dashed' as const },
          symbol: ['none', 'circle'], symbolSize: [0, 8],
          itemStyle: { color: '#C4AA72' },
          endLabel: { show: true, formatter: `850,000  \nTarget (+26.8%)`, color: '#C4AA72', fontSize: 11, fontWeight: 700, fontFamily: "'Inter', sans-serif" },
          z: 1,
        },
        {
          type: 'line', name: 'COVID recovery rate',
          data: [baseline, histBest],
          lineStyle: { color: '#A0563C', width: 1.5, type: 'dashed' as const },
          symbol: ['none', 'circle'], symbolSize: [0, 8],
          itemStyle: { color: '#A0563C' },
          endLabel: { show: true, formatter: `${fmt(histBest)}  \n+11.0% recovery`, color: '#A0563C', fontSize: 11, fontFamily: "'Inter', sans-serif" },
          z: 1,
        },
        {
          type: 'line', name: 'Your scenario',
          data: [baseline, userOut],
          lineStyle: { color: '#5FAD82', width: 2.5 },
          symbol: ['none', 'circle'], symbolSize: [0, 10],
          itemStyle: { color: '#5FAD82' },
          endLabel: { show: true, formatter: (p: any) => `${fmt(p.value)}  \n+${simRate.toFixed(1)}%`, color: '#5FAD82', fontSize: 12, fontWeight: 700, fontFamily: "'Inter', sans-serif" },
          z: 2,
        },
      ],
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#20271F',
        borderColor: 'rgba(255,255,255,0.12)',
        borderWidth: 1,
        textStyle: { color: '#F5F3ED', fontSize: 12, fontFamily: "'Inter', sans-serif" },
        formatter: (params: any[]) =>
          `<strong style="color:#F5F3ED;font-size:12px">${params[0]?.axisValue}</strong><br/>` +
          params.map((p: any) => `<span style="color:${p.color}">●</span> ${p.seriesName}: ${fmt(p.value)}`).join('<br/>'),
      },
    }
  }, [animatedProjected, simRate, reducedMotion])

  // ── Derived selection data ──────────────────────────────────────────────────
  const selectedSeason = selectedIdx !== null ? totalData[selectedIdx] : null
  const cmpFromIdx = totalData.findIndex(d => d.season === cmpFromSeason)
  const cmpToIdx   = totalData.findIndex(d => d.season === cmpToSeason)
  const cmpFrom    = cmpFromIdx >= 0 ? totalData[cmpFromIdx] : null
  const cmpTo      = cmpToIdx   >= 0 ? totalData[cmpToIdx]   : null

  // ── Loading / error ────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ paddingTop: NAV_HEIGHT, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: `calc(100vh - ${NAV_HEIGHT}px)`, background: C.bgForest }}>
      <p style={{ color: 'rgba(245,243,237,0.52)', fontFamily: C.fontSans, fontSize: 14 }}>Loading participation data...</p>
    </div>
  )
  if (error) return (
    <div style={{ paddingTop: NAV_HEIGHT, padding: `${NAV_HEIGHT + 32}px 48px`, background: C.bgForest }}>
      <p style={{ color: C.amber, fontFamily: C.fontSans, fontSize: 14 }}>Error loading data: {error}</p>
    </div>
  )

  // ════════════════════════════════════════════════════════════════════════════
  // EDITORIAL INDEX (no story selected)
  // ════════════════════════════════════════════════════════════════════════════
  if (!story) {
    return (
      <div role="main" style={{ paddingTop: NAV_HEIGHT, background: C.bgForest, fontFamily: C.fontSans, color: C.textInverse }}>
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(18px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          /* Shimmer — seamless loop: sweeps then resets invisibly */
          @keyframes shimmerSweep {
            0%   { left: -100%; opacity: 1; }
            55%  { left: 140%;  opacity: 1; }
            56%  { left: 140%;  opacity: 0; }
            100% { left: -100%; opacity: 0; }
          }
          /* Border glow breathes while hovered */
          @keyframes glowPulse {
            0%, 100% {
              box-shadow:
                0 12px 24px rgba(0,0,0,0.55),
                0 32px 64px rgba(0,0,0,0.45),
                0 64px 110px rgba(0,0,0,0.32),
                0 0 0 2px rgba(72,109,92,0.80),
                0 0 70px rgba(72,109,92,0.28);
            }
            50% {
              box-shadow:
                0 12px 24px rgba(0,0,0,0.55),
                0 32px 64px rgba(0,0,0,0.45),
                0 64px 110px rgba(0,0,0,0.32),
                0 0 0 2.5px rgba(72,109,92,1.0),
                0 0 110px rgba(72,109,92,0.50);
            }
          }
          /* CTA number pops in */
          @keyframes numPop {
            0%   { transform: scale(0.6); opacity: 0; }
            70%  { transform: scale(1.18); }
            100% { transform: scale(1);   opacity: 1; }
          }
          @keyframes arrowPulse {
            0%   { transform: translateX(0); }
            35%  { transform: translateX(10px); }
            65%  { transform: translateX(10px); }
            100% { transform: translateX(0); }
          }
          /* ── Tile base ─────────────────────────────────────────────── */
          .story-tile {
            position: relative;
            will-change: transform;
            transform-origin: center center;
            /* transform handled by JS mouse tracking — only shadow/border/filter here */
            transition: box-shadow 0.45s ease, border-color 0.3s ease, filter 0.3s ease;
          }
          /* Light sweep layer */
          .story-tile::after {
            content: '';
            position: absolute;
            top: 0; left: -100%;
            width: 65%; height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
            transform: skewX(-18deg);
            pointer-events: none;
            opacity: 0;
            z-index: 10;
          }
          /* ── Tile hover ────────────────────────────────────────────── */
          .story-tile:hover {
            animation: glowPulse 2.6s ease-in-out infinite;
            border-color: rgba(72,109,92,0.80) !important;
          }
          .story-tile:hover::after {
            animation: shimmerSweep 2.2s ease-in-out 0.15s infinite;
          }
          /* ── Inner visual (JS overrides transform on mousemove) ────── */
          .tile-inner-visual {
            width: 100%; height: 100%;
            transition: transform 0.7s cubic-bezier(0.25,0.46,0.45,0.94);
            transform-origin: center center;
          }
          /* ── Vignette ──────────────────────────────────────────────── */
          .tile-vignette {
            position: absolute; inset: 0;
            background: linear-gradient(to top, rgba(10,18,12,0.84) 0%, rgba(10,18,12,0.24) 52%, transparent 100%);
            opacity: 0;
            transition: opacity 0.32s ease;
            pointer-events: none;
          }
          .story-tile:hover .tile-vignette { opacity: 1; }
          /* ── CTA bar ───────────────────────────────────────────────── */
          .tile-cta-bar {
            position: absolute; bottom: 0; left: 0; right: 0;
            height: 66px;
            display: flex; align-items: center;
            padding: 0 18px;
            background: rgba(6,14,8,0.92);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-top: 1px solid rgba(196,170,114,0.45);
            transform: translateY(100%);
            transition: transform 0.40s cubic-bezier(0.34,1.56,0.64,1);
          }
          .story-tile:hover .tile-cta-bar { transform: translateY(0); }
          .tile-cta-num {
            font-size: 24px; font-weight: 800;
            color: #C4AA72;
            font-family: 'Inter', sans-serif;
            font-variant-numeric: tabular-nums;
            letter-spacing: -0.02em; line-height: 1;
            flex-shrink: 0; margin-right: 14px;
          }
          .story-tile:hover .tile-cta-num {
            animation: numPop 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
          }
          .tile-cta-divider {
            width: 1px; height: 24px;
            background: rgba(196,170,114,0.30);
            flex-shrink: 0; margin-right: 14px;
          }
          .tile-cta-label {
            flex: 1; font-size: 10px; font-weight: 700;
            letter-spacing: 0.11em; text-transform: uppercase;
            color: rgba(245,243,237,0.72);
            font-family: 'Inter', sans-serif;
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          }
          .tile-cta-arrow {
            font-size: 22px; color: rgba(245,243,237,0.95);
            flex-shrink: 0; margin-left: 12px; line-height: 1;
          }
          .story-tile:hover .tile-cta-arrow {
            animation: arrowPulse 1.0s ease-in-out infinite;
          }
          /* ── Text body ─────────────────────────────────────────────── */
          .tile-body {
            transition: background 0.35s ease;
          }
          .story-tile:hover .tile-body { background: #F5F5F5 !important; }
          .tile-headline {
            transition: color 0.3s ease;
          }
          .story-tile:hover .tile-headline { color: #2a4737 !important; }
          /* ── Open story row ────────────────────────────────────────── */
          .tile-open-row { transition: background 0.35s ease; }
          .story-tile:hover .tile-open-row { background: #F5F5F5 !important; }
          .tile-open-label {
            transition: color 0.3s ease, letter-spacing 0.35s ease;
          }
          .story-tile:hover .tile-open-label {
            color: #2a4737;
            letter-spacing: 0.06em;
          }
          .tile-open-arrow {
            transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1), color 0.3s ease;
          }
          .story-tile:hover .tile-open-arrow {
            transform: translateX(9px);
            color: #2a4737;
          }
        `}</style>

        {/* ── HERO IMAGE — dark cinematic header ───────────────────────────────── */}
        <section style={{ position: 'relative', height: 'clamp(340px, 48vh, 500px)', overflow: 'hidden', animation: 'fadeInUp 0.6s ease both' }}>
          <img
            src="/images/Grassroots Cricket on a Victorian Oval.webp"
            alt="Grassroots cricket on a Victorian oval"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 38%', display: 'block' }}
          />
          {/* Left-heavy cinematic overlay */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(108deg, rgba(10,18,12,0.90) 0%, rgba(10,18,12,0.65) 30%, rgba(10,18,12,0.22) 60%, transparent 100%)' }} />
          {/* Top vignette */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 100, background: 'linear-gradient(to bottom, rgba(10,18,12,0.55) 0%, transparent 100%)' }} />
          {/* Bottom vignette — ties image into the dark tile canvas below */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to top, rgba(10,18,12,0.85) 0%, transparent 100%)' }} />
          {/* Hero text */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: `0 clamp(24px,5vw,64px) clamp(32px,7%,56px)` }}>
            <div style={{ maxWidth: 1280, margin: '0 auto' }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.gold, marginBottom: 12, fontFamily: C.fontSans }}>PARTICIPATION MONITOR</p>
              <h1 style={{ fontFamily: C.fontSerif, fontSize: 'clamp(1.7rem,3vw,2.6rem)', fontWeight: 600, color: C.textInverse, lineHeight: 1.1, marginBottom: 12, maxWidth: 560 }}>
                The state of Australian cricket
              </h1>
              <p style={{ fontSize: 13, color: 'rgba(245,243,237,0.60)', lineHeight: 1.65, maxWidth: 420, margin: 0, fontFamily: C.fontSans }}>
                Six data stories on registered participation, junior growth, women's cricket and the road to 850,000.
              </p>
            </div>
          </div>
        </section>

        {/* ── TILE SECTION — dark canvas, 3×2 grid ─────────────────────────── */}
        <div style={{ background: C.bgForest, position: 'relative' }}>
          {/* Section header row */}
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: `28px clamp(20px,3vw,48px) 0`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ height: 1, width: 28, background: C.gold, opacity: 0.50 }} />
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.gold, margin: 0, opacity: 0.75 }}>Australian cricket, in six stories</p>
            </div>
            <p style={{ fontSize: 11, color: 'rgba(245,243,237,0.42)', margin: 0, fontFamily: C.fontSans, fontStyle: 'italic' }}>Select a story to read the full analysis</p>
          </div>
          {/* 6-tile grid — overflow visible so scaled cards pop above neighbours */}
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: `16px clamp(20px,3vw,48px) 64px` }}>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 20, overflow: 'visible' }}>
              {STORIES.map((s, idx) => (
                <div
                  key={s.slug}
                  style={{
                    position: 'relative',
                    display: 'flex', flexDirection: 'column',
                    zIndex: hoveredIdx === idx ? 20 : 1,
                    filter: hoveredIdx === idx ? 'brightness(1.06)' : hoveredIdx !== null ? 'brightness(0.82)' : 'none',
                    transition: 'filter 0.28s ease',
                    animation: `fadeInUp 0.5s ease ${0.25 + idx * 0.07}s both`,
                  }}
                >
                  <Link
                    to={`/participation/${s.slug}`}
                    className="story-tile"
                    style={{
                      textDecoration: 'none', color: 'inherit',
                      display: 'flex', flexDirection: 'column',
                      flex: 1,
                      border: '1px solid rgba(245,243,237,0.09)',
                      borderRadius: 12, overflow: 'hidden',
                      background: '#FFFFFF',
                      cursor: 'pointer',
                      boxShadow: '0 2px 14px rgba(0,0,0,0.38), 0 1px 3px rgba(0,0,0,0.22)',
                      willChange: 'transform',
                      transformOrigin: 'center center',
                    }}
                    onMouseEnter={e => {
                      setHoveredIdx(idx);
                      const el = e.currentTarget;
                      el.style.transition = 'box-shadow 0.4s ease, border-color 0.3s ease';
                      el.style.transform = 'translateY(-6px) scale(1.045) perspective(1200px)';
                    }}
                    onMouseMove={e => {
                      const el = e.currentTarget;
                      const rect = el.getBoundingClientRect();
                      const x = (e.clientX - rect.left) / rect.width;
                      const y = (e.clientY - rect.top) / rect.height;
                      const rotX = (y - 0.5) * -5;
                      const rotY = (x - 0.5) * 5;
                      el.style.transform = `translateY(-6px) scale(1.045) perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
                      const visual = el.querySelector('.tile-inner-visual') as HTMLElement | null;
                      if (visual) {
                        visual.style.transition = 'transform 0.08s linear';
                        visual.style.transform = `scale(1.1) translate(${(x - 0.5) * -8}px, ${(y - 0.5) * -8}px)`;
                      }
                    }}
                    onMouseLeave={e => {
                      setHoveredIdx(null);
                      const el = e.currentTarget;
                      el.style.transition = 'transform 0.55s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.4s ease, border-color 0.3s ease';
                      el.style.transform = '';
                      const visual = el.querySelector('.tile-inner-visual') as HTMLElement | null;
                      if (visual) {
                        visual.style.transition = 'transform 0.65s cubic-bezier(0.25,0.46,0.45,0.94)';
                        visual.style.transform = '';
                      }
                    }}
                  >
                    {/* Visual panel */}
                    <div style={{ height: 200, background: s.darkBg ? C.bgForest : C.bgWarm, position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
                      <div className="tile-inner-visual">{s.visual}</div>
                      <div className="tile-vignette" />
                      <div className="tile-cta-bar">
                        <span className="tile-cta-num">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="tile-cta-divider" />
                        <span className="tile-cta-label">{s.label}</span>
                        <span className="tile-cta-arrow">→</span>
                      </div>
                    </div>
                    {/* Text body */}
                    <div className="tile-body" style={{ padding: '16px 20px 0', background: '#FFFFFF' }}>
                      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.gold, margin: '0 0 8px', fontFamily: C.fontSans }}>{s.label}</p>
                      <h2 className="tile-headline" style={{ fontFamily: C.fontSerif, fontSize: 'clamp(0.95rem,1.2vw,1.1rem)', fontWeight: 700, color: C.textPrimary, lineHeight: 1.3, margin: '0 0 8px' }}>{s.headline}</h2>
                      <p style={{ fontSize: 12.5, color: C.textMuted, lineHeight: 1.6, margin: 0, fontFamily: C.fontSans }}>{s.desc}</p>
                    </div>
                    {/* Open story link */}
                    <div className="tile-open-row" style={{ padding: '12px 20px 18px', background: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 5, marginTop: 'auto' }}>
                      <span className="tile-open-label" style={{ fontSize: 12, fontWeight: 600, color: C.gold, fontFamily: C.fontSans, letterSpacing: '0.02em' }}>Open story</span>
                      <span className="tile-open-arrow" style={{ fontSize: 13, color: C.gold, display: 'inline-block' }}>→</span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>


        {/* Editorial photo closer */}
        <section style={{ position: 'relative', overflow: 'hidden', minHeight: 420, display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
            <img src="/images/participation-editorial-closing.webp"
              alt="Community cricket players walking towards a pavilion at sunset"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 40%', display: 'block' }} />
          </div>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,28,18,0.88) 0%, rgba(10,28,18,0.45) 38%, rgba(10,28,18,0.08) 68%, transparent 100%)' }} />
          <div style={{ position: 'relative', maxWidth: 800, margin: '0 auto', padding: `48px clamp(24px,5vw,48px)`, width: '100%' }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.gold, marginBottom: 12, fontFamily: C.fontSans }}>WHAT COMES NEXT</p>
            <h2 style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.75rem, 3vw, 2.75rem)', color: '#FFFFFF', lineHeight: 1.15, marginBottom: 16, maxWidth: 600 }}>
              The next chapter of Australian cricket is local.
            </h2>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.80)', lineHeight: 1.65, marginBottom: 24, maxWidth: 500, fontFamily: C.fontSans }}>
              National figures reveal the participation trends. The Victorian Opportunity Atlas investigates where future growth opportunities may exist.
            </p>
            <a href="/#/atlas" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 24px', background: 'rgba(196,170,114,0.90)', backdropFilter: 'blur(8px)', color: '#141914', borderRadius: 6, fontSize: 13, fontWeight: 700, textDecoration: 'none', fontFamily: C.fontSans, border: '1px solid rgba(196,170,114,0.5)' }}>
              Explore the Opportunity Atlas →
            </a>
            <span style={{ position: 'absolute', bottom: 12, right: 48, fontSize: 10, color: 'rgba(255,255,255,0.4)', fontFamily: C.fontSans }}>Illustrative image (AI-generated)</span>
          </div>
        </section>
      </div>
    )
  }

  // ════════════════════════════════════════════════════════════════════════════
  // STORY DETAIL VIEW
  // ════════════════════════════════════════════════════════════════════════════
  return (
    <div role="main" style={{ fontFamily: C.fontSans, color: 'rgba(245,243,237,0.78)', background: C.bgForest, paddingTop: NAV_HEIGHT }}>
      <style>{`
        @keyframes bounceChevron { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(5px); } }
        @keyframes ppSaFadeIn { from{opacity:0} to{opacity:1} }
        .pp-sa{padding:0;border:none;background:none;cursor:pointer;display:flex;align-items:center;gap:10px;animation:ppSaFadeIn .35s ease both;text-decoration:none}
        .pp-sa-circle{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(18px);flex-shrink:0;transition:transform .25s cubic-bezier(.34,1.56,.64,1),box-shadow .22s,background .2s,border-color .2s,color .2s}
        .pp-sa-prev .pp-sa-circle{background:rgba(20,25,20,.85);border:1.5px solid rgba(255,255,255,.18);color:rgba(245,243,237,.65)}
        .pp-sa-next .pp-sa-circle{background:rgba(95,173,130,.1);border:1.5px solid #5FAD82;color:#5FAD82}
        .pp-sa-prev:hover .pp-sa-circle{background:rgba(95,173,130,.14);border-color:#5FAD82;color:#5FAD82;transform:scale(1.14);box-shadow:0 0 0 6px rgba(95,173,130,.1),0 14px 42px rgba(0,0,0,.35)}
        .pp-sa-next:hover .pp-sa-circle{background:rgba(95,173,130,.22);transform:scale(1.14);box-shadow:0 0 0 6px rgba(95,173,130,.18),0 14px 42px rgba(95,173,130,.22)}
        .pp-sa-label{opacity:0;pointer-events:none;transition:opacity .22s,transform .22s;line-height:1.3}
        .pp-sa-label-prev{transform:translateX(-10px);text-align:left}
        .pp-sa-label-next{transform:translateX(10px);text-align:right}
        .pp-sa-prev:hover .pp-sa-label,.pp-sa-next:hover .pp-sa-label{opacity:1;transform:translateX(0)}
      `}</style>

      {/* Story breadcrumb nav */}
      <StoryBreadcrumb story={story} />

      {/* ── PARTICIPATION TRENDS STORY ───────────────────────────────────────── */}
      {story === 'trends' && (<>

      {/* ── HERO — editorial asymmetric: charcoal narrative + white stats ──── */}
      <section id="overview" style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row' }}>

        {/* Left 60%: stacked charcoal narrative + white stats */}
        <div style={{ flex: isMobile ? '1 1 auto' : '0 0 60%', display: 'flex', flexDirection: 'column' }}>

          {/* Upper: compact charcoal header */}
          <div style={{ background: T.bgDark, padding: isMobile ? '28px 24px 24px' : `36px clamp(28px,4vw,52px) 28px clamp(24px,5vw,56px)` }}>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: T.brass, marginBottom: 12 }}>
              National Participation Monitor
            </p>
            <h1 style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.7rem, 2.4vw, 2.25rem)', lineHeight: 1.1, color: '#FFFFFF', marginBottom: 14, maxWidth: 480 }}>
              Is Australian cricket growing?
            </h1>
            <p style={{ fontSize: '0.9rem', color: T.textDark, lineHeight: 1.65, maxWidth: 460 }}>
              Cricket has recovered substantially since the pandemic. But participation growth is slowing, and the 2027 target remains some distance away.
            </p>
          </div>

          {/* Lower: white analytical stats */}
          <div style={{ background: T.bgWhite, padding: isMobile ? '24px 24px 28px' : `24px clamp(28px,4vw,52px) 28px clamp(24px,5vw,56px)`, flex: '1 1 auto' }}>
            {/* Compact stat header */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, marginBottom: 12, flexWrap: 'wrap' }}>
              <div>
                <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(2rem,2.8vw,2.6rem)', fontWeight: 800, letterSpacing: '-0.03em', color: T.textPrim, display: 'block', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                  {fmt(669_642)}
                </span>
                <span style={{ fontSize: 10, color: T.textSec, fontWeight: 500, marginTop: 4, display: 'block' }}>
                  Registered participants, 2024-25 season
                </span>
              </div>
              <div style={{ paddingBottom: 'clamp(10px,0.8vw,14px)' }}>
                <span style={{ fontFamily: C.fontSans, fontSize: '1.35rem', fontWeight: 800, color: T.green, letterSpacing: '-0.02em', lineHeight: 1, display: 'block' }}>+1.3%</span>
                <span style={{ fontSize: 9, color: T.textSec, marginTop: 2, display: 'block' }}>Year-on-year · up from 661,043</span>
              </div>
            </div>

            {/* Six-season participation trend chart */}
            <ReactECharts
              option={{
                grid: { top: 28, right: 60, bottom: 22, left: 8, containLabel: true },
                xAxis: {
                  type: 'category',
                  data: ['19–20', '20–21', '21–22', '22–23', '23–24', '24–25'],
                  axisLabel: { fontSize: 9, color: T.textSec, fontFamily: C.fontSans, interval: 0 },
                  axisLine: { lineStyle: { color: T.divLight } },
                  axisTick: { show: false },
                },
                yAxis: {
                  type: 'value',
                  min: 460000,
                  max: 880000,
                  interval: 100000,
                  axisLabel: {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter: (v: any) => `${(Number(v) / 1000).toFixed(0)}k`,
                    fontSize: 9,
                    color: T.textSec,
                    fontFamily: C.fontSans,
                  },
                  splitLine: { lineStyle: { color: T.divLight, type: 'dashed' as const } },
                  axisLine: { show: false },
                  axisTick: { show: false },
                },
                tooltip: {
                  ...tooltipBase,
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter: (p: any) => {
                    const seasons = ['2019–20','2020–21','2021–22','2022–23','2023–24','2024–25']
                    const yoy = ['Pre-COVID peak','−24% (COVID-19)','+11.0%','+4.8%','+5.3%','+1.3%']
                    const col = p.dataIndex === 1 ? T.terra : T.green
                    return `<b style="font-size:13px">${fmt(p.value)}</b><br/>${seasons[p.dataIndex]}<br/><span style="color:${col}">${yoy[p.dataIndex]}</span>`
                  },
                },
                series: [{
                  type: 'bar',
                  barMaxWidth: 36,
                  data: [
                    { value: 709957, itemStyle: { color: '#C4CBC5', borderRadius: [2,2,0,0] } },
                    { value: 539424, itemStyle: { color: T.terra,   borderRadius: [2,2,0,0] } },
                    { value: 598931, itemStyle: { color: '#93BBA6', borderRadius: [2,2,0,0] } },
                    { value: 627793, itemStyle: { color: '#74AD92', borderRadius: [2,2,0,0] } },
                    { value: 661161, itemStyle: { color: '#5FAD82', borderRadius: [2,2,0,0] } },
                    { value: 669642, itemStyle: { color: T.green,   borderRadius: [2,2,0,0] } },
                  ],
                  label: {
                    show: true,
                    position: 'top' as const,
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter: (p: any) =>
                      (['','−24%','+11%','+5%','+5.3%','+1.3%'])[p.dataIndex],
                    fontSize: 9,
                    fontFamily: C.fontSans,
                    color: T.textSec,
                  },
                  markLine: {
                    silent: true,
                    symbol: ['none','none'] as ['none','none'],
                    data: [{ yAxis: 850000 }],
                    lineStyle: { color: T.terra, type: 'dashed' as const, width: 1.5, opacity: 0.65 },
                    label: {
                      show: true,
                      formatter: '850k target\n(2027)',
                      position: 'end' as const,
                      fontSize: 8,
                      color: T.terra,
                      fontFamily: C.fontSans,
                    },
                  },
                }],
              }}
              style={{ height: 180, width: '100%' }}
            />

            <p style={{ fontSize: 10, color: T.textSec, lineHeight: 1.5, marginTop: 4 }}>
              Formal registrations through Cricket Australia's national network. COVID-19 disrupted 2020–21. Target: 850,000 by 2027.
            </p>
          </div>

        </div>

        {/* Right 40%: photograph */}
        <div style={{ flex: isMobile ? '0 0 220px' : '0 0 40%', position: 'relative', overflow: 'hidden' }}>
          <img
            src="/images/Community cricket at golden hour.webp"
            alt="Community cricket match at golden hour"
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 55%', display: 'block' }}
          />
          <span style={{ position: 'absolute', bottom: 12, right: 16, fontSize: 10, color: 'rgba(255,255,255,0.65)', fontFamily: C.fontSans, pointerEvents: 'none' }}>
            Illustrative image (AI-generated)
          </span>
        </div>

      </section>

      {/* ── HISTORICAL CHART — primary white analytical section ──────────────── */}
      <section id="timeline" style={{ background: T.bgWhite, borderTop: `1px solid ${T.divLight}`, padding: `36px 0 32px` }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: `0 clamp(24px,4vw,52px)` }}>

          {/* Section header + tab control */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24, marginBottom: 20, flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
            <div>
              <h2 style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.35rem, 2vw, 1.9rem)', color: T.textPrim, lineHeight: 1.2, marginBottom: 5 }}>
                Cricket's recovery is not yet complete.
              </h2>
              <p style={{ fontSize: 13, color: T.textSec, lineHeight: 1.6, maxWidth: 540 }}>
                Seven seasons, 2019-20 to 2025-26. Select a data point or use the comparison panel.
              </p>
            </div>
            {/* Editorial underline tab control */}
            <div style={{ display: 'flex', borderBottom: `1px solid ${T.divLight}`, flexShrink: 0, alignSelf: 'flex-end' }}>
              {(['total', 'growth'] as const).map(v => (
                <button key={v} onClick={() => setTimelineView(v)} style={{
                  padding: '5px 16px 7px', fontSize: 12, cursor: 'pointer', border: 'none', background: 'none',
                  fontFamily: C.fontSans, fontWeight: timelineView === v ? 700 : 400,
                  color: timelineView === v ? T.textPrim : T.textSec,
                  borderBottom: `2px solid ${timelineView === v ? T.green : 'transparent'}`,
                  marginBottom: -1, transition: 'all 0.15s',
                }}>
                  {v === 'total' ? 'Total' : 'Growth'}
                </button>
              ))}
            </div>
          </div>

          {/* Two-column body: ~65% chart / ~35% comparison */}
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'flex-start', gap: isMobile ? 0 : 0 }}>

            {/* Left: chart + legend */}
            <div style={{ flex: isMobile ? '1 1 auto' : '0 0 65%', minWidth: 0, paddingRight: isMobile ? 0 : 36 }}>
              <ReactECharts
                option={timelineOption}
                style={{ height: 300 }}
                notMerge={false}
                onEvents={{ click: handleTimelineClick }}
              />
              <div style={{ display: 'flex', gap: 20, marginTop: 10, flexWrap: 'wrap', borderTop: `1px solid ${T.divLight}`, paddingTop: 10 }}>
                <LegendDot type="dot"     color={T.green} label="Primary source" light />
                <LegendDot type="ring"    color={T.green} label="Secondary source" light />
                <LegendDot type="diamond" color={T.brass} label="CA Annual Report" light />
                <LegendDot type="dot"     color={T.terra} label="COVID-19 disruption" light />
              </div>
            </div>

            {/* Right: editorial comparison sidebar, separated by thin vertical rule */}
            <div style={{
              flex: isMobile ? '1 1 auto' : '0 0 35%', minWidth: 0,
              borderLeft: isMobile ? 'none' : `1px solid ${T.divLight}`,
              borderTop: isMobile ? `1px solid ${T.divLight}` : 'none',
              paddingLeft: isMobile ? 0 : 28,
              paddingTop: isMobile ? 24 : 0,
              position: isMobile ? 'static' : 'sticky',
              top: NAV_HEIGHT + 16,
              width: isMobile ? '100%' : undefined,
            }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: T.textSec, marginBottom: 14 }}>
                Compare seasons
              </p>

              {/* Season selectors */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                {([
                  { label: 'From', value: cmpFromSeason, onChange: (v: string) => setCmpFromSeason(v) },
                  { label: 'To',   value: cmpToSeason,   onChange: (v: string) => setCmpToSeason(v)   },
                ]).map(({ label, value, onChange }) => (
                  <div key={label} style={{ flex: 1, borderBottom: `1px solid ${T.divLight}`, paddingBottom: 5 }}>
                    <label style={{ fontSize: 9, fontWeight: 700, color: T.textSec, display: 'block', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>
                    <select value={value} onChange={e => onChange(e.target.value)}
                      style={{ width: '100%', fontSize: 12, fontWeight: 600, border: 'none', fontFamily: C.fontSans, color: T.textPrim, background: 'transparent', cursor: 'pointer', outline: 'none', appearance: 'auto' }}>
                      {seasons.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              {/* Quick presets */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 16px', marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${T.divLight}` }}>
                {[
                  { label: 'Pre-COVID', from: '2019-20', to: '2024-25' },
                  { label: 'Pandemic low', from: '2020-21', to: '2024-25' },
                  { label: 'Year on year', from: '2023-24', to: '2024-25' },
                ].map(p => {
                  const isActive = cmpFromSeason === p.from && cmpToSeason === p.to
                  return (
                    <button key={p.label}
                      onClick={() => { setCmpFromSeason(p.from); setCmpToSeason(p.to) }}
                      style={{
                        padding: '2px 0', fontSize: 11, cursor: 'pointer',
                        border: 'none', background: 'none', fontFamily: C.fontSans,
                        fontWeight: isActive ? 700 : 400,
                        color: isActive ? T.green : T.textSec,
                        textDecoration: isActive ? 'underline' : 'none',
                        textDecorationColor: T.green,
                        textUnderlineOffset: '3px',
                      }}>
                      {p.label}
                    </button>
                  )
                })}
              </div>

              {/* Result — editorial unboxed numbers */}
              {cmpFrom && cmpTo && cmpFrom.season !== cmpTo.season ? (() => {
                const delta      = cmpTo.value - cmpFrom.value
                const pct        = ((delta / cmpFrom.value) * 100).toFixed(1)
                const isPos      = delta >= 0
                const deltaColor = isPos ? T.green : T.terra
                return (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                      <div>
                        <div style={{ fontSize: 9, fontWeight: 600, color: T.textSec, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{cmpFrom.season}</div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: T.textPrim, fontVariantNumeric: 'tabular-nums' }}>{fmt(cmpFrom.value)}</div>
                        {cmpFrom.is_covid_affected && <div style={{ fontSize: 9, color: T.terra, marginTop: 2 }}>COVID-affected</div>}
                      </div>
                      <span style={{ color: T.textSec, fontSize: 18, alignSelf: 'center' }}>&#8594;</span>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 9, fontWeight: 600, color: T.textSec, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{cmpTo.season}</div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: T.textPrim, fontVariantNumeric: 'tabular-nums' }}>{fmt(cmpTo.value)}</div>
                        {cmpTo.is_covid_affected && <div style={{ fontSize: 9, color: T.terra, marginTop: 2 }}>COVID-affected</div>}
                      </div>
                    </div>
                    <div style={{ borderTop: `1px solid ${T.divLight}`, paddingTop: 14 }}>
                      <div style={{ fontSize: 'clamp(1.8rem,2.5vw,2.3rem)', fontWeight: 800, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', color: deltaColor, lineHeight: 1 }}>
                        {isPos ? '+' : ''}{fmt(delta)}
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: deltaColor, marginTop: 4 }}>
                        {isPos ? '+' : ''}{pct}%
                      </div>
                      {Math.abs(cmpToIdx - cmpFromIdx) !== 1 && (
                        <p style={{ fontSize: 10, color: T.textSec, margin: '8px 0 0', lineHeight: 1.5 }}>
                          Multi-season change, not an annual growth rate.
                        </p>
                      )}
                    </div>
                  </div>
                )
              })() : (
                <p style={{ fontSize: 13, color: T.textSec, margin: 0 }}>
                  Select two different seasons to compare.
                </p>
              )}
            </div>
          </div>

        </div>
      </section>

      </>)}

      {/* ── 4. JUNIOR CRICKET ────────────────────────────────────────────────── */}
      {story === 'junior' && (<>

      {/* Opening: compact asymmetric editorial hero — photo left, text right */}
      <section id="junior" style={{ background: T.bgDark, scrollMarginTop: 100 }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row' }}>

          {/* Photograph — left 44% */}
          <div style={{ flex: isMobile ? '0 0 240px' : '0 0 44%', position: 'relative', overflow: 'hidden', minHeight: isMobile ? 240 : 320 }}>
            <img
              src="/images/participation-junior-cricket.webp"
              alt="Children from diverse backgrounds learning cricket with a coach, using beginner equipment"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%', display: 'block' }}
            />
            <span style={{ position: 'absolute', bottom: 10, right: 14, fontSize: 10, color: 'rgba(255,255,255,0.65)', fontFamily: C.fontSans, pointerEvents: 'none' }}>
              Illustrative image (AI-generated)
            </span>
          </div>

          {/* Headline + narrative — right 56% */}
          <div style={{ flex: '1 1 0', padding: isMobile ? '28px 24px 32px' : `44px clamp(28px,4vw,52px) 40px 36px`, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: T.brass, marginBottom: 14 }}>
              The Next Generation
            </p>
            <h2 style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.75rem, 2.6vw, 2.6rem)', color: '#FFFFFF', lineHeight: 1.1, marginBottom: 16, maxWidth: 440 }}>
              Are more children starting cricket?
            </h2>
            <p style={{ fontSize: '0.95rem', color: T.textDark, lineHeight: 1.7, maxWidth: 400 }}>
              Woolworths Cricket Blast enrolments have grown strongly since 2019-20. The latest figure is a pre-census estimate, suggesting at least 90,000 children enrolled in 2025-26.
            </p>
          </div>

        </div>
      </section>

      {/* Stats: white editorial figures */}
      <section style={{ background: T.bgWhite, borderTop: `1px solid ${T.divLight}` }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: `28px clamp(28px,4vw,52px)` }}>
          <div style={{ display: 'flex', gap: isMobile ? 24 : 48, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(2.4rem,3.6vw,3.2rem)', fontWeight: 800, letterSpacing: '-0.03em', color: T.textPrim, display: 'block', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                90,000+
              </span>
              <span style={{ fontSize: 11, color: T.textSec, fontWeight: 500, marginTop: 6, display: 'block' }}>
                Woolworths Cricket Blast enrolments, 2025-26
              </span>
              <span style={{ fontSize: 10, color: T.terra, fontWeight: 600, marginTop: 3, display: 'block' }}>
                Pre-census estimate (CA April 2026 press release)
              </span>
            </div>
            <div style={{ borderLeft: isMobile ? 'none' : `1px solid ${T.divLight}`, paddingLeft: isMobile ? 0 : 48, borderTop: isMobile ? `1px solid ${T.divLight}` : 'none', paddingTop: isMobile ? 24 : 0 }}>
              <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(1.8rem,2.6vw,2.4rem)', fontWeight: 800, color: T.green, letterSpacing: '-0.02em', lineHeight: 1, display: 'block', fontVariantNumeric: 'tabular-nums' }}>
                +52%
              </span>
              <span style={{ fontSize: 11, color: T.textSec, fontWeight: 500, marginTop: 6, display: 'block' }}>Since 2019-20</span>
              <span style={{ fontSize: 10, color: T.textSec, marginTop: 2, display: 'block' }}>Up from approx. 59,300 in the baseline season</span>
            </div>
            {!isMobile && (
              <div style={{ marginLeft: 'auto', maxWidth: 260, paddingTop: 4 }}>
                <p style={{ fontSize: 10, color: T.textSec, lineHeight: 1.6, margin: 0 }}>
                  Blast enrolments measure one entry-level programme. Total junior cricket participation is broader and cannot be determined from published census data alone.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Chart: white analytical section */}
      <section style={{ background: T.bgWhite, borderTop: `1px solid ${T.divLight}`, padding: `36px 0 32px` }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: `0 clamp(28px,4vw,52px)` }}>

          {/* Section header + editorial tabs */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24, marginBottom: 20, flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
            <div>
              <h3 style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.1rem,1.6vw,1.45rem)', color: T.textPrim, lineHeight: 1.2, marginBottom: 4 }}>
                Enrolment history, 2019-20 to 2025-26
              </h3>
              <p style={{ fontSize: 13, color: T.textSec, lineHeight: 1.5 }}>
                Woolworths Cricket Blast registrations. Some seasons unavailable in published sources.
              </p>
            </div>
            <div style={{ display: 'flex', borderBottom: `1px solid ${T.divLight}`, flexShrink: 0, alignSelf: 'flex-end' }}>
              {(['counts', 'indexed'] as const).map(v => (
                <button key={v} onClick={() => setJuniorView(v)} style={{
                  padding: '5px 16px 7px', fontSize: 12, cursor: 'pointer', border: 'none', background: 'none',
                  fontFamily: C.fontSans, fontWeight: juniorView === v ? 700 : 400,
                  color: juniorView === v ? T.textPrim : T.textSec,
                  borderBottom: `2px solid ${juniorView === v ? T.green : 'transparent'}`,
                  marginBottom: -1, transition: 'all 0.15s',
                }}>
                  {v === 'counts' ? 'Season counts' : 'Relative growth'}
                </button>
              ))}
            </div>
          </div>

          <ReactECharts option={juniorOption} style={{ height: 280 }} notMerge={true} />

          {/* Legend */}
          <div style={{ display: 'flex', gap: 20, marginTop: 10, flexWrap: 'wrap', borderTop: `1px solid ${T.divLight}`, paddingTop: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: T.green, display: 'inline-block', flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: T.textSec }}>Confirmed census figure</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: T.bgWhite, border: `2px solid ${T.green}`, display: 'inline-block', flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: T.textSec }}>2025-26 pre-census estimate</span>
            </div>
            {juniorView === 'counts' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 20, height: 10, border: `1.5px solid ${T.divLight}`, display: 'inline-block', flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: T.textSec }}>Season not available in published sources</span>
              </div>
            )}
            {juniorView === 'indexed' && (
              <div style={{ marginTop: 2, width: '100%', fontSize: 10, color: T.textSec }}>
                * 2025-26 value is a pre-census estimate. Gap in chart indicates season not available in published sources.
              </div>
            )}
          </div>

        </div>
      </section>

      </>)}

      {/* ── 5. WOMEN'S CRICKET ───────────────────────────────────────────────── */}
      {story === 'women' && (<>

      {/* Compact charcoal headline */}
      <section id="women" style={{ background: T.bgDark, padding: isMobile ? '28px 24px 24px' : `32px clamp(28px,4vw,52px) 28px`, scrollMarginTop: 100 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: T.brass, marginBottom: 10 }}>
            Women's Cricket
          </p>
          <h2 style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.6rem, 2.8vw, 2.5rem)', color: '#FFFFFF', lineHeight: 1.1, marginBottom: 10, maxWidth: 600 }}>
            More women and girls are taking to the field.
          </h2>
          <p style={{ fontSize: '0.88rem', color: T.textDark, lineHeight: 1.6, maxWidth: 560, margin: 0 }}>
            Registered participation reached a comparable-definition high in 2023-24. Reading that figure accurately requires understanding how Cricket Australia counted it.
          </p>
        </div>
      </section>

      {/* White analytical composition — photo left, panel right */}
      <section style={{ background: T.bgWhite, borderTop: `1px solid ${T.divLight}` }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'stretch' }}>

          {/* Photograph */}
          <div style={{ flex: isMobile ? '0 0 240px' : '0 0 40%', position: 'relative', overflow: 'hidden', minHeight: isMobile ? 240 : 380 }}>
            <img
              src="/images/cricket-camaraderie-sunlit-oval.webp"
              alt="Women's community cricket participants on a suburban Australian oval"
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%', display: 'block' }}
            />
            <span style={{ position: 'absolute', bottom: 10, right: 14, fontSize: 10, color: 'rgba(255,255,255,0.65)', fontFamily: C.fontSans, pointerEvents: 'none' }}>
              Illustrative image (AI-generated)
            </span>
          </div>

          {/* Analytical panel */}
          <div style={{ flex: '1 1 0', padding: isMobile ? '24px 24px 28px' : `24px clamp(20px,3vw,36px) 28px`, borderLeft: isMobile ? 'none' : `1px solid ${T.divLight}`, borderTop: isMobile ? `1px solid ${T.divLight}` : 'none', display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Key statistics */}
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <div>
                <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(1.8rem,2.6vw,2.4rem)', fontWeight: 800, letterSpacing: '-0.03em', color: T.textPrim, display: 'block', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>93,091</span>
                <span style={{ fontSize: 11, color: T.textSec, fontWeight: 500, marginTop: 4, display: 'block' }}>Registered participants, 2023-24</span>
                <span style={{ fontSize: 10, color: T.textSec, marginTop: 1, display: 'block' }}>Broad definition (all formats)</span>
              </div>
              <div style={{ borderLeft: `1px solid ${T.divLight}`, paddingLeft: 20 }}>
                <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(1.4rem,2vw,1.9rem)', fontWeight: 800, color: T.green, letterSpacing: '-0.02em', lineHeight: 1, display: 'block', fontVariantNumeric: 'tabular-nums' }}>+18.3%</span>
                <span style={{ fontSize: 11, color: T.textSec, fontWeight: 500, marginTop: 4, display: 'block' }}>Comparable growth</span>
                <span style={{ fontSize: 10, color: T.textSec, marginTop: 1, display: 'block' }}>2022-23 to 2023-24, broad definition</span>
              </div>
            </div>

            {/* Slope chart */}
            <div>
              <ReactECharts option={wgSlopeOption} style={{ height: 200 }} notMerge={true} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: T.green, display: 'inline-block', flexShrink: 0 }} />
                <span style={{ fontSize: 10, color: T.textSec }}>Broad definition: all formats including school, Big Bash community and indoor cricket.</span>
              </div>
            </div>

            {/* Methodology note — compact, inline */}
            <div style={{ borderTop: `1px solid ${T.divLight}`, paddingTop: 12 }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: T.terra, marginBottom: 6 }}>
                Methodological note
              </p>
              <p style={{ fontSize: 11, color: T.textSec, lineHeight: 1.65, margin: 0 }}>
                Cricket Australia also published a 2022-23 count of{' '}
                <strong style={{ color: T.terra, fontVariantNumeric: 'tabular-nums' }}>50,377</strong>{' '}
                under a narrow definition covering clubs and Cricket Blast registrations only. This figure uses a different scope from the broad series and cannot be compared to either season's broad figures as a growth measure. The 18.3% comparable growth uses broad-definition figures only. The two 2022-23 counts are not independently validated non-overlapping populations.
              </p>
            </div>

          </div>
        </div>
      </section>

      </>)}

      {/* ── 6. GROWTH SIMULATOR — compact charcoal intro + white workspace ───── */}
      {story === 'target' && (<>

      {/* Compact charcoal intro */}
      <section id="target" style={{ background: T.bgDark, padding: isMobile ? '24px 24px 20px' : `28px clamp(28px,4vw,52px) 24px`, scrollMarginTop: 100 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: T.brass, marginBottom: 10 }}>
            2027 Participation Target
          </p>
          <h2 id="targets" style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.6rem, 2.6vw, 2.4rem)', color: '#FFFFFF', lineHeight: 1.1, marginBottom: 10 }}>
            The road to 850,000.
          </h2>
          <p style={{ fontSize: '0.88rem', color: T.textDark, lineHeight: 1.6, maxWidth: 560, marginBottom: 20 }}>
            One season remains before the 2027 strategy deadline. At the current estimate, cricket needs 179,817 additional registered participants, a rate of growth not seen in any recorded season.
          </p>
          <div style={{ display: 'flex', gap: 0, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ paddingRight: isMobile ? 20 : 36, marginRight: isMobile ? 20 : 36, borderRight: `1px solid ${T.divDark}` }}>
              <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(1.6rem,2.2vw,2rem)', fontWeight: 800, color: '#A7B9AB', letterSpacing: '-0.02em', lineHeight: 1, display: 'block', fontVariantNumeric: 'tabular-nums' }}>670,183</span>
              <span style={{ fontSize: 10, color: T.textDark, marginTop: 4, display: 'block' }}>2025-26 estimate [pre-census]</span>
            </div>
            <div style={{ paddingRight: isMobile ? 20 : 36, marginRight: isMobile ? 20 : 36, borderRight: `1px solid ${T.divDark}` }}>
              <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(1.6rem,2.2vw,2rem)', fontWeight: 800, color: T.terra, letterSpacing: '-0.02em', lineHeight: 1, display: 'block', fontVariantNumeric: 'tabular-nums' }}>179,817</span>
              <span style={{ fontSize: 10, color: T.textDark, marginTop: 4, display: 'block' }}>registrations required to reach 850,000</span>
            </div>
            <div style={{ marginTop: isMobile ? 16 : 0 }}>
              <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(1.6rem,2.2vw,2rem)', fontWeight: 800, color: T.brass, letterSpacing: '-0.02em', lineHeight: 1, display: 'block', fontVariantNumeric: 'tabular-nums' }}>~26.8%</span>
              <span style={{ fontSize: 10, color: T.textDark, marginTop: 4, display: 'block' }}>growth required in one season</span>
            </div>
          </div>
          <p style={{ fontSize: 10, color: 'rgba(208,214,209,0.5)', marginTop: 12, lineHeight: 1.5 }}>
            Source: CA FY26 Annual Report. The 2025-26 figure is an estimate, not a confirmed census result.
          </p>
        </div>
      </section>

      {/* White analytical workspace */}
      <section style={{ background: T.bgWhite, borderTop: `1px solid ${T.divLight}` }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: `28px clamp(28px,4vw,52px) 36px` }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '5fr 7fr', gap: isMobile ? 32 : 52, alignItems: 'start' }}>

            {/* Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingRight: isMobile ? 0 : 24, borderRight: isMobile ? 'none' : `1px solid ${T.divLight}` }}>

              {/* Prominent rate display */}
              <div>
                <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(2.6rem,3.8vw,3.4rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: simRate < 0 ? T.terra : simRate === 0 ? T.textSec : T.green }}>
                  {simRate > 0 ? '+' : ''}{simRate.toFixed(1)}%
                </span>
                <span style={{ fontSize: 12, color: T.textSec, display: 'block', marginTop: 5 }}>Annual growth rate</span>
              </div>

              {/* Slider */}
              <div>
                <input type="range" min="-5" max="35" step="0.5" value={simRate}
                  onChange={e => setSimRate(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: T.green, cursor: 'pointer' }}
                  aria-label="Annual growth rate"
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: T.textSec, marginTop: 2 }}>
                  <span>−5%</span><span>+35%</span>
                </div>
              </div>

              <div style={{ borderTop: `1px solid ${T.divLight}` }} />

              {/* Scenario presets */}
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: T.textSec, marginBottom: 8 }}>Scenarios</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {[
                    { label: 'Recent trend',  note: '+1.3%',                                       rate: 1.3 },
                    { label: 'Recovery peak', note: '+11.0%',                                      rate: 11.0 },
                    { label: 'Required',      note: `~${(SIM_REQUIRED_RATE * 100).toFixed(1)}%`,   rate: SIM_REQUIRED_RATE * 100 },
                    { label: 'Flat',          note: '0%',                                          rate: 0 },
                    { label: 'Decline',       note: '−1%',                                         rate: -1.0 },
                  ].map(({ label, note, rate }) => {
                    const active = Math.abs(simRate - rate) < 0.01
                    return (
                      <button key={label} onClick={() => setSimRate(rate)} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '5px 0', border: 'none', background: 'none', cursor: 'pointer',
                        fontFamily: C.fontSans, textAlign: 'left' as const, width: '100%',
                        borderBottom: `1px solid ${active ? T.green : 'transparent'}`,
                      }}>
                        <span style={{ fontSize: 12, color: active ? T.textPrim : T.textSec, fontWeight: active ? 700 : 400 }}>{label}</span>
                        <span style={{ fontSize: 12, color: active ? T.green : T.textSec, fontWeight: active ? 700 : 400, fontVariantNumeric: 'tabular-nums' }}>{note}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <p style={{ fontSize: 10, color: T.textSec, lineHeight: 1.5, margin: 0 }}>
                [SIMULATION] Hypothetical only. Baseline: CA FY26 Annual Report (670,183, 2025-26 estimate).
              </p>
            </div>

            {/* Chart panel */}
            <div>

              {/* Editorial underline tabs */}
              <div style={{ display: 'flex', borderBottom: `1px solid ${T.divLight}`, marginBottom: 20 }}>
                {(['gap', 'projections'] as const).map(v => (
                  <button key={v} onClick={() => setTargetView(v)} style={{
                    padding: '5px 16px 7px', fontSize: 12, cursor: 'pointer', border: 'none', background: 'none',
                    fontFamily: C.fontSans, fontWeight: targetView === v ? 700 : 400,
                    color: targetView === v ? T.textPrim : T.textSec,
                    borderBottom: `2px solid ${targetView === v ? T.green : 'transparent'}`,
                    marginBottom: -1,
                  }}>
                    {v === 'gap' ? 'Target gap' : 'Compare projections'}
                  </button>
                ))}
              </div>

              {targetView === 'gap' ? (() => {
                const rate = simRate
                const proj = simProjected
                const gap  = Math.abs(simGap)
                const maxScale = Math.max(Math.round(animatedProjected), PARTICIPATION_TARGET) * 1.09
                const targetLinePct = (PARTICIPATION_TARGET / maxScale) * 100
                const baselinePct   = (SIM_BASELINE / maxScale) * 100
                const projPct       = (Math.max(Math.round(animatedProjected), 0) / maxScale) * 100
                const projColor = simRate < 0 ? T.terra : T.green

                let insight: string
                if (rate < 0) {
                  insight = `Registrations fall to ${fmt(proj)} in 2026-27, widening the shortfall to ${fmt(gap)}.`
                } else if (rate === 0) {
                  insight = `With no growth, registrations hold at ${fmt(proj)}. The gap to target stays at ${fmt(gap)}.`
                } else if (simGap <= 0 && gap > 0) {
                  insight = `The 850,000 target would be reached with a surplus of ${fmt(gap)}. No season in the available data has achieved this rate.`
                } else if (simGap <= 0) {
                  insight = `The 850,000 target would be precisely met at this growth rate. No season in the available data has achieved this.`
                } else if (rate <= 11) {
                  insight = `Registrations reach ${fmt(proj)} in 2026-27, still ${fmt(gap)} short of the target.`
                } else {
                  insight = `At ${rate.toFixed(1)}%, well above any recorded season, registrations would reach ${fmt(proj)}.`
                }

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

                    {[
                      { label: '2025-26 estimate',       pct: baselinePct, color: '#A7B9AB', value: SIM_BASELINE,                  animated: false },
                      { label: 'Your scenario, 2026-27', pct: projPct,     color: projColor, value: Math.round(animatedProjected),  animated: true  },
                    ].map(({ label, pct, color, value, animated }, i) => (
                      <div key={i}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
                          <span style={{ fontSize: 11, color: T.textSec, fontWeight: 500 }}>{label}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: i === 1 && simVerdict === 'achieved' ? T.green : T.textPrim }}>
                            {fmt(value)}{i === 1 && simVerdict === 'achieved' ? ' ✓' : ''}
                          </span>
                        </div>
                        <div style={{ position: 'relative', height: 16 }}>
                          <div style={{ position: 'absolute', inset: 0, background: `${color}22` }} />
                          <div style={{
                            position: 'absolute', left: 0, top: 0, bottom: 0,
                            width: `${pct}%`, background: color, opacity: i === 0 ? 0.9 : 0.75,
                            transition: animated && !reducedMotion ? 'width 0.4s ease' : 'none',
                          }} />
                          <div style={{ position: 'absolute', top: -3, bottom: -3, left: `${targetLinePct}%`, width: 1.5, background: T.brass }} />
                        </div>
                      </div>
                    ))}

                    {/* Scale axis */}
                    <div style={{ position: 'relative', fontSize: 10, color: T.textSec, height: 16 }}>
                      <span style={{ position: 'absolute', left: 0 }}>0</span>
                      <span style={{ position: 'absolute', left: `${targetLinePct}%`, transform: 'translateX(-50%)', color: T.brass, fontWeight: 600, whiteSpace: 'nowrap' }}>
                        850,000
                      </span>
                      {projPct > targetLinePct + 8 && (
                        <span style={{ position: 'absolute', right: 0, color: T.green, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                          {fmt(Math.round(animatedProjected))}
                        </span>
                      )}
                    </div>

                    {/* Gap or surplus */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, paddingTop: 6, borderTop: `1px solid ${T.divLight}` }}>
                      <span style={{ fontFamily: C.fontSans, fontSize: 'clamp(1.4rem,2vw,1.8rem)', fontWeight: 800, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em', color: simGap <= 0 ? T.green : T.terra }}>
                        {simGap <= 0 ? `+${fmt(Math.max(-Math.round(simGap), 0))}` : fmt(Math.round(simGap))}
                      </span>
                      <span style={{ fontSize: 12, color: T.textSec }}>
                        {simGap <= 0 ? 'above the target' : 'short of the target'}
                      </span>
                    </div>

                    <p style={{ fontSize: 12, color: T.textSec, lineHeight: 1.65, margin: 0 }}>{insight}</p>

                  </div>
                )
              })() : (
                <div>
                  <ReactECharts option={scenarioFanOption} style={{ height: 260 }} notMerge={false} />
                  <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 20, borderTop: `2px dashed ${T.brass}` }} />
                      <span style={{ fontSize: 11, color: T.textSec }}>Target 850,000 (+{(SIM_REQUIRED_RATE * 100).toFixed(1)}%)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 20, borderTop: `2px dashed ${T.terra}` }} />
                      <span style={{ fontSize: 11, color: T.textSec }}>COVID recovery peak (+11.0%, 2021-22)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 20, borderTop: `2.5px solid ${T.green}` }} />
                      <span style={{ fontSize: 11, color: T.textSec }}>Your scenario</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 10, color: T.textSec, marginTop: 10, lineHeight: 1.5 }}>
                    [SIMULATION] Hypothetical only. All projections from the 2025-26 estimate baseline.
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>
      </section>

      </>)}

      {/* ── 7. EDITORIAL CONCLUSION ──────────────────────────────────────────── */}
      {story === 'findings' && (<>

      {/* Dark atmospheric header */}
      <section id="closing" style={{ background: T.bgDark, padding: isMobile ? '28px 24px 24px' : `36px clamp(28px,4vw,52px) 28px`, scrollMarginTop: 100 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: T.brass, marginBottom: 12 }}>
            What The Data Shows
          </p>
          <h2 style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.75rem, 3vw, 2.75rem)', color: '#FFFFFF', lineHeight: 1.12, maxWidth: 760 }}>
            Cricket is growing. The pace is not yet enough.
          </h2>
        </div>
      </section>

      {/* White analytical section — findings + CTA */}
      <section style={{ background: T.bgWhite, borderTop: `1px solid ${T.divLight}`, padding: '0 0 32px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: `0 clamp(24px, 5vw, 64px)` }}>

          {/* Three findings — editorial divider rows */}
          <div style={{ borderTop: `2px solid ${T.divLight}`, marginBottom: 0 }}>
            {[
              {
                stat: '94%',
                label: 'Of pre-pandemic registered peak',
                note: `Participation reached ${fmt(latestTotalValue)} in 2024-25, up from a pandemic low of ${fmt(pandemicLow)}. The 2019-20 pre-pandemic peak of ${fmt(prePandemicPeak)} has not been fully recovered.`,
              },
              {
                stat: '+52%',
                label: 'Cricket Blast growth since 2019-20',
                note: 'Entry-level junior registrations have grown strongly. Whether children continue into club cricket is not measurable from published data.',
              },
              {
                stat: `~${Math.round(GAP_FROM_2024_25 / 1000)}k`,
                label: 'Registered participants still needed',
                note: 'At recent growth rates the 850,000 target by 2027 is not on track. The gap requires sustained acceleration well above any recorded season.',
              },
            ].map((item, i) => (
              <div key={i} style={{
                display: isMobile ? 'block' : 'grid',
                gridTemplateColumns: '130px 1fr',
                gap: isMobile ? 0 : 40,
                padding: '20px 0',
                borderBottom: `1px solid ${T.divLight}`,
                alignItems: 'start',
              }}>
                <div style={{ marginBottom: isMobile ? 8 : 0 }}>
                  <div style={{
                    fontFamily: C.fontSans,
                    fontSize: 'clamp(2rem,3vw,2.6rem)',
                    fontWeight: 800,
                    color: T.green,
                    lineHeight: 1,
                    letterSpacing: '-0.02em',
                    fontVariantNumeric: 'tabular-nums',
                  }}>{item.stat}</div>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: T.textPrim, marginBottom: 6 }}>{item.label}</div>
                  <p style={{ fontSize: 13, color: T.textSec, lineHeight: 1.65, margin: 0 }}>{item.note}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Bridge to Atlas + CTA */}
          <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', gap: 24, paddingTop: 28 }}>
            <div style={{ flex: 1, maxWidth: 480 }}>
              <p style={{ fontSize: 14, color: T.textSec, lineHeight: 1.65, margin: 0 }}>
                The Victorian Opportunity Atlas maps participation alongside ground access, population density and demographic data, turning national trends into local opportunity.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', flexShrink: 0 }}>
              <a href="/#/atlas" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', background: T.green, color: '#FFFFFF', borderRadius: 6, fontSize: 13, fontWeight: 700, textDecoration: 'none', fontFamily: C.fontSans, letterSpacing: '0.01em' }}>
                Explore the Opportunity Atlas →
              </a>
              <a href="#methodology" onClick={e => { e.preventDefault(); document.getElementById('methodology')?.scrollIntoView({ behavior: 'smooth' }) }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', border: `1px solid ${T.divLight}`, color: T.textSec, borderRadius: 6, fontSize: 13, fontWeight: 600, textDecoration: 'none', fontFamily: C.fontSans }}>
                Behind the data
              </a>
            </div>
          </div>

        </div>
      </section>

      </>)}

      {/* ── 8. BEHIND THE DATA ───────────────────────────────────────────────── */}
      {story === 'methodology' && (<>

      {/* Dark atmospheric header */}
      <section style={{ background: T.bgDark, padding: isMobile ? '28px 24px 24px' : `36px clamp(28px,4vw,52px) 28px` }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: T.brass, marginBottom: 12 }}>
            Methodology
          </p>
          <h2 id="methodology" style={{ fontFamily: C.fontSerif, fontWeight: 700, fontSize: 'clamp(1.5rem, 2.5vw, 2.25rem)', color: '#FFFFFF', lineHeight: 1.2 }}>
            What these figures measure, and what they do not.
          </h2>
        </div>
      </section>

      {/* White accordion section */}
      <section style={{ background: T.bgWhite, borderTop: `1px solid ${T.divLight}`, padding: '0 0 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: `0 clamp(28px,4vw,52px)` }}>
          {[
            {
              id: 'what-counts',
              title: 'What registered participation counts, and what it does not',
              body: "The annual cricket census measures registered participants: individuals who sign up to play through Cricket Australia's official network, including clubs, schools, the Woolworths Cricket Blast programme and other affiliated competitions. It does not count people who play backyard or unregistered social cricket, nor does it capture spectators or volunteers. Registered participation is a measure of formal engagement, not total interest in the sport.",
            },
            {
              id: 'source-quality',
              title: 'Source quality and data confidence',
              body: "Data quality varies by season. Primary source records come directly from cricket.com.au census articles. Secondary source records are taken from press wire syndications and third-party sports reporting sites, which are generally reliable but have not been directly verified against the original CA release. The 2025-26 total (670,183) comes from the CA FY26 Annual Report; the primary census article has not been confirmed at the time of publication.",
            },
            {
              id: 'wg-methodology',
              title: "Women's cricket measurement",
              body: "Cricket Australia has used different definitions to count women and girls participation at different points in time. The 2022-23 census article (published contemporaneously) counted 50,377 using a narrow definition covering clubs and Blast registrations. The FY24 Annual Report later counted 78,679 for the same season using a broader all-formats definition that includes all participation pathways. The two figures are not equivalent and cannot be used to calculate a single consistent time series. This analysis uses the broad definition throughout where available and plots the narrow 2022-23 figure separately to preserve the distinction.",
            },
            {
              id: 'limitations',
              title: 'What this analysis cannot determine',
              body: "Published census data contains only aggregate participation counts. It is not possible to determine whether individual Blast participants join junior clubs, what proportion of registered players are new to cricket versus returning participants, regional or demographic breakdowns beyond what CA explicitly publishes, or what percentage of participants remain active across seasons. These questions require individual-level registration data that is not available in published sources.",
            },
          ].map(({ id, title, body }) => (
            <div key={id} style={{ borderTop: `1px solid ${T.divLight}` }}>
              <button
                onClick={() => setOpenAccordion(p => p === id ? null : id)}
                aria-expanded={openAccordion === id}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: C.fontSans, gap: 16 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: T.textPrim }}>{title}</span>
                <ChevronDown size={18} style={{ color: T.textSec, flexShrink: 0, transform: openAccordion === id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>
              {openAccordion === id && (
                <div style={{ paddingBottom: 20 }}>
                  <p style={{ fontSize: 14, color: T.textSec, lineHeight: 1.75, margin: 0 }}>{body}</p>
                </div>
              )}
            </div>
          ))}
          <div style={{ borderTop: `1px solid ${T.divLight}` }} />
        </div>
      </section>

      </>)}

      {/* Story navigation — prev / next */}
      <StoryNav story={story} />

      {/* Floating story navigation arrows */}
      {prevStory && (
        <Link to={`/participation/${prevStory.slug}`} className="pp-sa pp-sa-prev"
          aria-label={`Previous: ${prevStory.label}`}
          style={{ position: 'fixed', left: 16, top: '50vh', transform: 'translateY(-50%)', zIndex: 25 }}>
          <div className="pp-sa-circle">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 5L7 10L12 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <span className="pp-sa-label pp-sa-label-prev">
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(245,243,237,.4)', display: 'block', marginBottom: 2 }}>{String(storyIdx).padStart(2,'0')}</span>
            <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: 'rgba(245,243,237,.65)' }}>{prevStory.label.toUpperCase()}</span>
          </span>
        </Link>
      )}
      {nextStory && (
        <Link to={`/participation/${nextStory.slug}`} className="pp-sa pp-sa-next"
          aria-label={`Next: ${nextStory.label}`}
          style={{ position: 'fixed', right: 16, top: '50vh', transform: 'translateY(-50%)', zIndex: 25, flexDirection: 'row-reverse' }}>
          <div className="pp-sa-circle">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M8 5L13 10L8 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <span className="pp-sa-label pp-sa-label-next">
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: 'rgba(245,243,237,.4)', display: 'block', marginBottom: 2 }}>{String(storyIdx + 2).padStart(2,'0')}</span>
            <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '.1em', color: '#5FAD82' }}>{nextStory.label.toUpperCase()}</span>
          </span>
        </Link>
      )}

      {/* Back-to-top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 200,
          width: 36, height: 36, borderRadius: '50%',
          background: '#1D2320', border: `1px solid rgba(245,243,237,0.18)`,
          boxShadow: '0 2px 8px rgba(21,35,49,0.10)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          opacity: showBackToTop ? 1 : 0,
          pointerEvents: showBackToTop ? 'auto' : 'none',
          transition: reducedMotion ? 'none' : 'opacity 0.3s',
        }}
      >
        <ChevronDown size={16} color="rgba(245,243,237,0.60)" style={{ transform: 'rotate(180deg)' }} />
      </button>
    </div>
  )
}
