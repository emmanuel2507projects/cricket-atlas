import React from 'react'

export type LabelType = 'verified' | 'assumption' | 'proxy' | 'hypothesis' | 'simulation'

interface EpistemicLabelProps {
  type: LabelType
  text?: string
  size?: 'xs' | 'sm'
  className?: string
}

const LABEL_CONFIG: Record<LabelType, { text: string; style: string }> = {
  verified: {
    text: 'VERIFIED FACT',
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  assumption: {
    text: 'ASSUMPTION',
    style: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  proxy: {
    text: 'PROXY MEASURE',
    style: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  hypothesis: {
    text: 'HYPOTHESIS',
    style: 'bg-violet-50 text-violet-800 border-violet-200',
  },
  simulation: {
    text: 'SIMULATION',
    style: 'bg-gray-50 text-gray-700 border-gray-200',
  },
}

export function EpistemicLabel({ type, text, size = 'xs', className = '' }: EpistemicLabelProps) {
  const config = LABEL_CONFIG[type]
  const displayText = text ?? config.text
  const sizeClass = size === 'xs'
    ? 'text-[10px] px-1.5 py-0.5'
    : 'text-xs px-2 py-1'

  return (
    <span
      className={`inline-flex items-center font-mono font-semibold tracking-wider uppercase border rounded ${sizeClass} ${config.style} ${className}`}
    >
      {displayText}
    </span>
  )
}

interface ProvisionalBadgeProps {
  className?: string
}

export function ProvisionalBadge({ className = '' }: ProvisionalBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider uppercase font-mono bg-amber-50 text-amber-700 border border-amber-200 rounded px-2 py-0.5 ${className}`}
    >
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400" />
      PROVISIONAL
    </span>
  )
}
