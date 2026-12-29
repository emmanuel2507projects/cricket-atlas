import { useState } from 'react'
import { X, ChevronUp, ChevronDown, ArrowUpDown } from 'lucide-react'
import type { SA2Record, ComputedScore } from '../../types'

const C = {
  bg:       '#191B1A',
  surface:  '#282B29',
  gold:     '#E5C878',
  emerald:  '#087F5B',
  ivory:    '#F7F6F1',
  warm:     '#EFEDE6',
  ink:      '#252824',
  inkSec:   '#565B55',
  divider:  '#D8D7D0',
  selected: '#EBE8DF',
  dimText:  '#BFC4BF',
  terra:    '#925B36',
  border:   '#555A55',
}
const SS = "'Inter', system-ui, sans-serif"
const SR = "'Newsreader', Georgia, serif"

type SortField = 'rank' | 'name' | 'score' | 'youth' | 'grounds'

// Verified model labels — matches ModelControls and SA2DetailPanel definitions
const MODEL_LABELS: Record<string, string> = {
  baseline: 'Baseline',
  youth:    'Youth focus',
  access:   'Access focus',
  equity:   'Equity focus',
  custom:   'Custom weights',
}

function fmtN(val: number | null | undefined): string {
  if (val == null) return 'n/a'
  return val.toLocaleString('en-AU', { maximumFractionDigits: 0 })
}

function SortIndicator({ field, current, dir }: { field: SortField; current: SortField; dir: 'asc' | 'desc' }) {
  if (current !== field)
    return <ArrowUpDown size={9} style={{ color: 'rgba(86,91,85,0.3)', flexShrink: 0, marginLeft: 2 }} />
  return dir === 'asc'
    ? <ChevronUp   size={9} style={{ color: C.inkSec, flexShrink: 0, marginLeft: 2 }} />
    : <ChevronDown size={9} style={{ color: C.inkSec, flexShrink: 0, marginLeft: 2 }} />
}

interface Props {
  sa2s:            SA2Record[]
  computedScores:  Map<string, ComputedScore>
  selectedCode:    string | null
  comparedCodes:   string[]
  activeModel:     string
  totalEligible:   number
  height:          number
  onSelect:        (code: string) => void
  onHighlight:     (code: string | null) => void
  onToggleCompare: (code: string) => void
  onClose:         () => void
  onHeightChange:  (h: number) => void
}

export function CommunityRankings({
  sa2s, computedScores, selectedCode, comparedCodes, activeModel, totalEligible,
  height, onSelect, onHighlight, onToggleCompare, onClose, onHeightChange,
}: Props) {
  const [sortField,   setSortField]   = useState<SortField>('rank')
  const [sortDir,     setSortDir]     = useState<'asc' | 'desc'>('asc')
  const [hoveredCode, setHoveredCode] = useState<string | null>(null)

  const noMotion = typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const ranked = sa2s
    .filter(s => computedScores.has(s.sa2_code))
    .map(s => ({ sa2: s, score: computedScores.get(s.sa2_code)! }))
    .sort((a, b) => a.score.rank - b.score.rank)
    .slice(0, 50)

  const rows = [...ranked].sort((a, b) => {
    let v = 0
    switch (sortField) {
      case 'rank':    v = a.score.rank - b.score.rank; break
      case 'name':    v = a.sa2.sa2_name.localeCompare(b.sa2.sa2_name, 'en-AU'); break
      case 'score':   v = b.score.score - a.score.score; break
      case 'youth':   v = (b.sa2.pop_5_17_approx ?? -1) - (a.sa2.pop_5_17_approx ?? -1); break
      case 'grounds': v = (a.sa2.facility_count_canonical ?? 999) - (b.sa2.facility_count_canonical ?? 999); break
    }
    return sortDir === 'asc' ? v : -v
  })

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDir(field === 'rank' ? 'asc' : 'desc')
    }
  }

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault()
    const startY = e.clientY
    const startH = height
    const onMove = (me: MouseEvent) => {
      onHeightChange(Math.max(160, Math.min(600, startH + startY - me.clientY)))
    }
    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  const colBase: React.CSSProperties = {
    position: 'sticky',
    top: 0,
    zIndex: 2,
    padding: '0 10px',
    textAlign: 'left',
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    color: C.inkSec,
    fontFamily: SS,
    background: C.warm,
    borderBottom: `1.5px solid ${C.divider}`,
    whiteSpace: 'nowrap',
    userSelect: 'none',
  }

  const isCompact = height < 320

  return (
    <>
      <style>{`
        @keyframes atlas-drawer-up {
          from { transform: translateY(10px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        .rankings-row:focus-visible {
          outline: 2px solid #E5C878;
          outline-offset: -2px;
        }
      `}</style>
      <div
        style={{
          height,
          background: C.ivory,
          borderTop: '1px solid rgba(229,200,120,0.25)',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          overflow: 'hidden',
          animation: noMotion ? 'none' : 'atlas-drawer-up 0.16s cubic-bezier(0.4,0,0.2,1) forwards',
        }}
        aria-label="Top communities scorecard"
        role="region"
      >
        {/* ── Resize handle ── */}
        <div
          role="separator"
          aria-label="Drag to resize rankings panel"
          title="Drag to resize"
          onMouseDown={handleResizeStart}
          style={{
            height: 10,
            background: C.surface,
            cursor: 'ns-resize',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
            flexShrink: 0,
          }}
        >
          <div style={{ width: 24, height: 1.5, borderRadius: 1, background: 'rgba(255,255,255,0.28)' }} />
          <div style={{ width: 24, height: 1.5, borderRadius: 1, background: 'rgba(255,255,255,0.28)' }} />
        </div>

        {/* ── Drawer header ── */}
        <div
          style={{
            height: 42,
            background: C.bg,
            display: 'flex',
            alignItems: 'center',
            padding: '0 14px',
            gap: 10,
            flexShrink: 0,
          }}
        >
          <span style={{ fontFamily: SR, fontSize: 15, fontWeight: 400, color: '#F7F6F1', lineHeight: 1, flexShrink: 0 }}>
            Top communities
          </span>

          {/* Active model chip */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: 'rgba(229,200,120,0.1)',
            border: '1px solid rgba(229,200,120,0.25)',
            borderRadius: 3, padding: '2px 7px', flexShrink: 0,
          }}>
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: C.gold }} />
            <span style={{ fontSize: 10, color: C.gold, fontFamily: SS, fontWeight: 600, letterSpacing: '0.05em' }}>
              {MODEL_LABELS[activeModel] ?? 'Custom'}
            </span>
          </div>

          <span style={{ fontSize: 10, color: C.dimText, fontFamily: SS }}>
            Top {ranked.length} of {totalEligible.toLocaleString('en-AU')}
          </span>

          <div style={{ flex: 1 }} />

          {/* Compact button */}
          <button
            onClick={() => onHeightChange(220)}
            title="Compact view"
            aria-pressed={isCompact}
            style={{
              padding: '0 10px', height: 26,
              background: isCompact ? 'rgba(229,200,120,0.1)' : 'transparent',
              border: `1px solid ${isCompact ? 'rgba(229,200,120,0.4)' : C.border}`,
              borderRadius: 3, cursor: 'pointer',
              display: 'flex', alignItems: 'center',
              color: isCompact ? C.gold : C.dimText,
              fontSize: 10, fontWeight: 600, fontFamily: SS, letterSpacing: '0.04em',
              transition: noMotion ? 'none' : 'all 0.15s',
            }}
          >
            Compact
          </button>

          {/* Expanded button */}
          <button
            onClick={() => onHeightChange(400)}
            title="Expanded view"
            aria-pressed={!isCompact}
            style={{
              padding: '0 10px', height: 26,
              background: !isCompact ? 'rgba(229,200,120,0.1)' : 'transparent',
              border: `1px solid ${!isCompact ? 'rgba(229,200,120,0.4)' : C.border}`,
              borderRadius: 3, cursor: 'pointer',
              display: 'flex', alignItems: 'center',
              color: !isCompact ? C.gold : C.dimText,
              fontSize: 10, fontWeight: 600, fontFamily: SS, letterSpacing: '0.04em',
              transition: noMotion ? 'none' : 'all 0.15s',
            }}
          >
            Expanded
          </button>

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close rankings"
            title="Close rankings"
            style={{
              width: 28, height: 28,
              background: 'transparent',
              border: `1px solid transparent`,
              borderRadius: 3, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: C.dimText, marginLeft: 2,
              transition: noMotion ? 'none' : 'all 0.15s',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement
              el.style.color = '#F7F6F1'
              el.style.borderColor = C.border
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement
              el.style.color = C.dimText
              el.style.borderColor = 'transparent'
            }}
          >
            <X size={13} />
          </button>
        </div>

        {/* ── Scrollable table ── */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          <table
            style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}
            aria-label="Ranked Victorian communities"
          >
            <colgroup>
              <col style={{ width: 40 }} />
              <col />
              <col style={{ width: 200 }} />
              <col style={{ width: 82 }} />
              <col style={{ width: 80 }} />
            </colgroup>

            <thead>
              <tr>
                <th
                  style={{ ...colBase, cursor: 'pointer', textAlign: 'right', padding: '0 6px 0 8px' }}
                  onClick={() => handleSort('rank')}
                  aria-sort={sortField === 'rank' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  title="Sort by rank"
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', height: 34 }}>
                    #<SortIndicator field="rank" current={sortField} dir={sortDir} />
                  </div>
                </th>

                <th
                  style={{ ...colBase, cursor: 'pointer', padding: '0 8px 0 14px' }}
                  onClick={() => handleSort('name')}
                  aria-sort={sortField === 'name' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  title="Sort alphabetically by community name"
                >
                  <div style={{ display: 'flex', alignItems: 'center', height: 34 }}>
                    Community<SortIndicator field="name" current={sortField} dir={sortDir} />
                  </div>
                </th>

                <th
                  style={{ ...colBase, cursor: 'pointer' }}
                  onClick={() => handleSort('score')}
                  aria-sort={sortField === 'score' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  title="Composite opportunity score out of 100, based on the active scoring model. Sort by score."
                >
                  <div style={{ display: 'flex', alignItems: 'center', height: 34 }}>
                    Score<SortIndicator field="score" current={sortField} dir={sortDir} />
                  </div>
                </th>

                <th
                  style={{ ...colBase, cursor: 'pointer', textAlign: 'right' }}
                  onClick={() => handleSort('youth')}
                  aria-sort={sortField === 'youth' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  title="Estimated population aged 5–17 (ABS census derivation). Sort by youth population."
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', height: 34 }}>
                    Youth<SortIndicator field="youth" current={sortField} dir={sortDir} />
                  </div>
                </th>

                <th
                  style={{ ...colBase, cursor: 'pointer', textAlign: 'right' }}
                  onClick={() => handleSort('grounds')}
                  aria-sort={sortField === 'grounds' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  title="Cricket grounds recorded within community boundary. Sort by number of grounds."
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', height: 34 }}>
                    Grounds<SortIndicator field="grounds" current={sortField} dir={sortDir} />
                  </div>
                </th>
              </tr>
            </thead>

            <tbody>
              {rows.map(({ sa2, score }) => {
                const isSelected  = sa2.sa2_code === selectedCode
                const isCompared  = comparedCodes.includes(sa2.sa2_code)
                const isHovered   = hoveredCode === sa2.sa2_code
                const groundCount = sa2.facility_count_canonical
                const barColor    = score.score >= 60 ? C.emerald
                  : score.score >= 40 ? '#1A9C74'
                  : '#3DB890'

                // Left border distinguishes selected (solid gold) from compared (subtle gold)
                const leftBorder = isSelected
                  ? '3px solid #E5C878'
                  : isCompared
                    ? '2px solid rgba(229,200,120,0.45)'
                    : '2px solid transparent'

                const rowBg = isSelected
                  ? C.selected
                  : isHovered
                    ? 'rgba(8,127,91,0.05)'
                    : 'transparent'

                return (
                  <tr
                    key={sa2.sa2_code}
                    className="rankings-row"
                    tabIndex={0}
                    onClick={() => onSelect(sa2.sa2_code)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(sa2.sa2_code) } }}
                    onMouseEnter={() => { setHoveredCode(sa2.sa2_code); onHighlight(sa2.sa2_code) }}
                    onMouseLeave={() => { setHoveredCode(null); onHighlight(null) }}
                    style={{
                      cursor: 'pointer',
                      background: rowBg,
                      borderBottom: `1px solid ${C.divider}`,
                      borderLeft: leftBorder,
                      transition: noMotion ? 'none' : 'background 0.12s',
                    }}
                    aria-selected={isSelected}
                    aria-label={`${sa2.sa2_name}, rank ${score.rank}, score ${score.score.toFixed(1)}`}
                  >
                    {/* Rank */}
                    <td style={{
                      padding: '7px 6px 7px 8px',
                      fontSize: 12, fontVariantNumeric: 'tabular-nums',
                      color: C.inkSec,
                      fontFamily: SS, fontWeight: 500,
                      textAlign: 'right',
                    }}>
                      {score.rank}
                    </td>

                    {/* Community name */}
                    <td style={{ padding: '7px 8px 7px 14px', maxWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                        {sa2.multi_indicator_priority && (
                          <div
                            title="Multi-indicator priority community"
                            aria-label="Multi-indicator priority"
                            style={{ width: 5, height: 5, borderRadius: '50%', background: C.gold, flexShrink: 0 }}
                          />
                        )}
                        <span style={{
                          fontSize: 12, color: C.ink, fontFamily: SS,
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          fontWeight: isSelected ? 600 : 400,
                        }}>
                          {sa2.sa2_name}
                        </span>
                      </div>
                    </td>

                    {/* Opportunity score — proportional bar + exact number */}
                    <td style={{ padding: '7px 10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {/* Bar track — fills available space in column */}
                        <div style={{
                          flex: 1, height: 5,
                          background: 'rgba(8,127,91,0.14)',
                          borderRadius: 3, overflow: 'hidden',
                        }}>
                          <div style={{
                            width: `${Math.min(100, Math.max(0, score.score))}%`,
                            height: '100%',
                            background: barColor,
                            borderRadius: 3,
                            transition: noMotion ? 'none' : 'width 0.45s cubic-bezier(0.4,0,0.2,1)',
                          }} />
                        </div>
                        {/* Exact score */}
                        <span style={{
                          fontSize: 12, fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                          color: C.ink, fontFamily: SS,
                          minWidth: 32, textAlign: 'right', flexShrink: 0,
                        }}>
                          {score.score.toFixed(1)}
                        </span>
                      </div>
                    </td>

                    {/* Youth 5–17 */}
                    <td style={{
                      padding: '7px 10px', textAlign: 'right',
                      fontSize: 12, fontVariantNumeric: 'tabular-nums',
                      color: C.ink, fontFamily: SS,
                    }}>
                      {fmtN(sa2.pop_5_17_approx)}
                    </td>

                    {/* Grounds */}
                    <td style={{
                      padding: '7px 10px', textAlign: 'right',
                      fontSize: 12, fontVariantNumeric: 'tabular-nums',
                      fontWeight: groundCount === 0 ? 600 : 400,
                      color: groundCount === 0 ? C.terra : C.ink,
                      fontFamily: SS,
                    }}>
                      {groundCount != null ? groundCount : 'n/a'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* ── Footer ── */}
        <div style={{
          height: 30,
          background: C.warm,
          borderTop: `1px solid ${C.divider}`,
          display: 'flex', alignItems: 'center',
          padding: '0 14px', gap: 14,
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: C.gold, flexShrink: 0 }} />
            <span style={{ fontSize: 10, color: C.inkSec, fontFamily: SS }}>Multi-indicator priority</span>
          </div>
          <span style={{ fontSize: 10, color: C.inkSec, fontFamily: SS }}>
            Scores combine proxy measures. Research estimate only.
          </span>
        </div>
      </div>
    </>
  )
}
