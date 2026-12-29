import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { List, RotateCcw, PanelLeftClose, PanelLeftOpen, Info, X } from 'lucide-react'
import { useOpportunityData } from '../hooks/useOpportunityData'
import { recalculateScores, buildScoreMap } from '../utils/scoreCalculation'
import { AtlasProvider, useAtlas } from '../modules/atlas/AtlasContext'
import { OpportunityAtlasMap } from '../modules/atlas/OpportunityAtlasMap'
import { SA2DetailPanel } from '../modules/atlas/SA2DetailPanel'
import { MapLegend } from '../modules/atlas/MapLegend'
import { ModelControls } from '../modules/atlas/ModelControls'
import { CommunityRankings } from '../modules/atlas/CommunityRankings'
import { CommunitySearch } from '../modules/atlas/CommunitySearch'
import { ComparisonBar } from '../modules/atlas/ComparisonBar'
import type { SA2Record, ComputedScore, AtlasMetric } from '../types'

// ── Detect active scoring preset ─────────────────────────────────────────────
function detectPreset(w: { youth: number; facility: number; seifa: number }): string {
  const presets: [string, typeof w][] = [
    ['baseline', { youth: 0.4,  facility: 0.4,  seifa: 0.2  }],
    ['youth',    { youth: 0.6,  facility: 0.25, seifa: 0.15 }],
    ['access',   { youth: 0.25, facility: 0.6,  seifa: 0.15 }],
    ['equity',   { youth: 0.25, facility: 0.25, seifa: 0.5  }],
  ]
  for (const [key, pw] of presets) {
    if (Math.abs(w.youth - pw.youth) < 0.01 && Math.abs(w.facility - pw.facility) < 0.01 && Math.abs(w.seifa - pw.seifa) < 0.01)
      return key
  }
  return 'custom'
}

// ── Design tokens (interface only — do not apply to map) ──────────────────────
const C = {
  bg:       '#191B1A',
  toolbar:  '#F7F6F1',
  gold:     '#E5C878',
  emerald:  '#087F5B',
  ink:      '#252824',
  inkSec:   '#565B55',
  divider:  '#D8D7D0',
  divLight: '#D8D7D0',
}
const SS = "'Inter', system-ui, sans-serif"
const SR = "'Newsreader', Georgia, serif"

// ── Compact charcoal hover tooltip ───────────────────────────────────────────
function irsdTooltipLabel(decile: number): string {
  if (decile <= 2) return 'High relative disadvantage'
  if (decile <= 4) return 'Above-average disadvantage'
  if (decile <= 7) return 'Around average'
  if (decile <= 9) return 'Below-average disadvantage'
  return 'Low relative disadvantage'
}

interface MapHoverTooltipProps {
  sa2: SA2Record
  score: ComputedScore | undefined
  x: number
  y: number
  totalEligible: number
  metric: AtlasMetric
}

function MapHoverTooltip({ sa2, score, x, y, totalEligible, metric }: MapHoverTooltipProps) {
  const nearest = sa2.nearest_facility_km
  const flipLeft = x > window.innerWidth - 220

  const metricLabel: Record<AtlasMetric, string> = {
    score:            'Opportunity score',
    youth_share:      'Youth share (ages 5–17)',
    facility_count:   'Cricket grounds in area',
    nearest_distance: 'Distance to nearest ground',
    irsd:             'Area disadvantage',
  }

  return (
    <div
      style={{
        position: 'fixed',
        left: flipLeft ? x - 204 : x + 14,
        top: y - 10,
        zIndex: 9999,
        pointerEvents: 'none',
        width: 192,
      }}
    >
      <div
        className="atlas-tooltip-pop"
        style={{
          background: C.bg,
          borderRadius: 4,
          padding: '10px 12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.44), 0 2px 8px rgba(0,0,0,0.26)',
        }}
      >
        {/* 1 — Community name */}
        <p style={{ fontFamily: SR, fontSize: 13, fontWeight: 400, color: '#FFFFFF', lineHeight: 1.2, margin: '0 0 7px' }}>
          {sa2.sa2_name}
        </p>

        {/* 2 — Metric label */}
        <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', fontFamily: SS, margin: '0 0 3px', letterSpacing: '0.02em' }}>
          {metricLabel[metric]}
        </p>

        {/* 3 — Metric-specific primary value */}
        {metric === 'youth_share' && sa2.youth_share != null ? (
          <div style={{ marginBottom: 7 }}>
            <span style={{ fontFamily: SS, fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: C.gold, lineHeight: 1 }}>
              {(sa2.youth_share * 100).toFixed(1)}%
            </span>
            {score && (
              <p style={{ fontSize: 11, color: '#BFC4BF', fontFamily: SS, margin: '4px 0 0', fontVariantNumeric: 'tabular-nums' }}>
                Score {Math.round(score.score)} · #{score.rank} of {totalEligible}
              </p>
            )}
          </div>
        ) : metric === 'facility_count' ? (
          <div style={{ marginBottom: 7 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
              <span style={{ fontFamily: SS, fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: C.gold, lineHeight: 1 }}>
                {sa2.facility_count_canonical ?? 'N/A'}
              </span>
              {sa2.facility_count_canonical != null && (
                <span style={{ fontSize: 11, color: '#BFC4BF', fontFamily: SS }}>recorded</span>
              )}
            </div>
            {score && (
              <p style={{ fontSize: 11, color: '#BFC4BF', fontFamily: SS, margin: '4px 0 0', fontVariantNumeric: 'tabular-nums' }}>
                Score {Math.round(score.score)} · #{score.rank} of {totalEligible}
              </p>
            )}
          </div>
        ) : metric === 'nearest_distance' && nearest != null ? (
          <div style={{ marginBottom: 7 }}>
            <span style={{ fontFamily: SS, fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#1EC4CA', lineHeight: 1 }}>
              {nearest.toFixed(1)} km
            </span>
            <p style={{ fontSize: 11, color: '#BFC4BF', fontFamily: SS, margin: '2px 0 4px', lineHeight: 1.3 }}>
              Straight-line distance
            </p>
            {score && (
              <p style={{ fontSize: 11, color: '#BFC4BF', fontFamily: SS, margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                Score {Math.round(score.score)} · #{score.rank} of {totalEligible}
              </p>
            )}
          </div>
        ) : metric === 'irsd' && sa2.irsd_decile != null ? (
          <div style={{ marginBottom: 7 }}>
            <span style={{ fontFamily: SS, fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#FFFFFF', lineHeight: 1 }}>
              Decile {sa2.irsd_decile}
            </span>
            <p style={{ fontSize: 11, color: '#BFC4BF', fontFamily: SS, margin: '3px 0 0', lineHeight: 1.3 }}>
              {irsdTooltipLabel(sa2.irsd_decile)}
            </p>
          </div>
        ) : (
          score && (
            <div style={{ marginBottom: 7 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontFamily: SS, fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: C.gold, lineHeight: 1 }}>
                  {Math.round(score.score)}
                </span>
                <span style={{ fontSize: 11, color: '#BFC4BF', fontFamily: SS }}>/100</span>
                <span style={{ marginLeft: 'auto', fontSize: 11, color: '#BFC4BF', fontFamily: SS, fontVariantNumeric: 'tabular-nums' }}>
                  #{score.rank} of {totalEligible}
                </span>
              </div>
            </div>
          )
        )}

        {/* 4 — Supplementary: nearest ground, only when not the active metric */}
        {nearest != null && metric !== 'nearest_distance' && (
          <p style={{ fontSize: 11, color: '#BFC4BF', fontFamily: SS, margin: '0 0 7px', lineHeight: 1.3 }}>
            Nearest ground: {nearest.toFixed(1)} km
          </p>
        )}

        {/* 5 — CTA */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 6 }}>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', fontFamily: SS, letterSpacing: '0.04em' }}>
            Click to explore profile
          </span>
        </div>
      </div>
    </div>
  )
}

// ── Main Atlas content ────────────────────────────────────────────────────────
function AtlasContent() {
  const { sa2s, facilities, loading, error } = useOpportunityData()
  const { state, dispatch } = useAtlas()
  const [showFacilities, setShowFacilities] = useState(false)
  const [showRankings,   setShowRankings]   = useState(false)
  const [railOpen,       setRailOpen]       = useState(true)
  const [mapInstance,    setMapInstance]    = useState<maplibregl.Map | null>(null)
  const [hoveredSA2Code, setHoveredSA2Code] = useState<string | null>(null)
  const [tooltipPos,     setTooltipPos]     = useState({ x: 0, y: 0 })
  const [comparedCodes,  setComparedCodes]  = useState<string[]>([])
  const [metricFlash,    setMetricFlash]    = useState(false)
  const [activeRegion,   setActiveRegion]   = useState<'metro' | 'victoria' | null>(null)
  const [drawerHeight,   setDrawerHeight]   = useState(240)
  const [hoverFromDrawer, setHoverFromDrawer] = useState(false)
  const [hintOpen,        setHintOpen]        = useState(true)
  const prevMetricRef = useRef(state.metric)

  const computedScores = useMemo(() => {
    if (!sa2s) return []
    return recalculateScores(sa2s, state.weights, state.seifaChoice)
  }, [sa2s, state.weights, state.seifaChoice])

  const scoreMap = useMemo(() => buildScoreMap(computedScores), [computedScores])

  const selectedSA2 = useMemo(
    () => sa2s?.find(s => s.sa2_code === state.selectedSA2Code) ?? null,
    [sa2s, state.selectedSA2Code]
  )

  const selectedScore  = state.selectedSA2Code ? scoreMap.get(state.selectedSA2Code) : undefined
  const totalEligible  = useMemo(() => sa2s?.filter(s => s.is_eligible).length ?? 0, [sa2s])
  const activeModel    = detectPreset(state.weights)

  const handleSelectSA2 = useCallback((code: string | null) => {
    dispatch({ type: 'SET_SELECTED_SA2', payload: code })
  }, [dispatch])

  const handleToggleCompare = useCallback((code: string) => {
    setComparedCodes(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : prev.length < 3 ? [...prev, code] : prev
    )
  }, [])

  const handleHoverSA2 = useCallback((code: string | null, x: number, y: number) => {
    setHoveredSA2Code(code)
    setHoverFromDrawer(false)
    if (code) setTooltipPos({ x, y })
  }, [])

  const handleHighlightFromDrawer = useCallback((code: string | null) => {
    setHoveredSA2Code(code)
    setHoverFromDrawer(!!code)
  }, [])

  // Flash map canvas briefly when metric changes — "lens change" effect
  useEffect(() => {
    if (prevMetricRef.current !== state.metric) {
      prevMetricRef.current = state.metric
      setMetricFlash(true)
      const t = setTimeout(() => setMetricFlash(false), 500)
      return () => clearTimeout(t)
    }
  }, [state.metric])

  // Auto-select Roxburgh Park–North after data loads
  useEffect(() => {
    if (!sa2s || state.selectedSA2Code) return
    const timer = setTimeout(() => {
      const demo = sa2s.find(s => s.sa2_name.toLowerCase().includes('roxburgh park'))
      if (demo) dispatch({ type: 'SET_SELECTED_SA2', payload: demo.sa2_code })
    }, 1500)
    return () => clearTimeout(timer)
  }, [sa2s, state.selectedSA2Code, dispatch])

  // Resize MapLibre canvas whenever the drawer opens, closes, or changes height
  useEffect(() => {
    if (!mapInstance) return
    const raf = requestAnimationFrame(() => mapInstance.resize())
    return () => cancelAnimationFrame(raf)
  }, [showRankings, drawerHeight, mapInstance])

  // Auto-close the guide card once a community is selected
  useEffect(() => {
    if (selectedSA2) setHintOpen(false)
  }, [selectedSA2])

  const resetView = useCallback(() => {
    if (mapInstance) mapInstance.flyTo({ center: [145.05, -37.72], zoom: 9, duration: 800 })
    setActiveRegion(null)
  }, [mapInstance])

  const goMetro = useCallback(() => {
    mapInstance?.flyTo({ center: [144.96, -37.82], zoom: 10.5, duration: 800 })
    setActiveRegion('metro')
  }, [mapInstance])

  const goVictoria = useCallback(() => {
    mapInstance?.flyTo({ center: [144.9, -37.0], zoom: 6.8, duration: 800 })
    setActiveRegion('victoria')
  }, [mapInstance])

  if (loading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8F9FA' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-block', width: 28, height: 28,
            border: '2px solid rgba(22,155,112,0.25)',
            borderTopColor: C.emerald,
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            marginBottom: 10,
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          <p style={{ fontSize: 12, color: '#9CA3AF', fontFamily: SS }}>Loading map data</p>
        </div>
      </div>
    )
  }

  if (error || !sa2s || !facilities) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 24px', background: '#F8F9FA' }}>
        <div style={{ textAlign: 'center', maxWidth: 320 }}>
          <p style={{ fontFamily: SS, fontWeight: 600, color: '#D97706', marginBottom: 8 }}>Data unavailable</p>
          <p style={{ fontSize: 13, color: '#6B7280', fontFamily: SS, lineHeight: 1.5 }}>
            {error ?? 'Atlas data could not be loaded. Run the data pipeline first.'}
          </p>
        </div>
      </div>
    )
  }

  const hoveredSA2 = hoveredSA2Code ? (sa2s.find(s => s.sa2_code === hoveredSA2Code) ?? null) : null
  const hoveredScore = hoveredSA2Code ? scoreMap.get(hoveredSA2Code) : undefined

  return (
    <>
      {/* ── Atlas navigation band ── */}
      <div
        style={{
          height: 68,
          background: '#191B1A',
          borderBottom: '1px solid rgba(229,200,120,0.15)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          position: 'relative',
          zIndex: 30,
          flexShrink: 0,
          gap: 0,
        }}
      >
        {/* Left group: rail toggle + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <button
            onClick={() => setRailOpen(r => !r)}
            title={railOpen ? 'Collapse controls' : 'Expand controls'}
            aria-label={railOpen ? 'Collapse controls' : 'Expand controls'}
            style={{
              width: 32, height: 32, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: railOpen ? 'rgba(229,200,120,0.1)' : 'transparent',
              border: `1px solid ${railOpen ? 'rgba(229,200,120,0.3)' : '#555A55'}`,
              borderRadius: 4, cursor: 'pointer',
              color: railOpen ? '#E5C878' : '#BFC4BF',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'rgba(229,200,120,0.5)'; el.style.color = '#E5C878' }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = railOpen ? 'rgba(229,200,120,0.3)' : '#555A55'; el.style.color = railOpen ? '#E5C878' : '#BFC4BF' }}
          >
            {railOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
          </button>

          <div style={{ width: 1, height: 28, background: 'rgba(85,90,85,0.6)', flexShrink: 0 }} />

          <div className="hidden sm:flex" style={{ flexShrink: 0, flexDirection: 'column', gap: 3 }}>
            <span style={{ fontFamily: SR, fontSize: 22, fontWeight: 400, color: '#F7F6F1', lineHeight: 1.1, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
              Where could cricket grow next?
            </span>
            <span style={{ fontFamily: SS, fontSize: 10, color: '#E5C878', letterSpacing: '0.07em', fontWeight: 500, textTransform: 'uppercase' }}>
              {totalEligible.toLocaleString('en-AU')} Victorian communities ranked
            </span>
          </div>
        </div>

        {/* Centre: community search */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '0 24px' }}>
          <CommunitySearch
            sa2s={sa2s}
            scoreMap={scoreMap}
            totalEligible={totalEligible}
            onSelect={handleSelectSA2}
          />
        </div>

        {/* Right group: view selector + reset + top communities */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>

          {/* Metro / Victoria segmented control */}
          <div style={{ display: 'flex', background: '#282B29', border: '1px solid #555A55', borderRadius: 4, overflow: 'hidden' }}>
            <button
              onClick={goMetro}
              title="Melbourne metropolitan area"
              aria-pressed={activeRegion === 'metro'}
              style={{
                padding: '6px 14px', fontSize: 11, fontWeight: 600, fontFamily: SS,
                background: activeRegion === 'metro' ? '#E5C878' : 'transparent',
                color: activeRegion === 'metro' ? '#191B1A' : '#BFC4BF',
                border: 'none', borderRight: '1px solid #555A55', cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { if (activeRegion !== 'metro') { const el = e.currentTarget as HTMLElement; el.style.color = '#F7F6F1'; el.style.background = 'rgba(255,255,255,0.05)' } }}
              onMouseLeave={e => { if (activeRegion !== 'metro') { const el = e.currentTarget as HTMLElement; el.style.color = '#BFC4BF'; el.style.background = 'transparent' } }}
            >
              Metro
            </button>
            <button
              onClick={goVictoria}
              title="Full Victoria view"
              aria-pressed={activeRegion === 'victoria'}
              style={{
                padding: '6px 14px', fontSize: 11, fontWeight: 600, fontFamily: SS,
                background: activeRegion === 'victoria' ? '#E5C878' : 'transparent',
                color: activeRegion === 'victoria' ? '#191B1A' : '#BFC4BF',
                border: 'none', cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { if (activeRegion !== 'victoria') { const el = e.currentTarget as HTMLElement; el.style.color = '#F7F6F1'; el.style.background = 'rgba(255,255,255,0.05)' } }}
              onMouseLeave={e => { if (activeRegion !== 'victoria') { const el = e.currentTarget as HTMLElement; el.style.color = '#BFC4BF'; el.style.background = 'transparent' } }}
            >
              Victoria
            </button>
          </div>

          <div style={{ width: 1, height: 24, background: 'rgba(85,90,85,0.6)', flexShrink: 0 }} />

          {/* Reset icon button */}
          <button
            onClick={resetView}
            title="Reset map to Melbourne view"
            aria-label="Reset map view"
            style={{
              width: 32, height: 32, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: '1px solid #555A55',
              borderRadius: 4, cursor: 'pointer', color: '#BFC4BF',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'rgba(229,200,120,0.5)'; el.style.color = '#E5C878' }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = '#555A55'; el.style.color = '#BFC4BF' }}
          >
            <RotateCcw size={13} />
          </button>

          {/* Guide button */}
          <button
            onClick={() => setHintOpen(o => !o)}
            aria-pressed={hintOpen}
            title={hintOpen ? 'Close guide' : 'How to navigate the Atlas'}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '6px 12px', borderRadius: 4,
              fontSize: 11, fontWeight: 600, fontFamily: SS, cursor: 'pointer',
              background: hintOpen ? 'rgba(229,200,120,0.1)' : 'transparent',
              border: `1px solid ${hintOpen ? 'rgba(229,200,120,0.45)' : '#555A55'}`,
              color: hintOpen ? '#E5C878' : '#BFC4BF',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = 'rgba(229,200,120,0.5)'; el.style.color = '#E5C878' }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = hintOpen ? 'rgba(229,200,120,0.45)' : '#555A55'; el.style.color = hintOpen ? '#E5C878' : '#BFC4BF' }}
          >
            <Info size={11} />
            <span>Guide</span>
          </button>

          {/* Top communities — primary action */}
          <button
            onClick={() => setShowRankings(r => !r)}
            aria-pressed={showRankings}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 14px', borderRadius: 4,
              fontSize: 12, fontWeight: 600, fontFamily: SS, cursor: 'pointer',
              background: showRankings ? '#E5C878' : 'rgba(229,200,120,0.08)',
              border: `1.5px solid ${showRankings ? '#E5C878' : 'rgba(229,200,120,0.4)'}`,
              color: showRankings ? '#191B1A' : '#E5C878',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { if (!showRankings) { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(229,200,120,0.15)'; el.style.borderColor = 'rgba(229,200,120,0.6)' } }}
            onMouseLeave={e => { if (!showRankings) { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(229,200,120,0.08)'; el.style.borderColor = 'rgba(229,200,120,0.4)' } }}
          >
            <List size={13} />
            <span>Top communities</span>
          </button>
        </div>
      </div>

      {/* ── 3-panel workspace ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>

        {/* Left control rail */}
        <div
          style={{
            width: railOpen ? 262 : 0,
            flexShrink: 0,
            overflow: 'hidden',
            borderRight: railOpen ? `1px solid ${C.divider}` : 'none',
            transition: 'width 0.2s cubic-bezier(0.4,0,0.2,1)',
            zIndex: 20,
          }}
        >
          {railOpen && (
            <div className="atlas-panel-left" style={{ width: 262, height: '100%' }}>
              <ModelControls
                metric={state.metric}
                weights={state.weights}
                showFacilities={showFacilities}
                onMetricChange={m => dispatch({ type: 'SET_METRIC', payload: m })}
                onWeightsChange={w => dispatch({ type: 'SET_WEIGHTS', payload: w })}
                onToggleFacilities={() => setShowFacilities(f => !f)}
              />
            </div>
          )}
        </div>

        {/* Central map column — flex column so drawer sits below map only */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <OpportunityAtlasMap
            sa2s={sa2s}
            facilities={facilities}
            computedScores={scoreMap}
            metric={state.metric}
            selectedSA2Code={state.selectedSA2Code}
            comparedCodes={comparedCodes}
            showFacilities={showFacilities}
            onSelectSA2={handleSelectSA2}
            onMapReady={setMapInstance}
            onHoverSA2={handleHoverSA2}
          />

          {/* Legend — bottom-left of map area */}
          <div style={{ position: 'absolute', bottom: 36, left: 12, zIndex: 20 }}>
            <MapLegend metric={state.metric} />
          </div>

          {/* Compact charcoal tooltip — suppressed when hover source is the rankings drawer */}
          {hoveredSA2 && hoveredSA2.sa2_code !== state.selectedSA2Code && !hoverFromDrawer && (
            <MapHoverTooltip
              key={hoveredSA2.sa2_code}
              sa2={hoveredSA2}
              score={hoveredScore}
              x={tooltipPos.x}
              y={tooltipPos.y}
              totalEligible={totalEligible}
              metric={state.metric}
            />
          )}

          {/* Metric switch flash — dark overlay fades out on metric change */}
          {metricFlash && (
            <div
              key={state.metric}
              className="atlas-metric-sweep"
              style={{
                position: 'absolute', inset: 0,
                background: 'rgba(25,27,26,0.18)',
                pointerEvents: 'none',
                zIndex: 15,
              }}
            />
          )}

          {/* Map guide card — toggled by toolbar Guide button, auto-closes when a community is selected */}
          {hintOpen && (
            <div
              className="atlas-float-up"
              style={{
                position: 'absolute', top: 12, right: 12, zIndex: 20, width: 234,
                background: 'rgba(247,246,241,0.97)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                border: `1px solid ${C.divider}`,
                borderRadius: 4,
                boxShadow: '0 8px 28px rgba(0,0,0,0.13), 0 2px 8px rgba(0,0,0,0.07)',
                overflow: 'hidden',
              }}
            >
              {/* Gold accent line */}
              <div style={{ height: 2, background: `linear-gradient(90deg, ${C.gold} 0%, rgba(229,200,120,0.08) 100%)` }} />

              {/* Card header */}
              <div style={{
                background: C.bg,
                padding: '8px 10px 8px 14px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span style={{ fontFamily: SR, fontSize: 13, fontWeight: 400, color: '#F7F6F1', lineHeight: 1.2 }}>
                  Exploring the Atlas
                </span>
                <button
                  onClick={() => setHintOpen(false)}
                  aria-label="Close guide"
                  style={{
                    width: 24, height: 24, background: 'none', border: 'none',
                    cursor: 'pointer', borderRadius: 3,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'rgba(255,255,255,0.35)', flexShrink: 0,
                    transition: 'color 0.12s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#F7F6F1' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.35)' }}
                >
                  <X size={12} />
                </button>
              </div>

              {/* Card body */}
              <div style={{ padding: '10px 14px 14px' }}>
                <p style={{ fontSize: 11, color: C.inkSec, fontFamily: SS, lineHeight: 1.65, margin: '0 0 10px' }}>
                  Switch between <strong style={{ color: C.ink, fontWeight: 600 }}>opportunity score</strong>, <strong style={{ color: C.ink, fontWeight: 600 }}>young population</strong>, <strong style={{ color: C.ink, fontWeight: 600 }}>cricket facilities</strong>, <strong style={{ color: C.ink, fontWeight: 600 }}>access distance</strong> and <strong style={{ color: C.ink, fontWeight: 600 }}>socioeconomic context</strong> in the left panel.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    { dot: C.emerald, text: 'Click any community to open its full profile' },
                    { dot: C.gold,    text: 'Search by suburb name in the bar above' },
                    { dot: C.inkSec,  text: 'Switch metrics and adjust scoring weights in the left panel' },
                  ].map(({ dot, text }) => (
                    <div key={text} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ width: 5, height: 5, borderRadius: '50%', background: dot, flexShrink: 0, marginTop: 4 }} />
                      <span style={{ fontSize: 11, color: C.ink, fontFamily: SS, lineHeight: 1.5 }}>{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          </div>{/* closes inner map area */}

          {/* Rankings drawer — contained within central column, leaves sidebars unaffected */}
          {showRankings && (
            <CommunityRankings
              sa2s={sa2s}
              computedScores={scoreMap}
              selectedCode={state.selectedSA2Code}
              comparedCodes={comparedCodes}
              activeModel={activeModel}
              totalEligible={totalEligible}
              height={drawerHeight}
              onSelect={handleSelectSA2}
              onHighlight={handleHighlightFromDrawer}
              onToggleCompare={handleToggleCompare}
              onClose={() => setShowRankings(false)}
              onHeightChange={setDrawerHeight}
            />
          )}
        </div>{/* closes central map column */}

        {/* Right community profile */}
        <div
          style={{
            width: selectedSA2 ? 356 : 0,
            flexShrink: 0,
            overflow: 'hidden',
            borderLeft: selectedSA2 ? `1px solid ${C.divider}` : 'none',
            transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1)',
            zIndex: 20,
          }}
        >
          {selectedSA2 && (
            <div className="atlas-panel-right" style={{ width: 356, height: '100%' }}>
              <SA2DetailPanel
                sa2={selectedSA2}
                score={selectedScore}
                totalEligible={totalEligible}
                activeModel={activeModel}
                comparedCodes={comparedCodes}
                onClose={() => dispatch({ type: 'SET_SELECTED_SA2', payload: null })}
                onMetricChange={m => dispatch({ type: 'SET_METRIC', payload: m })}
                onToggleCompare={handleToggleCompare}
              />
            </div>
          )}
        </div>
      </div>

      {/* Community comparison bar */}
      <ComparisonBar
        codes={comparedCodes}
        sa2s={sa2s}
        scoreMap={scoreMap}
        totalEligible={totalEligible}
        onRemove={code => setComparedCodes(prev => prev.filter(c => c !== code))}
        onClearAll={() => setComparedCodes([])}
        onSelect={handleSelectSA2}
      />

    </>
  )
}

// ── Page entry point ──────────────────────────────────────────────────────────
export default function AtlasPage() {
  return (
    <AtlasProvider>
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <AtlasContent />
      </div>
    </AtlasProvider>
  )
}
