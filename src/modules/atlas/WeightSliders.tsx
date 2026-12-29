import React, { useCallback, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { AtlasMetric, WeightConfig } from '../../types'

export type WeightPreset = 'baseline' | 'youth' | 'access' | 'equity' | 'custom'

const PRESETS: Record<Exclude<WeightPreset, 'custom'>, { label: string; weights: WeightConfig }> = {
  baseline:  { label: 'Baseline',  weights: { youth: 0.4,  facility: 0.4,  seifa: 0.2 } },
  youth:     { label: 'Youth',     weights: { youth: 0.6,  facility: 0.25, seifa: 0.15 } },
  access:    { label: 'Access',    weights: { youth: 0.25, facility: 0.6,  seifa: 0.15 } },
  equity:    { label: 'Equity',    weights: { youth: 0.25, facility: 0.25, seifa: 0.5 } },
}

const SLIDERS = [
  { key: 'youth'    as const, label: 'Youth population', color: '#42769B' },
  { key: 'facility' as const, label: 'Facility access',  color: '#3A7754' },
  { key: 'seifa'    as const, label: 'Socioeconomic',    color: '#805B24' },
]

// Per-metric color sets for the three sliders [youth, facility, seifa]
const METRIC_SLIDER_COLORS: Record<AtlasMetric, Array<{ color: string; glow: string }>> = {
  score: [
    { color: '#42769B', glow: 'rgba(66,118,155,0.22)' },
    { color: '#3A7754', glow: 'rgba(58,119,84,0.22)' },
    { color: '#805B24', glow: 'rgba(128,91,36,0.22)' },
  ],
  youth_share: [
    { color: '#0428BF', glow: 'rgba(4,40,191,0.22)' },
    { color: '#5F7EFC', glow: 'rgba(95,126,252,0.22)' },
    { color: '#8A9EFD', glow: 'rgba(138,158,253,0.22)' },
  ],
  facility_count: [
    { color: '#5E069D', glow: 'rgba(94,6,157,0.22)' },
    { color: '#BA62F9', glow: 'rgba(186,98,249,0.22)' },
    { color: '#CE91FB', glow: 'rgba(206,145,251,0.22)' },
  ],
  nearest_distance: [
    { color: '#0B4A4E', glow: 'rgba(11,74,78,0.22)' },
    { color: '#1EC4CA', glow: 'rgba(30,196,202,0.22)' },
    { color: '#2EF8FF', glow: 'rgba(46,248,255,0.22)' },
  ],
  irsd: [
    { color: '#CB181D', glow: 'rgba(203,24,29,0.22)' },
    { color: '#FC6E50', glow: 'rgba(252,110,80,0.22)' },
    { color: '#FCAE91', glow: 'rgba(252,174,145,0.22)' },
  ],
}

function detectPreset(w: WeightConfig): WeightPreset {
  for (const [key, { weights }] of Object.entries(PRESETS)) {
    if (
      Math.abs(w.youth - weights.youth) < 0.01 &&
      Math.abs(w.facility - weights.facility) < 0.01 &&
      Math.abs(w.seifa - weights.seifa) < 0.01
    ) return key as WeightPreset
  }
  return 'custom'
}

interface WeightSlidersProps {
  weights: WeightConfig
  onChange: (w: WeightConfig) => void
  metric?: AtlasMetric
  // slidersOnly: skip preset buttons and provisional notice; just show weight bar + sliders
  slidersOnly?: boolean
}

export function WeightSliders({ weights, onChange, metric = 'score', slidersOnly = false }: WeightSlidersProps) {
  const [showSliders, setShowSliders] = useState(false)
  const [dragging, setDragging] = useState<keyof WeightConfig | null>(null)
  const activePreset = detectPreset(weights)

  const applyPreset = useCallback((preset: Exclude<WeightPreset, 'custom'>) => {
    onChange(PRESETS[preset].weights)
    setShowSliders(false)
  }, [onChange])

  const handleSlider = useCallback((key: keyof WeightConfig, raw: number) => {
    const newVal = Math.max(0.05, Math.min(0.9, raw))
    const others = SLIDERS.filter(s => s.key !== key)
    const remaining = 1 - newVal
    const otherSum = others.reduce((s, c) => s + weights[c.key], 0)
    const updated: WeightConfig = { ...weights, [key]: newVal }
    if (otherSum < 0.001) {
      others.forEach(c => { updated[c.key] = remaining / others.length })
    } else {
      others.forEach(c => {
        updated[c.key] = Math.max(0.05, (weights[c.key] / otherSum) * remaining)
      })
      const total = updated.youth + updated.facility + updated.seifa
      updated.youth /= total; updated.facility /= total; updated.seifa /= total
    }
    onChange(updated)
  }, [weights, onChange])

  if (slidersOnly) {
    const sliderColors = METRIC_SLIDER_COLORS[metric]
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

        {/* ── Animated distribution bar ─────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', height: 10, borderRadius: 6, overflow: 'hidden', gap: 2 }}>
            {SLIDERS.map(({ key }, idx) => (
              <div
                key={key}
                style={{
                  flex: weights[key],
                  background: sliderColors[idx].color,
                  minWidth: 2,
                  transition: 'flex 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.4s ease',
                }}
              />
            ))}
          </div>
          <div style={{ display: 'flex' }}>
            {SLIDERS.map(({ key }, idx) => {
              const pct = Math.round(weights[key] * 100)
              return (
                <div
                  key={key}
                  style={{
                    flex: weights[key],
                    transition: 'flex 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    display: 'flex',
                    justifyContent: idx === 0 ? 'flex-start' : idx === 2 ? 'flex-end' : 'center',
                  }}
                >
                  <span style={{
                    fontSize: 9,
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    color: sliderColors[idx].color,
                    fontVariantNumeric: 'tabular-nums',
                    transition: 'color 0.4s ease',
                  }}>
                    {pct}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Slider rows ───────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {SLIDERS.map(({ key, label }, idx) => {
            const { color, glow } = sliderColors[idx]
            const pct = Math.round(weights[key] * 100)
            const sliderPct = `${Math.round(((pct - 5) / 85) * 100)}%`
            const isActive = dragging === key
            return (
              <div
                key={key}
                style={{
                  padding: '8px 10px 9px',
                  borderRadius: 8,
                  background: isActive ? glow : 'transparent',
                  border: `1px solid ${isActive ? color + '33' : 'transparent'}`,
                  transition: 'background 0.2s ease, border-color 0.2s ease',
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: 7,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{
                      width: 8,
                      height: 8,
                      borderRadius: 2,
                      background: color,
                      flexShrink: 0,
                      boxShadow: isActive ? `0 0 6px ${color}80` : 'none',
                      transition: 'box-shadow 0.2s ease, background 0.4s ease',
                    }} />
                    <span style={{
                      fontSize: 11,
                      color: '#565B55',
                      fontFamily: "'Inter', system-ui, sans-serif",
                      letterSpacing: '0.01em',
                    }}>
                      {label}
                    </span>
                  </div>
                  <span style={{
                    fontSize: 22,
                    fontFamily: 'monospace',
                    fontWeight: 800,
                    color,
                    lineHeight: 1,
                    fontVariantNumeric: 'tabular-nums',
                    letterSpacing: '-0.04em',
                    transition: 'color 0.4s ease',
                  }}>
                    {pct}<span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0, opacity: 0.75 }}>%</span>
                  </span>
                </div>
                <input
                  type="range"
                  min={5} max={90} step={1}
                  value={pct}
                  onMouseDown={() => setDragging(key)}
                  onMouseUp={() => setDragging(null)}
                  onTouchStart={() => setDragging(key)}
                  onTouchEnd={() => setDragging(null)}
                  onChange={e => handleSlider(key, parseInt(e.target.value, 10) / 100)}
                  className="w-full appearance-none cursor-pointer atlas-slider"
                  style={{
                    '--slider-color': color,
                    '--slider-pct': sliderPct,
                    '--slider-glow': glow,
                    display: 'block',
                  } as React.CSSProperties}
                />
              </div>
            )
          })}
        </div>

        {/* ── Reset button ──────────────────────────────── */}
        {activePreset !== 'baseline' && (
          <button
            onClick={() => applyPreset('baseline')}
            style={{
              alignSelf: 'flex-start',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11,
              fontFamily: "'Inter', system-ui, sans-serif",
              fontWeight: 500,
              color: '#087F5B',
              background: 'rgba(8,127,91,0.07)',
              border: '1px solid rgba(8,127,91,0.20)',
              borderRadius: 6,
              padding: '5px 10px',
              cursor: 'pointer',
              transition: 'background 0.15s ease, border-color 0.15s ease',
            }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(8,127,91,0.14)'; el.style.borderColor = 'rgba(8,127,91,0.35)' }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(8,127,91,0.07)'; el.style.borderColor = 'rgba(8,127,91,0.20)' }}
          >
            <RotateCcw size={11} />
            Reset weights
          </button>
        )}
      </div>
    )
  }

  // Full mode — not used in current ModelControls but kept for potential reuse
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '7px 10px', borderRadius: '8px',
        background: 'rgba(128,91,36,0.08)', border: '1px solid rgba(128,91,36,0.22)',
      }}>
        <span style={{ fontSize: '11px', color: '#805B24', fontWeight: 600 }}>Provisional</span>
        <span style={{ fontSize: '11px', color: '#6B7280' }}>research scoring model</span>
      </div>

      <div>
        <p style={{ fontSize: '10px', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '8px' }}>
          Configuration
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
          {(Object.entries(PRESETS) as [Exclude<WeightPreset, 'custom'>, typeof PRESETS[keyof typeof PRESETS]][]).map(([key, { label }]) => (
            <button
              key={key}
              onClick={() => applyPreset(key)}
              style={{
                padding: '7px 8px', borderRadius: '8px', textAlign: 'left',
                fontSize: '12px', fontWeight: 500, cursor: 'pointer',
                background: activePreset === key ? 'rgba(58,119,84,0.10)' : 'rgba(0,0,0,0.04)',
                border: `1px solid ${activePreset === key ? 'rgba(58,119,84,0.30)' : 'rgba(0,0,0,0.08)'}`,
                color: activePreset === key ? '#3A7754' : '#6B7280',
              }}
            >
              {label}
            </button>
          ))}
          <button
            onClick={() => setShowSliders(s => !s)}
            style={{
              gridColumn: '1 / -1', padding: '7px 8px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              fontSize: '12px', fontWeight: 500, cursor: 'pointer', textAlign: 'left',
              background: activePreset === 'custom' ? 'rgba(128,91,36,0.10)' : 'rgba(0,0,0,0.04)',
              border: `1px solid ${activePreset === 'custom' ? 'rgba(128,91,36,0.30)' : 'rgba(0,0,0,0.08)'}`,
              color: activePreset === 'custom' ? '#805B24' : '#6B7280',
            }}
          >
            <span>Custom{activePreset === 'custom' ? ' (active)' : ''}</span>
            <span style={{ fontSize: '10px', opacity: 0.7 }}>{showSliders ? '▲' : '▼'}</span>
          </button>
        </div>
      </div>

      {(showSliders || activePreset === 'custom') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {SLIDERS.map(({ key, label, color }) => {
            const pct = Math.round(weights[key] * 100)
            return (
              <div key={key}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                  <span style={{ fontSize: '11px', color: '#6B7280' }}>{label}</span>
                  <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, color: '#374151' }}>{pct}%</span>
                </div>
                <input
                  type="range"
                  min={5} max={90} step={1}
                  value={pct}
                  onChange={e => handleSlider(key, parseInt(e.target.value, 10) / 100)}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer atlas-slider"
                  style={{ '--slider-color': color } as React.CSSProperties}
                />
              </div>
            )
          })}
          {activePreset !== 'baseline' && (
            <button
              onClick={() => applyPreset('baseline')}
              style={{ fontSize: '11px', color: '#3A7754', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0 }}
            >
              Reset to baseline
            </button>
          )}
        </div>
      )}

      <p style={{ fontSize: '10px', color: '#9CA3AF', lineHeight: 1.6 }}>
        Stability reflects 8 predefined configurations. Not recalculated for user weights.
      </p>
    </div>
  )
}
