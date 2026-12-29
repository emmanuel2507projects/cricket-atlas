import { X } from 'lucide-react'
import type { SA2Record, ComputedScore } from '../../types'

interface ComparisonBarProps {
  codes: string[]
  sa2s: SA2Record[]
  scoreMap: Map<string, ComputedScore>
  totalEligible: number
  onRemove: (code: string) => void
  onClearAll: () => void
  onSelect: (code: string) => void
}

const CC = {
  bg:      '#F7F6F1',
  header:  '#191B1A',
  ink:     '#252824',
  inkSec:  '#565B55',
  gold:    '#E5C878',
  forest:  '#252824',
  divider: '#D8D7D0',
}

const SS = "'Inter', system-ui, sans-serif"
const SR = "'Newsreader', Georgia, serif"

function fmt(val: number | null | undefined, dp = 0): string {
  if (val == null) return 'n/a'
  return val.toLocaleString('en-AU', { maximumFractionDigits: dp, minimumFractionDigits: dp })
}

export function ComparisonBar({ codes, sa2s, scoreMap, totalEligible, onRemove, onClearAll, onSelect }: ComparisonBarProps) {
  if (codes.length === 0) return null

  const communities = codes
    .map(code => ({ sa2: sa2s.find(s => s.sa2_code === code), score: scoreMap.get(code) }))
    .filter((c): c is { sa2: SA2Record; score: ComputedScore | undefined } => c.sa2 != null)

  return (
    <div style={{
      flexShrink: 0,
      background: CC.bg,
      borderTop: `2px solid ${CC.forest}`,
      boxShadow: '0 -4px 24px rgba(25,27,26,0.10)',
      fontFamily: SS,
    }}>
      {/* Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '7px 16px', borderBottom: `1px solid ${CC.divider}` }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: CC.forest, letterSpacing: '0.08em', textTransform: 'uppercase', flex: 1 }}>
          Comparing {communities.length} {communities.length === 1 ? 'community' : 'communities'}
        </span>
        {codes.length < 3 && (
          <span style={{ fontSize: 11, color: CC.inkSec, marginRight: 16 }}>
            Open a community profile, then click <strong style={{ color: CC.forest }}>Compare</strong>
          </span>
        )}
        <button
          onClick={onClearAll}
          style={{ fontSize: 11, color: CC.forest, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: '2px 4px', fontFamily: SS }}
        >
          Clear all
        </button>
      </div>

      {/* Community cards */}
      <div style={{ display: 'flex', overflowX: 'auto', padding: '10px 16px 12px', gap: 12 }}>
        {communities.map(({ sa2, score }) => (
          <div
            key={sa2.sa2_code}
            style={{
              minWidth: 200, flex: 1, maxWidth: 300,
              border: `1px solid ${CC.divider}`,
              borderRadius: 4,
              overflow: 'hidden',
            }}
          >
            {/* Card header */}
            <div style={{ background: CC.header, padding: '8px 10px 6px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <p
                  style={{ fontSize: 13, fontFamily: SR, fontWeight: 400, color: '#FFFFFF', lineHeight: 1.2, margin: 0, cursor: 'pointer' }}
                  onClick={() => onSelect(sa2.sa2_code)}
                  title="Open community profile"
                >
                  {sa2.sa2_name}
                </p>
                {score && (
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                    <span style={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: CC.gold, lineHeight: 1, fontFamily: SS }}>
                      {Math.round(score.score)}
                    </span>
                    <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', fontFamily: SS }}>/100</span>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', fontVariantNumeric: 'tabular-nums', fontFamily: SS, marginLeft: 'auto' }}>
                      #{score.rank} of {totalEligible}
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => onRemove(sa2.sa2_code)}
                aria-label={`Remove ${sa2.sa2_name} from comparison`}
                style={{
                  padding: 3, background: 'rgba(255,255,255,0.1)', border: 'none',
                  borderRadius: 2, cursor: 'pointer', display: 'flex', alignItems: 'center',
                  flexShrink: 0, marginLeft: 6,
                }}
              >
                <X size={10} color="rgba(255,255,255,0.6)" />
              </button>
            </div>

            {/* Card metrics */}
            <div style={{ padding: '8px 10px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 10px' }}>
              {[
                { label: 'Young people', value: fmt(sa2.pop_5_17_approx) },
                { label: 'Grounds', value: sa2.facility_count_canonical != null ? (sa2.facility_count_canonical === 0 ? 'None' : String(sa2.facility_count_canonical)) : 'n/a' },
                { label: 'Nearest', value: sa2.nearest_facility_km != null ? `${sa2.nearest_facility_km.toFixed(1)} km` : 'n/a' },
                { label: 'IRSD', value: sa2.irsd_decile != null ? `Decile ${sa2.irsd_decile}` : 'n/a' },
              ].map(m => (
                <div key={m.label}>
                  <p style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: CC.inkSec, margin: '0 0 1px', fontFamily: SS }}>{m.label}</p>
                  <p style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: CC.ink, margin: 0, lineHeight: 1.2, fontFamily: SS }}>{m.value}</p>
                </div>
              ))}
            </div>
          </div>
        ))}

        {codes.length < 3 && (
          <div style={{
            minWidth: 160, flex: 'none',
            border: `1.5px dashed ${CC.divider}`,
            borderRadius: 4,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '12px',
          }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 11, color: CC.inkSec, lineHeight: 1.5, margin: '0 0 4px', fontFamily: SS }}>
                Open any community profile
              </p>
              <p style={{ fontSize: 11, color: CC.forest, fontWeight: 600, margin: 0, fontFamily: SS }}>
                then click Compare
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
