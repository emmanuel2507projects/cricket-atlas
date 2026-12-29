import { useState, useEffect } from 'react'
import type { SA2Record, FacilityRecord } from '../types'

interface AtlasData {
  sa2s?: SA2Record[]
  sa2_scores?: SA2Record[]
  meta: Record<string, unknown>
}

interface FacilityData {
  facilities: FacilityRecord[]
  meta: Record<string, unknown>
}

interface UseOpportunityDataResult {
  sa2s: SA2Record[] | null
  facilities: FacilityRecord[] | null
  loading: boolean
  error: string | null
}

// Resolve data path relative to the app base
function dataPath(file: string): string {
  const base = import.meta.env.BASE_URL || './'
  return `${base}data/processed/exports/${file}`
}

export function useOpportunityData(): UseOpportunityDataResult {
  const [sa2s, setSA2s] = useState<SA2Record[] | null>(null)
  const [facilities, setFacilities] = useState<FacilityRecord[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [atlasRes, facRes] = await Promise.all([
          fetch(dataPath('vic_opportunity_atlas_v2.json')),
          fetch(dataPath('vic_facilities_canonical.json')),
        ])

        if (!atlasRes.ok) throw new Error(`Atlas data: ${atlasRes.status}`)
        if (!facRes.ok) throw new Error(`Facility data: ${facRes.status}`)

        const [atlasData, facData]: [AtlasData, FacilityData] = await Promise.all([
          atlasRes.json(),
          facRes.json(),
        ])

        if (!cancelled) {
          setSA2s((atlasData.sa2s ?? atlasData.sa2_scores ?? []) as SA2Record[])
          setFacilities(facData.facilities as FacilityRecord[])
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load atlas data')
          setLoading(false)
        }
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  return { sa2s, facilities, loading, error }
}
