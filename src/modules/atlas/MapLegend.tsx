import { useState } from 'react'
import { Info } from 'lucide-react'
import type { AtlasMetric } from '../../types'

interface MapLegendProps {
  metric: AtlasMetric
}

const SCORE_COLORS = [
  '#EDF3E8', '#DCE9D7', '#C3DCC2',
  '#A5CBA7', '#82B48B', '#5B976E',
  '#3A7754', '#20583E',
]

const METRIC_CONFIG: Record<AtlasMetric, {
  label: string
  unit: string
  colors: string[]
  lowLabel: string
  highLabel: string
  provisional?: boolean
}> = {
  score: {
    label: 'Opportunity Score',
    unit: '0–100 composite index',
    colors: SCORE_COLORS,
    lowLabel: 'Lower',
    highLabel: 'Higher',
    provisional: true,
  },
  youth_share: {
    label: 'Youth Share',
    unit: '% population aged 5–17',
    colors: ['#FFFFFF', '#B9C7FE', '#5F7EFC', '#0428BF', '#00092B'],
    lowLabel: 'Lower',
    highLabel: 'Higher',
  },
  facility_count: {
    label: 'Cricket Facilities',
    unit: 'Recorded grounds in area',
    colors: ['#FFFFFF', '#E1BAFD', '#BA62F9', '#5E069D', '#290245'],
    lowLabel: 'Fewer',
    highLabel: 'More',
  },
  nearest_distance: {
    label: 'Distance to Facility',
    unit: 'Straight-line km to nearest ground',
    colors: ['#2EF8FF', '#1EC4CA', '#157E83', '#0B4A4E'],
    lowLabel: 'Closer',
    highLabel: 'Further',
  },
  irsd: {
    label: 'Area Disadvantage',
    unit: 'IRSD decile 1–10 · 1 = most disadvantaged',
    colors: ['#67000D', '#CB181D', '#FC6E50', '#FCAE91', '#FFF0EB'],
    lowLabel: 'Most disadvantaged',
    highLabel: 'Least disadvantaged',
  },
}

const SS = "'Inter', system-ui, sans-serif"

function ResearchTooltip() {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 'calc(100% + 10px)',
        left: 0,
        width: 236,
        background: '#191B1A',
        borderRadius: 5,
        boxShadow: '0 8px 32px rgba(0,0,0,0.38), 0 2px 8px rgba(0,0,0,0.20)',
        padding: '12px 14px',
        zIndex: 50,
        pointerEvents: 'none',
        fontFamily: SS,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
        <div style={{
          width: 18, height: 18, borderRadius: 3, flexShrink: 0,
          background: 'rgba(217,119,6,0.18)',
          border: '1px solid rgba(217,119,6,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Info size={10} style={{ color: '#D97706' }} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#D97706', letterSpacing: '0.02em' }}>
          Research estimate
        </span>
      </div>
      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.68)', lineHeight: 1.65, margin: '0 0 9px' }}>
        Combines youth population, facility access and socioeconomic context to identify relative opportunity.
      </p>
      <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.32)', lineHeight: 1.5, margin: 0, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8 }}>
        Not a confirmed measure of cricket demand or participation.
      </p>
      {/* Arrow pointing down */}
      <div style={{
        position: 'absolute', bottom: -7, left: 18,
        borderLeft: '6px solid transparent',
        borderRight: '6px solid transparent',
        borderTop: '7px solid #191B1A',
      }} />
    </div>
  )
}

export function MapLegend({ metric }: MapLegendProps) {
  const config = METRIC_CONFIG[metric]
  const [tooltipVisible, setTooltipVisible] = useState(false)

  return (
    <div
      style={{
        maxWidth: 196,
        background: '#191B1A',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 7,
        boxShadow: '0 8px 32px rgba(0,0,0,0.42), 0 2px 8px rgba(0,0,0,0.22)',
        padding: '12px 14px 10px',
        fontFamily: SS,
        userSelect: 'none',
      }}
    >
      {/* Label row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 10 }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.90)', lineHeight: 1.2, margin: 0, letterSpacing: '0.01em' }}>
          {config.label}
        </p>
        {config.provisional && (
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <button
              onMouseEnter={() => setTooltipVisible(true)}
              onMouseLeave={() => setTooltipVisible(false)}
              onFocus={() => setTooltipVisible(true)}
              onBlur={() => setTooltipVisible(false)}
              style={{
                width: 20, height: 20, borderRadius: 4,
                background: 'rgba(217,119,6,0.14)',
                border: '1.5px solid rgba(217,119,6,0.38)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'help', flexShrink: 0,
                transition: 'background 0.15s, border-color 0.15s',
              }}
              aria-label="About this score"
            >
              <Info size={11} style={{ color: '#D97706' }} />
            </button>
            {tooltipVisible && <ResearchTooltip />}
          </div>
        )}
      </div>

      {/* Colour gradient bar */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 8 }}>
        {config.colors.map((c, i) => (
          <div
            key={i}
            style={{
              height: 8,
              flex: 1,
              backgroundColor: c,
              borderRadius: i === 0 ? '3px 0 0 3px' : i === config.colors.length - 1 ? '0 3px 3px 0' : '0',
            }}
          />
        ))}
      </div>

      {/* Low / High labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 10, color: '#BFC4BF', fontWeight: 500 }}>{config.lowLabel}</span>
        <span style={{ fontSize: 10, color: '#BFC4BF', fontWeight: 500 }}>{config.highLabel}</span>
      </div>

      <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.52)', margin: 0, lineHeight: 1.4 }}>{config.unit}</p>
    </div>
  )
}
