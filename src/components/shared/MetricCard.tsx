import React from 'react'
import { EpistemicLabel, ProvisionalBadge } from './EpistemicLabel'
import type { LabelType } from './EpistemicLabel'

// Re-export LabelType for convenience
export type { LabelType }

interface MetricCardProps {
  value: string
  label: string
  sublabel?: string
  epistemic?: 'verified' | 'assumption' | 'proxy' | 'hypothesis'
  provisional?: boolean
  accent?: boolean
  className?: string
}

export function MetricCard({
  value,
  label,
  sublabel,
  epistemic,
  provisional,
  accent = false,
  className = '',
}: MetricCardProps) {
  return (
    <div
      className={`flex flex-col gap-1 p-5 rounded-lg border ${
        accent
          ? 'bg-navy-500 border-navy-400 text-white'
          : 'bg-surface-raised border-[#D8D8D4]'
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`text-stat-lg leading-none ${
            accent ? 'text-white' : 'text-navy-500'
          }`}
        >
          {value}
        </span>
        <div className="flex flex-col items-end gap-1">
          {provisional && <ProvisionalBadge />}
          {epistemic && !provisional && <EpistemicLabel type={epistemic} />}
        </div>
      </div>
      <p
        className={`text-sm font-medium ${
          accent ? 'text-white/90' : 'text-[#3D4E5C]'
        }`}
      >
        {label}
      </p>
      {sublabel && (
        <p
          className={`text-xs ${
            accent ? 'text-white/70' : 'text-[#6B7A8D]'
          }`}
        >
          {sublabel}
        </p>
      )}
    </div>
  )
}
