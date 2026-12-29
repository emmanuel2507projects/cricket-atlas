import React, { createContext, useContext, useReducer } from 'react'
import type { AtlasMetric, AtlasState, WeightConfig, SEIFAChoice } from '../../types'

type Action =
  | { type: 'SET_METRIC'; payload: AtlasMetric }
  | { type: 'SET_WEIGHTS'; payload: WeightConfig }
  | { type: 'SET_SEIFA'; payload: SEIFAChoice }
  | { type: 'SET_SELECTED_SA2'; payload: string | null }
  | { type: 'SET_COMPARE'; payload: string | null }
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'RESET' }

const DEFAULT_STATE: AtlasState = {
  metric: 'score',
  weights: { youth: 0.4, facility: 0.4, seifa: 0.2 },
  seifaChoice: 'irsd',
  selectedSA2Code: null,
  compareCode: null,
  searchQuery: '',
  filterMetro: 'all',
  minYouthPop: 0,
}

function reducer(state: AtlasState, action: Action): AtlasState {
  switch (action.type) {
    case 'SET_METRIC':
      return { ...state, metric: action.payload }
    case 'SET_WEIGHTS':
      return { ...state, weights: action.payload }
    case 'SET_SEIFA':
      return { ...state, seifaChoice: action.payload }
    case 'SET_SELECTED_SA2':
      return { ...state, selectedSA2Code: action.payload }
    case 'SET_COMPARE':
      return { ...state, compareCode: action.payload }
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload }
    case 'RESET':
      return DEFAULT_STATE
    default:
      return state
  }
}

interface AtlasContextValue {
  state: AtlasState
  dispatch: React.Dispatch<Action>
}

const AtlasContext = createContext<AtlasContextValue | null>(null)

export function AtlasProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE)
  return (
    <AtlasContext.Provider value={{ state, dispatch }}>
      {children}
    </AtlasContext.Provider>
  )
}

export function useAtlas(): AtlasContextValue {
  const ctx = useContext(AtlasContext)
  if (!ctx) throw new Error('useAtlas must be used within AtlasProvider')
  return ctx
}
