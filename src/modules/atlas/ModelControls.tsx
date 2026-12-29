import { useState } from 'react'
import { Layers, Users, MapPin, Navigation, BarChart3, ChevronDown, ChevronUp } from 'lucide-react'
import type { AtlasMetric, WeightConfig } from '../../types'
import { WeightSliders } from './WeightSliders'
import type { WeightConfig as WC } from '../../types'

function detectPreset(w: WC): 'baseline' | 'youth' | 'access' | 'equity' | 'custom' {
  const presets: [string, WC][] = [
    ['baseline', { youth: 0.4,  facility: 0.4,  seifa: 0.2  }],
    ['youth',    { youth: 0.6,  facility: 0.25, seifa: 0.15 }],
    ['access',   { youth: 0.25, facility: 0.6,  seifa: 0.15 }],
    ['equity',   { youth: 0.25, facility: 0.25, seifa: 0.5  }],
  ]
  for (const [key, pw] of presets) {
    if (Math.abs(w.youth - pw.youth) < 0.01 && Math.abs(w.facility - pw.facility) < 0.01 && Math.abs(w.seifa - pw.seifa) < 0.01)
      return key as 'baseline' | 'youth' | 'access' | 'equity'
  }
  return 'custom'
}

interface ModelControlsProps {
  metric: AtlasMetric
  weights: WeightConfig
  showFacilities: boolean
  onMetricChange: (m: AtlasMetric) => void
  onWeightsChange: (w: WeightConfig) => void
  onToggleFacilities: () => void
}

const PRESET_WEIGHTS: Record<string, WeightConfig> = {
  baseline: { youth: 0.4,  facility: 0.4,  seifa: 0.2  },
  youth:    { youth: 0.6,  facility: 0.25, seifa: 0.15 },
  access:   { youth: 0.25, facility: 0.6,  seifa: 0.15 },
  equity:   { youth: 0.25, facility: 0.25, seifa: 0.5  },
}

const PRESET_LABELS: Record<string, string> = {
  baseline: 'Baseline',
  youth:    'Youth focus',
  access:   'Access focus',
  equity:   'Equity focus',
}

const PRESET_DESCRIPTIONS: Record<string, string> = {
  baseline: 'Equal weight on youth population, facilities and socioeconomic context.',
  youth:    'Prioritises areas with the greatest estimated youth population.',
  access:   'Prioritises areas with limited nearby facility access.',
  equity:   'Prioritises areas of higher relative socioeconomic disadvantage.',
}

const METRICS: { value: AtlasMetric; label: string; icon: typeof Layers; tooltip: string }[] = [
  { value: 'score',           label: 'Opportunity score',    icon: Layers,     tooltip: 'Composite research index combining youth population, facility access and socioeconomic opportunity.' },
  { value: 'youth_share',     label: 'Young population',     icon: Users,      tooltip: 'Estimated share of population aged 5–17. ABS Census 2021 approximation.' },
  { value: 'facility_count',  label: 'Cricket facilities',   icon: MapPin,     tooltip: 'Number of cricket grounds recorded within the area boundary. May not reflect all current facilities.' },
  { value: 'nearest_distance', label: 'Access distance',     icon: Navigation, tooltip: 'Straight-line distance to the nearest recorded cricket ground. Not travel time or road distance.' },
  { value: 'irsd',            label: 'Socioeconomic context', icon: BarChart3, tooltip: 'IRSD relative socioeconomic disadvantage (ABS SEIFA 2021). Decile 1 = highest disadvantage.' },
]

// Design tokens
const DK = { bg: '#191B1A', gold: '#E5C878', textPri: '#F7F6F1', textSec: '#BFC4BF', textDim: '#8A8D8A', active: '#282B29', divider: '#3C403D' }
const LT = { bg: '#EBE8DF', selected: '#191B1A', selText: '#FFFFFF', selAccent: '#E5C878', textPri: '#252824', textSec: '#565B55', textDim: '#8A8D8A', divider: '#D8D7D0', btnBg: 'rgba(255,255,255,0.70)', btnBd: '#D8D7D0', hover: 'rgba(255,255,255,0.90)', emerald: '#087F5B' }

export function ModelControls({ metric, weights, showFacilities, onMetricChange, onWeightsChange, onToggleFacilities }: ModelControlsProps) {
  const [weightsOpen, setWeightsOpen] = useState(false)
  const [noteOpen,    setNoteOpen]    = useState(false)
  const activePreset = detectPreset(weights)

  const SS = "'Inter', system-ui, sans-serif"

  const noMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const tr = (val: string) => noMotion ? 'none' : val

  return (
    <>
      <style>{`
        @keyframes mc-reveal { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
        @media (prefers-reduced-motion: reduce) { .mc-reveal { animation: none !important; } }
      `}</style>

      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', fontFamily: SS, overflowY: 'auto' }}>

        {/* ── DARK ZONE: map layer exploration ── */}
        <div style={{ background: DK.bg, flexShrink: 0 }}>
          <div style={{ padding: '14px 0 10px' }}>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: DK.textDim, margin: '0 0 6px', padding: '0 16px' }}>
              Explore
            </p>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {METRICS.map(opt => {
                const isActive = metric === opt.value
                const Icon = opt.icon
                return (
                  <button
                    key={opt.value}
                    onClick={() => onMetricChange(opt.value)}
                    title={opt.tooltip}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '9px 16px 9px 13px',
                      background: isActive ? DK.active : 'transparent',
                      border: 'none',
                      borderLeft: `3px solid ${isActive ? DK.gold : 'transparent'}`,
                      cursor: 'pointer', width: '100%', textAlign: 'left',
                      transition: tr('background 0.15s, border-color 0.15s'),
                    }}
                    onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)' }}
                    onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                  >
                    <Icon size={14} style={{ color: isActive ? DK.gold : DK.textDim, flexShrink: 0, transition: tr('color 0.15s') }} />
                    <span style={{ fontSize: 14, fontWeight: isActive ? 600 : 400, color: isActive ? DK.textPri : DK.textSec, transition: tr('color 0.15s') }}>
                      {opt.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── WARM LIMESTONE ZONE: scoring configuration ── */}
        <div style={{ background: LT.bg, flexShrink: 0, borderTop: `1px solid ${DK.divider}` }}>

          {/* Scoring model */}
          <div style={{ padding: '14px 14px 12px', borderBottom: `1px solid ${LT.divider}` }}>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: LT.textDim, margin: '0 0 10px' }}>
              Scoring model
            </p>

            {/* Equal-height 2×2 preset grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginBottom: 5 }}>
              {(['baseline', 'youth', 'access', 'equity'] as const).map(key => {
                const isActive = activePreset === key
                return (
                  <button
                    key={key}
                    onClick={() => onWeightsChange(PRESET_WEIGHTS[key])}
                    title={PRESET_DESCRIPTIONS[key]}
                    style={{
                      height: 44, padding: '0 10px',
                      borderRadius: 4, cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center',
                      background: isActive ? LT.selected : LT.btnBg,
                      border: `1px solid ${isActive ? LT.selected : LT.btnBd}`,
                      transition: tr('background 0.12s, border-color 0.12s'),
                    }}
                    onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = LT.hover }}
                    onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = LT.btnBg }}
                  >
                    <span style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? LT.selText : LT.textSec }}>
                      {PRESET_LABELS[key]}
                    </span>
                    {isActive && (
                      <span style={{ fontSize: 9, color: LT.selAccent, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', lineHeight: 1.2 }}>
                        Active
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Customise weights — same height as preset buttons */}
            <button
              onClick={() => setWeightsOpen(o => !o)}
              aria-expanded={weightsOpen}
              style={{
                width: '100%', height: 44, padding: '0 10px', borderRadius: 4, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: activePreset === 'custom'
                  ? 'rgba(22,49,39,0.10)'
                  : weightsOpen ? 'rgba(22,49,39,0.07)' : LT.btnBg,
                border: `1px solid ${activePreset === 'custom' ? 'rgba(22,49,39,0.35)' : weightsOpen ? 'rgba(22,49,39,0.20)' : LT.btnBd}`,
                transition: tr('background 0.12s'),
              }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; if (!weightsOpen && activePreset !== 'custom') el.style.background = LT.hover }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = activePreset === 'custom' ? 'rgba(22,49,39,0.10)' : weightsOpen ? 'rgba(22,49,39,0.07)' : LT.btnBg }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: activePreset === 'custom' ? LT.selected : LT.textSec }}>
                  Customise weights
                </span>
                {activePreset === 'custom' && (
                  <span style={{ fontSize: 9, color: '#B77728', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', lineHeight: 1.2 }}>
                    Custom active
                  </span>
                )}
              </div>
              {weightsOpen
                ? <ChevronUp size={12} style={{ color: LT.textDim, flexShrink: 0 }} />
                : <ChevronDown size={12} style={{ color: LT.textDim, flexShrink: 0 }} />
              }
            </button>

            {/* Weight sliders — directly on limestone surface, no nested card */}
            {weightsOpen && (
              <div
                className="mc-reveal"
                style={{ marginTop: 12, animation: noMotion ? 'none' : 'mc-reveal 0.18s ease' }}
              >
                <WeightSliders weights={weights} onChange={onWeightsChange} metric={metric} slidersOnly />
                <p style={{ fontSize: 10, color: LT.textDim, lineHeight: 1.5, margin: '10px 0 0' }}>
                  Stability scores reflect 8 fixed configurations and are not recalculated for custom weights.
                </p>
              </div>
            )}
          </div>

          {/* Recorded grounds overlay */}
          <div style={{ padding: '11px 14px' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={12} style={{ color: LT.textDim, flexShrink: 0 }} />
                <span style={{ fontSize: 13, color: LT.textPri }}>Show recorded grounds</span>
              </div>
              <button
                onClick={onToggleFacilities}
                aria-label={showFacilities ? 'Hide recorded grounds' : 'Show recorded grounds'}
                style={{
                  position: 'relative', width: 32, height: 17, borderRadius: 9, flexShrink: 0,
                  cursor: 'pointer', border: 'none',
                  background: showFacilities ? LT.emerald : 'rgba(36,51,44,0.20)',
                  transition: tr('background 0.2s'),
                }}
              >
                <div style={{
                  position: 'absolute', top: 2, width: 13, height: 13, borderRadius: '50%',
                  background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
                  transform: showFacilities ? 'translateX(17px)' : 'translateX(2px)',
                  transition: tr('transform 0.2s'),
                }} />
              </button>
            </label>
          </div>
        </div>

        {/* Spacer — same warm limestone so photo gradient blends correctly */}
        <div style={{ flex: 1, background: LT.bg }} />

        {/* ── Community cricket photograph ── */}
        <div style={{ position: 'relative', flexShrink: 0, overflow: 'hidden' }}>
          {/* Gradient blend — from warm limestone into the photograph */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 48,
            background: `linear-gradient(to bottom, ${LT.bg} 0%, transparent 100%)`,
            zIndex: 1, pointerEvents: 'none',
          }} />
          <img
            src={`${import.meta.env.BASE_URL}images/atlas_community_Cricket.webp`}
            alt="Aerial composition of a community cricket oval surrounded by residential streets"
            style={{ width: '100%', height: 220, objectFit: 'cover', objectPosition: '50% 50%', display: 'block' }}
          />
          <div style={{
            position: 'absolute', bottom: 6, right: 8, zIndex: 1,
            fontSize: 9, color: 'rgba(255,255,255,0.45)', fontFamily: SS, fontStyle: 'italic',
          }}>
            Illustrative, AI-generated composition
          </div>
        </div>

        {/* ── Dark footer — provisional note ── */}
        <div style={{ padding: '10px 16px', background: DK.bg, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 5 }}>
            <span style={{ fontSize: 11, color: DK.gold, flexShrink: 0, lineHeight: 1.4 }}>ℹ</span>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 10, color: DK.gold, fontWeight: 600 }}>Provisional</span>
              <span style={{ fontSize: 10, color: DK.textSec }}>{' '}Proxy measures, not confirmed demand.{' '}</span>
              <button
                onClick={() => setNoteOpen(o => !o)}
                style={{ fontSize: 10, color: DK.gold, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline', opacity: 0.75 }}
              >
                {noteOpen ? 'Less' : 'More'}
              </button>
              {noteOpen && (
                <p style={{ fontSize: 10, color: DK.textSec, lineHeight: 1.55, margin: '6px 0 0' }}>
                  Scores combine estimated data, proxy measures and research assumptions. Facility counts may not reflect all current grounds. SEIFA indices reflect area averages, not individual circumstances.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
