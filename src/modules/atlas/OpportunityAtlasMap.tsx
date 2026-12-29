import React, { useEffect, useRef, useCallback } from 'react'
import maplibregl from 'maplibre-gl'
import type { SA2Record, FacilityRecord, ComputedScore, AtlasMetric } from '../../types'
import { useMap } from './useMap'

// Score metric: natural turf/eucalyptus ramp indexed by decile (1=lightest→lowest, 10=darkest→highest)
const SCORE_DECILE_COLOURS: Record<number, string> = {
  1:  '#EDF3E8',
  2:  '#DCE9D7',
  3:  '#C3DCC2',
  4:  '#A5CBA7',
  5:  '#82B48B',
  6:  '#5B976E',
  7:  '#3A7754',
  8:  '#3A7754',
  9:  '#20583E',
  10: '#20583E',
}

// Per-metric colour ramps — must match MapLegend METRIC_CONFIG colours exactly.
// All arrays go from low-value end to high-value end (norm 0→1 maps to index 0→last).
// nearest_distance uses an inverted norm (see buildFillExpression), so its array
// is reversed relative to the legend (which labels left=Closer, right=Further).
const METRIC_MAP_COLORS: Record<AtlasMetric, string[]> = {
  score:            ['#EDF3E8', '#DCE9D7', '#C3DCC2', '#A5CBA7', '#82B48B', '#5B976E', '#3A7754', '#20583E'],
  youth_share:      ['#FFFFFF', '#B9C7FE', '#5F7EFC', '#0428BF', '#00092B'],
  facility_count:   ['#FFFFFF', '#E1BAFD', '#BA62F9', '#5E069D', '#290245'],
  nearest_distance: ['#0B4A4E', '#157E83', '#1EC4CA', '#2EF8FF'], // inverted: far→close
  irsd:             ['#67000D', '#CB181D', '#FC6E50', '#FCAE91', '#FFF0EB'], // dark=low decile=more disadvantaged
}

function normToColor(norm: number, colors: string[]): string {
  const idx = Math.max(0, Math.min(colors.length - 1, Math.floor(norm * colors.length)))
  return colors[idx]
}

function getDecileFromRank(rank: number, total: number): number {
  const pct = (total - rank + 1) / total
  return Math.max(1, Math.min(10, Math.ceil(pct * 10)))
}

interface OpportunityAtlasMapProps {
  sa2s: SA2Record[]
  facilities: FacilityRecord[]
  computedScores: Map<string, ComputedScore>
  metric: AtlasMetric
  selectedSA2Code: string | null
  comparedCodes?: string[]
  showFacilities: boolean
  onSelectSA2: (code: string | null) => void
  onMapReady?: (map: maplibregl.Map) => void
  onHoverSA2?: (code: string | null, x: number, y: number) => void
}

export function OpportunityAtlasMap({
  sa2s,
  facilities,
  computedScores,
  metric,
  selectedSA2Code,
  comparedCodes = [],
  showFacilities,
  onSelectSA2,
  onMapReady,
  onHoverSA2,
}: OpportunityAtlasMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { mapRef, mapLoaded } = useMap(containerRef)
  const hoveredIdRef = useRef<string | null>(null)

  // Expose map instance to parent for reset-view etc.
  useEffect(() => {
    if (mapLoaded && mapRef.current && onMapReady) {
      onMapReady(mapRef.current)
    }
  }, [mapLoaded, mapRef, onMapReady])

  const geojsonUrl = `${import.meta.env.BASE_URL}data/processed/boundaries/sa2_vic_4326.geojson`
    .replace(/\/\//g, '/')

  // Build fill-color expression based on metric + scores
  const buildFillExpression = useCallback(() => {
    const total = computedScores.size
    if (total === 0) return '#E8E8E4'

    if (metric === 'score') {
      const matchArgs: (string | number)[] = []
      computedScores.forEach((cs) => {
        const decile = getDecileFromRank(cs.rank, total)
        matchArgs.push(cs.sa2_code, SCORE_DECILE_COLOURS[decile])
      })
      return ['match', ['get', 'sa2_code'], ...matchArgs, '#E8E8E4'] as unknown as maplibregl.ExpressionSpecification
    }

    // Non-score metrics: use the matching per-metric colour ramp
    const colors = METRIC_MAP_COLORS[metric]
    const sa2Map = new Map(sa2s.map(s => [s.sa2_code, s]))
    const values: number[] = []

    sa2s.forEach(s => {
      let v: number | null = null
      if (metric === 'youth_share') v = s.youth_share
      else if (metric === 'facility_count') v = s.facility_count_canonical
      else if (metric === 'nearest_distance') v = s.nearest_facility_km
      else if (metric === 'irsd') v = s.irsd_decile
      if (v != null) values.push(v)
    })

    if (values.length === 0) return '#E8E8E4'

    const min = Math.min(...values)
    const max = Math.max(...values)
    const range = max - min || 1

    // nearest_distance: build a per-SA2 rank map so every community gets a
    // unique position in the distribution (25% per colour band, no bunching)
    let distanceRankMap: Map<string, number> | null = null
    if (metric === 'nearest_distance') {
      const pairs: Array<[string, number]> = []
      sa2Map.forEach((s) => {
        if (s.nearest_facility_km != null)
          pairs.push([s.sa2_code, s.nearest_facility_km])
      })
      pairs.sort((a, b) => a[1] - b[1])
      distanceRankMap = new Map(
        pairs.map(([code], i) => [code, 1 - i / (pairs.length - 1)])
      )
    }

    const matchArgs: (string | number)[] = []
    sa2Map.forEach((s) => {
      let v: number | null = null
      if (metric === 'youth_share') v = s.youth_share
      else if (metric === 'facility_count') v = s.facility_count_canonical
      else if (metric === 'nearest_distance') v = s.nearest_facility_km
      else if (metric === 'irsd') v = s.irsd_decile

      if (v == null) return

      let norm: number
      if (distanceRankMap) {
        norm = distanceRankMap.get(s.sa2_code) ?? 0
      } else {
        norm = (v - min) / range
      }

      matchArgs.push(s.sa2_code, normToColor(norm, colors))
    })

    return ['match', ['get', 'sa2_code'], ...matchArgs, '#E8E8E4'] as unknown as maplibregl.ExpressionSpecification
  }, [computedScores, metric, sa2s])

  // Add layers once map + GeoJSON loaded
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded) return

    // Load SA2 boundary GeoJSON
    if (!map.getSource('sa2-boundaries')) {
      map.addSource('sa2-boundaries', {
        type: 'geojson',
        data: geojsonUrl,
        promoteId: 'sa2_code',
      })

      map.addLayer({
        id: 'sa2-fill',
        type: 'fill',
        source: 'sa2-boundaries',
        paint: {
          'fill-color': buildFillExpression(),
          'fill-opacity': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            1.0,
            0.75,
          ],
        },
      })

      // White brightening overlay on hover — reinforces the lifted, "above the map" look
      map.addLayer({
        id: 'sa2-hover-glow',
        type: 'fill',
        source: 'sa2-boundaries',
        paint: {
          'fill-color': '#FFFFFF',
          'fill-opacity': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            0.14,
            0,
          ],
        },
      })

      // Soft blurred aura behind the hover outline — the "raised" glow halo
      map.addLayer({
        id: 'sa2-hover-aura',
        type: 'line',
        source: 'sa2-boundaries',
        paint: {
          'line-color': '#FFFFFF',
          'line-width': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            10,
            0,
          ],
          'line-opacity': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            0.22,
            0,
          ],
          'line-blur': 5,
        },
      })

      map.addLayer({
        id: 'sa2-outline',
        type: 'line',
        source: 'sa2-boundaries',
        paint: {
          'line-color': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            '#FFFFFF',
            '#C8C9C4',
          ],
          'line-width': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            2.5,
            0.5,
          ],
        },
      })

      // Compared communities — dashed gold outline, sits below selected casing
      map.addLayer({
        id: 'sa2-compared',
        type: 'line',
        source: 'sa2-boundaries',
        paint: {
          'line-color': '#E5C878',
          'line-width': 2.5,
          'line-dasharray': [4, 3],
        },
        filter: ['in', ['get', 'sa2_code'], ['literal', []]],
      })

      map.addLayer({
        id: 'sa2-selected-casing',
        type: 'line',
        source: 'sa2-boundaries',
        paint: {
          'line-color': '#252824',
          'line-width': 4.5,
        },
        filter: ['==', ['get', 'sa2_code'], ''],
      })

      map.addLayer({
        id: 'sa2-selected',
        type: 'line',
        source: 'sa2-boundaries',
        paint: {
          'line-color': '#FFFFFF',
          'line-width': 2,
        },
        filter: ['==', ['get', 'sa2_code'], ''],
      })
    }

    // Hover interaction
    map.on('mousemove', 'sa2-fill', (e) => {
      map.getCanvas().style.cursor = 'pointer'
      const feature = e.features?.[0]
      if (!feature?.id) return
      const id = String(feature.id)
      if (hoveredIdRef.current && hoveredIdRef.current !== id) {
        map.setFeatureState({ source: 'sa2-boundaries', id: hoveredIdRef.current }, { hover: false })
      }
      map.setFeatureState({ source: 'sa2-boundaries', id }, { hover: true })
      hoveredIdRef.current = id
      const code = feature.properties?.sa2_code as string | undefined
      if (code && onHoverSA2) {
        onHoverSA2(code, e.originalEvent.clientX, e.originalEvent.clientY)
      }
    })

    map.on('mouseleave', 'sa2-fill', () => {
      map.getCanvas().style.cursor = ''
      if (hoveredIdRef.current) {
        map.setFeatureState({ source: 'sa2-boundaries', id: hoveredIdRef.current }, { hover: false })
        hoveredIdRef.current = null
      }
      if (onHoverSA2) onHoverSA2(null, 0, 0)
    })

    // Click interaction
    map.on('click', 'sa2-fill', (e) => {
      const code = e.features?.[0]?.properties?.sa2_code as string | undefined
      onSelectSA2(code ?? null)
    })

    map.on('click', (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['sa2-fill'] })
      if (features.length === 0) onSelectSA2(null)
    })
  }, [mapLoaded, mapRef, geojsonUrl, buildFillExpression, onSelectSA2, onHoverSA2])

  // Update fill colour when metric or scores change
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded || !map.getLayer('sa2-fill')) return
    map.setPaintProperty('sa2-fill', 'fill-color', buildFillExpression())
  }, [mapLoaded, mapRef, buildFillExpression])

  // Update selected SA2 highlight
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded || !map.getLayer('sa2-selected')) return
    map.setFilter('sa2-selected', ['==', ['get', 'sa2_code'], selectedSA2Code ?? ''])
    if (map.getLayer('sa2-selected-casing'))
      map.setFilter('sa2-selected-casing', ['==', ['get', 'sa2_code'], selectedSA2Code ?? ''])

    if (selectedSA2Code) {
      const sa2 = sa2s.find(s => s.sa2_code === selectedSA2Code)
      if (sa2?.centroid_lat && sa2?.centroid_lon) {
        map.flyTo({
          center: [sa2.centroid_lon, sa2.centroid_lat],
          zoom: Math.max(map.getZoom(), 9),
          duration: 800,
        })
      }
    }
  }, [selectedSA2Code, sa2s, mapLoaded, mapRef])

  // Update compared community dashed outlines
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded || !map.getLayer('sa2-compared')) return
    map.setFilter('sa2-compared', ['in', ['get', 'sa2_code'], ['literal', comparedCodes]])
  }, [comparedCodes, mapLoaded, mapRef])

  // Add / update facility point layer
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded) return

    if (!map.getSource('facilities')) {
      const geojson: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: facilities.map(f => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [f.longitude, f.latitude] },
          properties: { name: f.name, sa2_code: f.sa2_code },
        })),
      }
      map.addSource('facilities', { type: 'geojson', data: geojson })
      map.addLayer({
        id: 'facility-points',
        type: 'circle',
        source: 'facilities',
        paint: {
          'circle-radius': 4,
          'circle-color': '#2A6B5C',
          'circle-opacity': 0.75,
          'circle-stroke-width': 0.5,
          'circle-stroke-color': '#fff',
        },
      })
    }

    if (map.getLayer('facility-points')) {
      map.setLayoutProperty('facility-points', 'visibility', showFacilities ? 'visible' : 'none')
    }
  }, [mapLoaded, mapRef, facilities, showFacilities])

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-raised/80 z-10">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-navy-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-[#6B7A8D]">Loading map…</p>
          </div>
        </div>
      )}
    </div>
  )
}
