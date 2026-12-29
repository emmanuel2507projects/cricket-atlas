import type { AtlasMetric } from '../../types'

interface MetricSelectorProps {
  value: AtlasMetric
  onChange: (metric: AtlasMetric) => void
}

const OPTIONS: { value: AtlasMetric; label: string }[] = [
  { value: 'score', label: 'Score' },
  { value: 'youth_share', label: 'Youth' },
  { value: 'facility_count', label: 'Facilities' },
  { value: 'nearest_distance', label: 'Distance' },
  { value: 'irsd', label: 'SEIFA' },
]

export function MetricSelector({ value, onChange }: MetricSelectorProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-[10px] uppercase tracking-widest text-[#6B7A8D] font-semibold">
        Map Metric
      </p>
      <div className="flex gap-1 flex-wrap">
        {OPTIONS.map(opt => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
              value === opt.value
                ? 'bg-[#1A3A5C] text-white'
                : 'bg-[#F2F2EF] text-[#3D4E5C] border border-[#D8D8D4] hover:bg-[#E8E8E4]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
