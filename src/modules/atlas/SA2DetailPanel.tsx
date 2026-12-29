import { useState, useRef, useEffect } from 'react'
import { X, Info } from 'lucide-react'
import type { SA2Record, ComputedScore, AtlasMetric } from '../../types'

interface SA2DetailPanelProps {
  sa2: SA2Record
  score: ComputedScore | undefined
  totalEligible: number
  activeModel: string
  comparedCodes: string[]
  onClose: () => void
  onMetricChange: (m: AtlasMetric) => void
  onToggleCompare: (code: string) => void
}

function fmt(val: number | null | undefined, dp = 0): string {
  if (val == null) return 'n/a'
  return val.toLocaleString('en-AU', { maximumFractionDigits: dp, minimumFractionDigits: dp })
}

// Pavilion charcoal header + editorial ivory content
const C = {
  bg:       '#191B1A',
  white:    '#FFFFFF',
  content:  '#F7F6F1',
  textSec:  '#BFC4BF',
  textDim:  '#8A8D8A',
  gold:     '#E5C878',
  active:   '#191B1A',
  emerald:  '#087F5B',
  terra:    '#925B36',
  divider:  '#3C403D',
  divLight: '#D8D7D0',
  ink:      '#252824',
  inkSec:   '#565B55',
}

const SS = "'Inter', system-ui, sans-serif"
const SR = "'Newsreader', Georgia, serif"

type Tab = 'overview' | 'evidence' | 'stability'

const MODEL_LABELS: Record<string, string> = {
  baseline: 'Baseline',
  youth:    'Youth focus',
  access:   'Access focus',
  equity:   'Equity focus',
  custom:   'Custom weights',
}

function rankSummary(rank: number, total: number): string {
  if (rank === 1) return 'Highest-ranked community under this model.'
  if (rank <= 5) return `Top 5 of ${total} eligible communities.`
  const pct = rank / total
  if (pct <= 0.02) return `Top 2% of ${total} eligible communities.`
  if (pct <= 0.05) return `Top 5% of ${total} eligible communities.`
  if (pct <= 0.10) return `Top 10% of ${total} eligible communities.`
  if (pct <= 0.25) return `Top quarter of ${total} eligible communities.`
  if (pct <= 0.50) return `Ranked in the upper half of ${total} communities.`
  return `Ranked ${rank} of ${total} eligible communities.`
}

// Data-driven insight — describes evidence only, no causal claims [PROXY MEASURE]
function generateInsight(sa2: SA2Record): string | null {
  const fac  = sa2.facility_count_canonical
  const pop  = sa2.pop_5_17_approx
  const dist = sa2.nearest_facility_km
  const irsd = sa2.irsd_decile
  if (fac === 0 && pop != null && pop > 12000)
    return `An estimated ${pop.toLocaleString('en-AU')} young residents with no cricket grounds recorded within the area boundary.`
  if (fac === 0 && dist != null && dist > 8)
    return `No recorded grounds within this area. The nearest is ${dist.toFixed(1)} km by straight-line distance.`
  if (irsd != null && irsd <= 2 && fac === 0)
    return `High relative disadvantage (IRSD decile ${irsd}) combined with no recorded cricket grounds within the boundary.`
  if (irsd != null && irsd <= 3 && fac === 0)
    return `Above-average relative disadvantage (IRSD decile ${irsd}) and no recorded cricket grounds within the area boundary.`
  if (fac != null && fac > 4 && dist != null)
    return `${fac} cricket grounds recorded within this area; the nearest is ${dist.toFixed(1)} km by straight-line distance.`
  if (fac != null && fac > 4)
    return `${fac} cricket grounds recorded within this area boundary.`
  if (pop != null && pop > 18000)
    return `An estimated ${pop.toLocaleString('en-AU')} young residents, among the larger youth populations in this analysis.`
  if (irsd === 1)
    return `Highest disadvantage band (IRSD decile 1), indicating high relative socioeconomic disadvantage in this area.`
  return null
}

function Rule({ tight }: { tight?: boolean }) {
  return <div style={{ height: 1, background: C.divLight, margin: tight ? '8px 0' : '12px 0' }} />
}

function DataRow({ label, value, note, accent }: { label: string; value: string; note?: string; accent?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, padding: '7px 0' }}>
      <span style={{ fontSize: 13, color: C.inkSec, fontFamily: SS, lineHeight: 1.3, flex: 1 }}>{label}</span>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <span style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: accent ? C.terra : C.ink, fontFamily: SS }}>{value}</span>
        {note && <p style={{ fontSize: 11, color: C.inkSec, margin: '1px 0 0', fontFamily: SS }}>{note}</p>}
      </div>
    </div>
  )
}

function ExpandSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: `1px solid ${C.divLight}` }}>
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 0', background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <span style={{ fontSize: 13, fontWeight: 500, color: C.ink, fontFamily: SS }}>{title}</span>
        <span style={{ fontSize: 10, color: C.inkSec, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s', flexShrink: 0 }}>&#9660;</span>
      </button>
      {open && <div style={{ paddingBottom: 12 }}>{children}</div>}
    </div>
  )
}

function StabilitySegments({ count }: { count: number | null }) {
  if (count == null) return <p style={{ fontSize: 13, color: C.inkSec, fontFamily: SS }}>Stability data unavailable.</p>
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 6 }}>
        <span style={{ fontSize: 44, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: C.ink, lineHeight: 1, fontFamily: SS }}>{count}</span>
        <span style={{ fontSize: 20, fontWeight: 400, color: C.inkSec, fontFamily: SS }}>/ 8</span>
      </div>
      <p style={{ fontSize: 13, color: C.inkSec, fontFamily: SS, margin: '0 0 10px', lineHeight: 1.3 }}>
        configurations where this community ranks as high priority
      </p>
      <div style={{ display: 'flex', gap: 4 }}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} title={`Configuration ${i + 1}`} style={{ flex: 1, height: 8, borderRadius: 2, background: i < count ? C.gold : 'rgba(37,40,36,0.1)' }} />
        ))}
      </div>
    </div>
  )
}

// Stat cell — links profile data to map metric
function StatCell({ label, value, note, tooltip, metric, onMetricChange, borderRight, borderBottom, accent }: {
  label: string
  value: string
  note: string
  tooltip?: string
  metric: AtlasMetric
  onMetricChange: (m: AtlasMetric) => void
  borderRight?: boolean
  borderBottom?: boolean
  accent?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      role="button"
      tabIndex={0}
      title={tooltip ?? `View ${label.toLowerCase()} on map`}
      onClick={() => onMetricChange(metric)}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onMetricChange(metric) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: '14px 14px',
        borderRight: borderRight ? `1px solid ${C.divLight}` : 'none',
        borderBottom: borderBottom ? `1px solid ${C.divLight}` : 'none',
        cursor: 'pointer',
        background: hovered ? 'rgba(21,86,61,0.04)' : 'transparent',
        transition: 'background 0.12s',
        outline: 'none',
      }}
    >
      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.inkSec, margin: '0 0 5px', fontFamily: SS }}>
        {label}
      </p>
      <p style={{ fontSize: 28, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: hovered ? C.active : accent ? C.terra : C.ink, margin: 0, lineHeight: 1.1, fontFamily: SS, transition: 'color 0.12s' }}>
        {value}
      </p>
      <p style={{ fontSize: 11, color: C.inkSec, margin: '3px 0 0', lineHeight: 1.35, fontFamily: SS }}>
        {note}
      </p>
    </div>
  )
}

export function SA2DetailPanel({ sa2, score, totalEligible, activeModel, comparedCodes, onClose, onMetricChange, onToggleCompare }: SA2DetailPanelProps) {
  const [tab,          setTab]          = useState<Tab>('overview')
  const [researchOpen, setResearchOpen] = useState(false)
  const [scoreDim,     setScoreDim]     = useState(false)
  const [scoreDelta,   setScoreDelta]   = useState<{ score: number } | null>(null)
  const prevRef = useRef<{ score: number; sa2Code: string } | undefined>(undefined)

  const fac  = sa2.facility_count_canonical
  const irsd = sa2.irsd_decile
  const ieo  = sa2.ieo_decile

  const irsdLabel = irsd == null ? 'n/a'
    : irsd <= 2 ? 'High relative disadvantage'
    : irsd <= 4 ? 'Above-average disadvantage'
    : irsd <= 6 ? 'Around average'
    : irsd <= 8 ? 'Below-average disadvantage'
    : 'Low relative disadvantage'

  const noMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const tr = (val: string) => noMotion ? 'none' : val

  const isCompared = comparedCodes.includes(sa2.sa2_code)
  const canCompare = isCompared || comparedCodes.length < 3

  const insight = generateInsight(sa2)

  useEffect(() => { setTab('overview') }, [sa2.sa2_code])

  useEffect(() => {
    if (!score) return
    const curr = { score: score.score, sa2Code: sa2.sa2_code }
    if (prevRef.current && prevRef.current.sa2Code === sa2.sa2_code && Math.abs(prevRef.current.score - curr.score) > 0.5) {
      const delta = { score: curr.score - prevRef.current.score }
      setScoreDelta(delta)
      setScoreDim(true)
      const t1 = setTimeout(() => setScoreDim(false), 300)
      const t2 = setTimeout(() => setScoreDelta(null), 2500)
      prevRef.current = curr
      return () => { clearTimeout(t1); clearTimeout(t2) }
    }
    prevRef.current = curr
  }, [score?.score, sa2.sa2_code])

  const markerPct = score
    ? Math.max(0, Math.min(100, (1 - (score.rank - 1) / Math.max(totalEligible - 1, 1)) * 100))
    : 50

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <style>{`
        @keyframes fadeDelta {
          0%  { opacity: 1; }
          70% { opacity: 1; }
          100%{ opacity: 0; }
        }
        @keyframes scoreReveal {
          from { opacity: 0; transform: scale(0.80) translateY(4px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes rankReveal {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      {/* ── Deep pavilion green header ── */}
      <div style={{ background: C.bg, padding: '12px 14px 10px', flexShrink: 0, position: 'relative', overflow: 'hidden' }}>

        {/* Cricket oval geometry — decorative background detail */}
        <svg
          style={{ position: 'absolute', right: -8, bottom: -16, opacity: 0.07, pointerEvents: 'none', userSelect: 'none' }}
          width="150" height="110" viewBox="0 0 150 110" aria-hidden="true"
        >
          <ellipse cx="75" cy="55" rx="72" ry="50" fill="none" stroke="white" strokeWidth="1.5" />
          <ellipse cx="75" cy="55" rx="46" ry="32" fill="none" stroke="white" strokeWidth="0.8" />
          <rect x="67" y="27" width="16" height="56" fill="none" stroke="white" strokeWidth="0.8" />
          <line x1="62" y1="39" x2="88" y2="39" stroke="white" strokeWidth="0.8" />
          <line x1="62" y1="71" x2="88" y2="71" stroke="white" strokeWidth="0.8" />
        </svg>

        {/* Row 1: name + close */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', color: C.textDim, margin: '0 0 3px', fontFamily: SS }}>
              Selected community
            </p>
            <h2 style={{ fontSize: 24, fontFamily: SR, fontWeight: 400, color: C.white, lineHeight: 1.15, margin: 0 }}>
              {sa2.sa2_name}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close community profile"
            style={{
              padding: 5, borderRadius: 3, flexShrink: 0, marginTop: 2,
              color: C.textDim, background: 'rgba(255,255,255,0.08)',
              border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center',
              transition: tr('background 0.15s, color 0.15s'),
            }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(255,255,255,0.14)'; el.style.color = C.white }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(255,255,255,0.08)'; el.style.color = C.textDim }}
          >
            <X size={12} />
          </button>
        </div>

        {/* Row 2: score + rank — 2-column */}
        {score && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, opacity: scoreDim ? 0.3 : 1, transition: tr('opacity 0.25s') }}>

            {/* Score column */}
            <div
              title="Composite research index on a 0–100 scale. Higher values indicate stronger relative opportunity under the selected model. Not a participation rate, probability or guarantee of future growth."
              style={{ flexShrink: 0 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.11em', textTransform: 'uppercase', color: C.textSec, fontFamily: SS }}>
                  Opportunity score
                </span>
                <span style={{ fontSize: 9, color: C.textDim, cursor: 'help' }} aria-label="What is this?">ℹ</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline' }}>
                <span style={{ fontSize: 60, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: C.gold, lineHeight: 1, fontFamily: SS, animation: noMotion ? 'none' : 'scoreReveal 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards' }}>
                  {Math.round(score.score)}
                </span>
                {scoreDelta && !noMotion && (
                  <span style={{
                    fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums',
                    color: scoreDelta.score > 0 ? C.emerald : C.terra,
                    marginLeft: 5, alignSelf: 'center',
                    animation: 'fadeDelta 2.5s forwards',
                    flexShrink: 0,
                  }}>
                    {scoreDelta.score > 0 ? '+' : ''}{Math.round(scoreDelta.score)}
                  </span>
                )}
              </div>
              {/* Progress bar */}
              <div style={{ width: 72, height: 2, background: 'rgba(255,255,255,0.1)', borderRadius: 1, margin: '4px 0 2px' }}>
                <div style={{
                  height: 2,
                  width: `${score.score}%`,
                  maxWidth: '100%',
                  background: C.gold,
                  borderRadius: 1,
                  transition: tr('width 0.6s cubic-bezier(0.4,0,0.2,1)'),
                }} />
              </div>
              <span style={{ fontSize: 10, color: C.textDim, fontFamily: SS }}>/ 100</span>
            </div>

            {/* Rank column */}
            <div
              style={{ flex: 1, paddingTop: 16 }}
              title="Position among eligible Victorian communities under the active scoring model. Rank 1 represents the highest-ranked community."
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textSec, fontFamily: SS }}>Rank</span>
                <span style={{ fontSize: 9, color: C.textDim, cursor: 'help' }} aria-label="About ranking">ℹ</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 6 }}>
                <span style={{ fontSize: 36, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: C.white, lineHeight: 1, fontFamily: SS, animation: noMotion ? 'none' : 'rankReveal 0.35s cubic-bezier(0.4,0,0.2,1) 0.08s forwards', opacity: 0 }}>
                  #{score.rank}
                </span>
                <span style={{ fontSize: 11, color: C.textSec, fontFamily: SS }}>of {totalEligible}</span>
              </div>
              {/* Rank strip */}
              <div style={{ position: 'relative', height: 3, background: 'rgba(255,255,255,0.12)', borderRadius: 2, marginBottom: 4 }}>
                <div style={{
                  position: 'absolute',
                  left: `${markerPct}%`,
                  top: '50%',
                  width: 7, height: 7,
                  borderRadius: '50%',
                  background: C.white,
                  transform: 'translate(-50%, -50%)',
                  transition: tr('left 0.6s cubic-bezier(0.4,0,0.2,1)'),
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 9, color: C.textDim, fontFamily: SS }}>Lowest</span>
                <span style={{ fontSize: 9, color: C.textDim, fontFamily: SS }}>Highest</span>
              </div>
              <p style={{ fontSize: 10, color: C.textSec, fontFamily: SS, margin: 0, lineHeight: 1.4 }}>
                {rankSummary(score.rank, totalEligible)}
              </p>
            </div>
          </div>
        )}

        {/* Row 3: model chip + compare button */}
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 7px', background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}>
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: C.gold, flexShrink: 0 }} />
            <span style={{ fontSize: 9, color: C.textSec, fontFamily: SS, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {MODEL_LABELS[activeModel] ?? activeModel}
            </span>
          </div>
          <span style={{ fontSize: 9, color: C.textDim, fontFamily: SS }}>model</span>
          <div style={{ flex: 1 }} />
          {canCompare ? (
            <button
              onClick={() => onToggleCompare(sa2.sa2_code)}
              aria-pressed={isCompared}
              style={{
                fontSize: 11, fontWeight: 500, padding: '5px 12px', borderRadius: 3, cursor: 'pointer', fontFamily: SS,
                background: isCompared ? 'rgba(229,200,120,0.20)' : 'rgba(255,255,255,0.12)',
                border: `1.5px solid ${isCompared ? 'rgba(229,200,120,0.50)' : 'rgba(255,255,255,0.28)'}`,
                color: isCompared ? C.gold : '#FFFFFF',
                transition: tr('all 0.15s'),
                letterSpacing: '0.01em',
              }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = isCompared ? 'rgba(232,206,145,0.28)' : 'rgba(255,255,255,0.20)' }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = isCompared ? 'rgba(232,206,145,0.20)' : 'rgba(255,255,255,0.12)' }}
            >
              {isCompared ? '✓ Comparing' : '+ Compare'}
            </button>
          ) : (
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontFamily: SS, padding: '5px 0' }}>Comparison full (3)</span>
          )}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ background: C.white, borderBottom: `1px solid ${C.divLight}`, display: 'flex', flexShrink: 0 }}>
        {(['overview', 'evidence', 'stability'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1, padding: '11px 4px',
              fontSize: 12, fontFamily: SS, fontWeight: tab === t ? 600 : 400,
              color: tab === t ? C.ink : C.inkSec,
              background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: tab === t ? `2px solid ${C.gold}` : '2px solid transparent',
              transition: tr('color 0.15s, border-color 0.15s'),
              textTransform: 'capitalize',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── Scrollable content ── */}
      <div style={{ flex: 1, overflowY: 'auto', background: C.content }}>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div>
            {/* What stands out? insight */}
            {insight && (
              <div style={{ padding: '12px 14px', borderBottom: `1px solid ${C.divLight}`, background: '#EFEDE6' }}>
                <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.active, margin: '0 0 4px', fontFamily: SS }}>
                  What stands out?
                </p>
                <p style={{ fontSize: 13, color: C.ink, fontFamily: SS, lineHeight: 1.55, margin: 0 }}>
                  {insight}
                </p>
              </div>
            )}

            {/* 2×2 stat grid — click to view on map */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: 0 }}>
              <StatCell
                label="Young people"
                value={fmt(sa2.pop_5_17_approx)}
                note="est. ages 5–17"
                tooltip="Estimated population aged 5–17 within this community boundary. Derived from ABS Census 2021. This is an approximation, not a precise count. Click to view on map."
                metric="youth_share"
                onMetricChange={onMetricChange}
                borderRight borderBottom
              />
              <StatCell
                label="Cricket grounds"
                value={fac != null ? fmt(fac) : 'n/a'}
                note={fac === 0 ? 'None recorded in this area' : 'recorded in area'}
                tooltip="Number of cricket grounds recorded within this community boundary. Source: curated facility dataset. A count of zero does not confirm the absence of grounds. Click to view on map."
                metric="facility_count"
                onMetricChange={onMetricChange}
                borderBottom
              />
              <StatCell
                label="Nearest facility"
                value={sa2.nearest_facility_km != null ? `${sa2.nearest_facility_km.toFixed(1)} km` : 'n/a'}
                note="straight-line distance"
                tooltip="Straight-line distance to the nearest recorded cricket ground. Not travel time or road distance. Click to view on map."
                metric="nearest_distance"
                onMetricChange={onMetricChange}
                borderRight
              />
              {/* IRSD cell */}
              <div
                role="button"
                tabIndex={0}
                title="Index of Relative Socioeconomic Disadvantage (IRSD) decile. Decile 1 = highest disadvantage, Decile 10 = lowest. Source: ABS SEIFA 2021. Reflects area characteristics, not individual circumstances. Click to view on map."
                onClick={() => onMetricChange('irsd')}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onMetricChange('irsd') }}
                style={{
                  padding: '14px 14px',
                  cursor: 'pointer', outline: 'none',
                  background: 'transparent', transition: 'background 0.12s',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(21,86,61,0.04)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.inkSec, margin: '0 0 5px', fontFamily: SS }}>
                  Area disadvantage
                </p>
                {irsd != null ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 3, marginBottom: 2 }}>
                      <span style={{ fontSize: 28, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: irsd <= 3 ? C.terra : C.ink, lineHeight: 1, fontFamily: SS }}>
                        {irsd}
                      </span>
                      <span style={{ fontSize: 13, color: C.inkSec, fontFamily: SS }}>of 10</span>
                    </div>
                    <p style={{ fontSize: 12, color: irsd <= 3 ? C.terra : C.inkSec, fontWeight: 500, margin: '0 0 8px', fontFamily: SS, lineHeight: 1.3 }}>
                      {irsdLabel}
                    </p>
                    <div style={{ display: 'flex', gap: 2, marginBottom: 4, alignItems: 'center' }}>
                      {Array.from({ length: 10 }, (_, i) => {
                        const decile = i + 1
                        const isActive = decile === irsd
                        const activeColor = decile <= 3 ? C.terra : decile <= 7 ? C.emerald : '#1D7A65'
                        return (
                          <div
                            key={decile}
                            style={{
                              flex: 1, borderRadius: 2,
                              height: isActive ? 9 : 5,
                              background: isActive ? activeColor : C.divLight,
                              transition: 'all 0.15s',
                            }}
                          />
                        )
                      })}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontSize: 10, color: C.inkSec, fontFamily: SS }}>Most disadvantaged</span>
                      <span style={{ fontSize: 10, color: C.inkSec, fontFamily: SS }}>Least disadvantaged</span>
                    </div>
                    <p style={{ fontSize: 10, color: C.inkSec, margin: 0, fontFamily: SS }}>
                      IRSD decile · ABS SEIFA 2021
                    </p>
                  </>
                ) : (
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.ink, margin: 0, fontFamily: SS }}>n/a</p>
                )}
              </div>
            </div>

            {/* Research qualification */}
            <div style={{ padding: '12px 14px', borderTop: `1px solid ${C.divLight}` }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <div style={{
                  width: 20, height: 20, borderRadius: 4, flexShrink: 0,
                  background: `${C.terra}14`, border: `1px solid ${C.terra}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1,
                }}>
                  <Info size={11} style={{ color: C.terra }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.terra, fontFamily: SS }}>Research estimate</span>
                  </div>
                  <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.55, margin: 0 }}>
                    Scores combine proxy measures and estimated data. Not a confirmed measure of cricket demand.{' '}
                    <button
                      onClick={() => setResearchOpen(r => !r)}
                      style={{ fontSize: 12, color: C.terra, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline', fontFamily: SS }}
                    >
                      {researchOpen ? 'Less' : 'More detail'}
                    </button>
                  </p>
                </div>
              </div>
              {researchOpen && (
                <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.6, margin: '8px 0 0 28px' }}>
                  This score identifies relative opportunity within Victoria, not confirmed unmet demand or guaranteed growth potential. Facility counts may not reflect all current grounds. SEIFA indices reflect area averages, not individual circumstances.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── EVIDENCE ── */}
        {tab === 'evidence' && (
          <div style={{ padding: '12px 14px' }}>
            <ExpandSection title="Population evidence">
              <DataRow label="Young people (5–17), estimated" value={fmt(sa2.pop_5_17_approx)} note="ABS census-based derivation" />
              <DataRow label="Youth share of population" value={sa2.youth_share != null ? `${(sa2.youth_share * 100).toFixed(1)}%` : 'n/a'} />
              <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.55, margin: '8px 0 0' }}>
                Population figures are approximations derived from ABS census data. They estimate the number of people aged 5–17 and do not represent actual cricket participation.
              </p>
            </ExpandSection>

            <ExpandSection title="Facility coverage">
              <DataRow label="Recorded cricket grounds in area" value={fac != null ? String(fac) : 'n/a'} />
              <DataRow label="Nearest recorded facility" value={sa2.nearest_facility_km != null ? `${sa2.nearest_facility_km.toFixed(1)} km` : 'n/a'} note="straight-line" />
              <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.55, margin: '8px 0 0' }}>
                Facility records are drawn from a curated dataset of known cricket grounds. A count of zero means no grounds are recorded within this area, not that no grounds exist. The dataset may not capture all current facilities.
              </p>
            </ExpandSection>

            <ExpandSection title="Socioeconomic indicators">
              {irsd != null && <DataRow label="IRSD decile" value={`${irsd} of 10`} note="Index of Relative Socioeconomic Disadvantage (ABS)" />}
              {ieo != null && <DataRow label="IEO decile" value={`${ieo} of 10`} note="Index of Education and Occupation (ABS)" />}
              <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.55, margin: '8px 0 0' }}>
                IRSD decile 1 means highest relative disadvantage. Decile 10 means lowest. These indices reflect broader area characteristics derived from census data, not individual circumstances.
              </p>
            </ExpandSection>

            <ExpandSection title="Scoring model">
              <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.55, margin: 0 }}>
                The active model configuration determines the relative weight given to youth population, facility accessibility and socioeconomic disadvantage. Adjust weights using the left control rail. Scores are standardised across all eligible Victorian communities and may change when the model is reconfigured.
              </p>
            </ExpandSection>

            <ExpandSection title="Data definitions and sources">
              <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.6, margin: 0 }}>
                Geographic unit: community areas (SA2, Statistical Area Level 2), ABS ASGS Edition 3.<br />
                Population estimates: ABS Census 2021 derived approximations.<br />
                Cricket facilities: curated dataset of publicly known grounds.<br />
                Distances: straight-line, not travel time or actual accessibility.<br />
                Socioeconomic indices: ABS SEIFA 2021.
              </p>
            </ExpandSection>

            <ExpandSection title="Research limitations">
              <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.6, margin: 0 }}>
                Scores are relative estimates within the dataset. Missing facilities reduce opportunity scores but do not confirm that no facilities exist. Youth population estimates are approximations. Socioeconomic indicators reflect area averages, not individual circumstances. Scores should inform, not substitute, local knowledge and site-based assessment.
              </p>
            </ExpandSection>
          </div>
        )}

        {/* ── STABILITY ── */}
        {tab === 'stability' && (
          <div style={{ padding: '16px 14px' }}>
            <StabilitySegments count={sa2.high_priority_count} />

            {sa2.high_priority_count != null && (() => {
              const n = sa2.high_priority_count
              const msg = n === 8
                ? 'Ranks well under all 8 tested configurations. A robust finding across different analytical assumptions.'
                : n >= 5
                  ? 'Ranks well under most configurations. Broadly stable with some sensitivity to analytical assumptions.'
                  : 'Ranks well under some configurations. Sensitive to which factors are prioritised.'
              return <p style={{ fontSize: 13, color: C.ink, fontFamily: SS, lineHeight: 1.6, margin: '0 0 14px' }}>{msg}</p>
            })()}

            <ExpandSection title="Methodology and limitations">
              <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.6, margin: '0 0 8px' }}>
                Stability counts how many of 8 fixed predefined scoring configurations place this community among the top-ranked areas. A count of 8 means well-ranked under all 8, not that it ranks first overall.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {[
                  'Custom weight adjustments do not affect stability counts.',
                  'Stability reflects model robustness, not a probability of future participation growth.',
                  'Communities with limited data may appear less stable due to missing values, not lower actual opportunity.',
                ].map((note, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8 }}>
                    <div style={{ width: 3, height: 3, borderRadius: '50%', background: C.terra, flexShrink: 0, marginTop: 5 }} />
                    <p style={{ fontSize: 12, color: C.inkSec, fontFamily: SS, lineHeight: 1.5, margin: 0 }}>{note}</p>
                  </div>
                ))}
              </div>
            </ExpandSection>
          </div>
        )}
      </div>
    </div>
  )
}
