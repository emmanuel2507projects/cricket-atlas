import { useState, useEffect } from 'react'
import type { ParticipationRecord, WomenGirlsRecord, ProgrammeRecord } from '../types'

interface ParticipationData {
  _meta: Record<string, unknown>
  total_participation: ParticipationRecord[]
  women_and_girls: WomenGirlsRecord[]
  programmes: ProgrammeRecord[]
}

interface UseParticipationDataResult {
  total: ParticipationRecord[] | null
  womenGirls: WomenGirlsRecord[] | null
  programmes: ProgrammeRecord[] | null
  loading: boolean
  error: string | null
}

function dataPath(file: string): string {
  const base = import.meta.env.BASE_URL || './'
  return `${base}data/processed/exports/${file}`
}

export function useParticipationData(): UseParticipationDataResult {
  const [data, setData] = useState<ParticipationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    fetch(dataPath('national_participation.json'))
      .then(r => { if (!r.ok) throw new Error(`${r.status}`); return r.json() })
      .then((d: ParticipationData) => {
        if (!cancelled) {
          setData(d)
          setLoading(false)
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message)
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [])

  return {
    total: data?.total_participation ?? null,
    womenGirls: data?.women_and_girls ?? null,
    programmes: data?.programmes ?? null,
    loading,
    error,
  }
}
