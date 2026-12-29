import React from 'react'
import { ExternalLink } from 'lucide-react'

interface SourceCitationProps {
  source: string
  date?: string
  quality?: 'primary' | 'secondary' | 'annual_report' | 'derived'
  url?: string
  className?: string
}

const QUALITY_LABELS: Record<string, { text: string; dotClass: string }> = {
  primary: { text: 'Primary source', dotClass: 'bg-teal-500' },
  secondary: { text: 'Secondary source', dotClass: 'bg-amber-400' },
  annual_report: { text: 'Annual report', dotClass: 'bg-amber-500' },
  derived: { text: 'Derived', dotClass: 'bg-blue-400' },
}

export function SourceCitation({ source, date, quality, url, className = '' }: SourceCitationProps) {
  const q = quality ? QUALITY_LABELS[quality] : null

  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] text-[#6B7A8D] font-mono ${className}`}>
      {q && (
        <span className="inline-flex items-center gap-1">
          <span className={`inline-block w-1.5 h-1.5 rounded-full ${q.dotClass}`} />
          <span>{q.text} ·</span>
        </span>
      )}
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-navy transition-colors"
        >
          {source}
          <ExternalLink className="inline ml-0.5 w-2.5 h-2.5" />
        </a>
      ) : (
        <span>{source}</span>
      )}
      {date && <span className="text-[#A0AFBC]">· {date}</span>}
    </span>
  )
}
