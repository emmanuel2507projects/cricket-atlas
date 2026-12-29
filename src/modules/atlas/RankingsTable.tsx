import type { SA2Record, ComputedScore } from '../../types'
import { ProvisionalBadge } from '../../components/shared/EpistemicLabel'

interface RankingsTableProps {
  sa2s: SA2Record[]
  computedScores: Map<string, ComputedScore>
  selectedCode: string | null
  onSelect: (code: string) => void
  limit?: number
}

export function RankingsTable({
  sa2s,
  computedScores,
  selectedCode,
  onSelect,
  limit = 20,
}: RankingsTableProps) {
  const ranked = sa2s
    .filter(s => computedScores.has(s.sa2_code))
    .map(s => ({ sa2: s, score: computedScores.get(s.sa2_code)! }))
    .sort((a, b) => a.score.rank - b.score.rank)
    .slice(0, limit)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] uppercase tracking-widest text-[#6B7A8D] font-semibold">
          Top {limit} Communities
        </h3>
        <ProvisionalBadge />
      </div>

      <div className="overflow-y-auto max-h-[320px] rounded-lg border border-[#D8D8D4]">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-[#F2F2EF] border-b border-[#D8D8D4]">
            <tr>
              <th className="px-2 py-2 text-left text-[#6B7A8D] font-semibold" style={{ width: '24px' }}>#</th>
              <th className="px-2 py-2 text-left text-[#6B7A8D] font-semibold">Community</th>
              <th className="px-2 py-2 text-right text-[#6B7A8D] font-semibold" style={{ width: '48px' }}>Score</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map(({ sa2, score }) => {
              const isSelected = sa2.sa2_code === selectedCode
              return (
                <tr
                  key={sa2.sa2_code}
                  onClick={() => onSelect(sa2.sa2_code)}
                  className={`border-b border-[#E8E8E4] last:border-0 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#E8F4F0] text-[#0F1923]'
                      : 'hover:bg-[#F2F2EF] text-[#3D4E5C]'
                  }`}
                >
                  <td className="px-2 py-2 text-[#9BA8B4] font-mono" style={{ width: '24px' }}>{score.rank}</td>
                  <td className="px-2 py-2 max-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {sa2.multi_indicator_priority && (
                        <div
                          className="w-1.5 h-1.5 rounded-full bg-[#2A6B5C] flex-shrink-0"
                          title="Multi-indicator priority community"
                        />
                      )}
                      <span className="truncate font-medium text-inherit">{sa2.sa2_name}</span>
                    </div>
                  </td>
                  <td className="px-2 py-2 text-right font-mono font-semibold text-[#1A3A5C] tabular-nums" style={{ width: '48px' }}>
                    {score.score.toFixed(1)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-[10px] text-[#9BA8B4]">
        <span className="inline-flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2A6B5C] inline-block" />
          Multi-indicator priority community
        </span>
      </p>
    </div>
  )
}
