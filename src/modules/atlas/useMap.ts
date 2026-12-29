import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'

export function useMap(containerRef: React.RefObject<HTMLDivElement>): {
  mapRef: React.MutableRefObject<maplibregl.Map | null>
  mapLoaded: boolean
} {
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: 'https://tiles.openfreemap.org/styles/positron',
      center: [145.05, -37.72],
      zoom: 9,
      dragRotate: false,
      attributionControl: false,
    })

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right'
    )

    map.on('load', () => setMapLoaded(true))

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      setMapLoaded(false)
    }
  }, [containerRef])

  return { mapRef, mapLoaded }
}
