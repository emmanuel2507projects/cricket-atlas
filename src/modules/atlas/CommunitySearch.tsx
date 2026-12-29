import { useState, useCallback, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Search, X } from 'lucide-react'
import type { SA2Record, ComputedScore } from '../../types'

interface CommunitySearchProps {
  sa2s: SA2Record[]
  scoreMap?: Map<string, ComputedScore>
  totalEligible?: number
  onSelect: (code: string | null) => void
}

const SS = "'Inter', system-ui, sans-serif"

export function CommunitySearch({ sa2s, scoreMap, totalEligible, onSelect }: CommunitySearchProps) {
  const [query,       setQuery]       = useState('')
  const [open,        setOpen]        = useState(false)
  const [focused,     setFocused]     = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [dropRect,    setDropRect]    = useState<{ top: number; left: number; width: number } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef     = useRef<HTMLInputElement>(null)

  const matches = query.length >= 1
    ? sa2s
        .filter(s => s.is_eligible && s.sa2_name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 8)
    : []

  const handleSelect = useCallback((code: string) => {
    onSelect(code)
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
    inputRef.current?.blur()
  }, [onSelect])

  const updatePosition = useCallback(() => {
    if (containerRef.current) {
      const r = containerRef.current.getBoundingClientRect()
      setDropRect({ top: r.bottom + 6, left: r.left, width: Math.max(r.width, 320) })
    }
  }, [])

  const handleFocus = useCallback(() => {
    setFocused(true)
    updatePosition()
    setOpen(true)
  }, [updatePosition])

  const handleBlur = useCallback(() => {
    setFocused(false)
  }, [])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
    setActiveIndex(-1)
    updatePosition()
    setOpen(true)
  }, [updatePosition])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || matches.length === 0) {
      if (e.key === 'Escape') { setOpen(false); inputRef.current?.blur() }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(i => Math.min(i + 1, matches.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      handleSelect(matches[activeIndex].sa2_code)
    } else if (e.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
      inputRef.current?.blur()
    }
  }, [open, matches, activeIndex, handleSelect])

  useEffect(() => {
    function onOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener('mousedown', onOutsideClick)
    return () => document.removeEventListener('mousedown', onOutsideClick)
  }, [])

  const showDropdown = open && dropRect && (matches.length > 0 || query.length >= 1)

  const dropdown = showDropdown ? (
    <div
      role="listbox"
      aria-label="Community suggestions"
      style={{
        position: 'fixed',
        top: dropRect!.top,
        left: dropRect!.left,
        width: dropRect!.width,
        background: '#1E201F',
        border: '1px solid #555A55',
        borderRadius: 6,
        boxShadow: '0 12px 40px rgba(0,0,0,0.44), 0 4px 12px rgba(0,0,0,0.24)',
        overflow: 'hidden',
        zIndex: 9999,
        fontFamily: SS,
      }}
    >
      {matches.length > 0 ? matches.map((sa2, i) => {
        const scoreEntry = scoreMap?.get(sa2.sa2_code)
        const isActive = i === activeIndex
        return (
          <button
            key={sa2.sa2_code}
            role="option"
            aria-selected={isActive}
            onMouseDown={e => { e.preventDefault(); handleSelect(sa2.sa2_code) }}
            onMouseEnter={() => setActiveIndex(i)}
            style={{
              width: '100%', textAlign: 'left',
              padding: '9px 14px',
              background: isActive ? '#282B29' : 'transparent',
              border: 'none', cursor: 'pointer',
              borderBottom: i < matches.length - 1 ? '1px solid rgba(85,90,85,0.35)' : 'none',
              display: 'flex', alignItems: 'center', gap: 10,
              transition: 'background 0.1s',
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{
                fontSize: 13, fontWeight: 500, color: '#F7F6F1',
                display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {sa2.sa2_name}
              </span>
              {scoreEntry && totalEligible && (
                <span style={{
                  fontSize: 11, color: '#BFC4BF',
                  display: 'block', marginTop: 1, fontVariantNumeric: 'tabular-nums',
                }}>
                  Score {Math.round(scoreEntry.score)} · #{scoreEntry.rank} of {totalEligible}
                </span>
              )}
            </div>
            {sa2.multi_indicator_priority && (
              <span style={{ fontSize: 8, color: '#E5C878', flexShrink: 0 }} title="Multi-indicator priority">●</span>
            )}
          </button>
        )
      }) : (
        <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Search size={13} style={{ color: '#555A55', flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: '#BFC4BF' }}>No communities matched</span>
        </div>
      )}
    </div>
  ) : null

  return (
    <>
      <div ref={containerRef} style={{ position: 'relative', width: '100%', maxWidth: 360 }}>
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#282B29',
            border: `1px solid ${focused ? 'rgba(229,200,120,0.55)' : '#555A55'}`,
            borderRadius: 5, padding: '8px 12px',
            boxShadow: focused ? '0 0 0 2px rgba(229,200,120,0.1)' : 'none',
            transition: 'border-color 0.15s, box-shadow 0.15s',
          }}
        >
          <Search
            size={14}
            style={{ color: focused ? '#E5C878' : '#BFC4BF', flexShrink: 0, transition: 'color 0.15s' }}
          />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={showDropdown ?? false}
            aria-label="Search Victorian communities"
            aria-autocomplete="list"
            value={query}
            placeholder="Search community..."
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            style={{
              background: 'transparent', border: 'none', outline: 'none',
              fontSize: 13, color: '#F7F6F1', width: '100%', fontFamily: SS,
            }}
          />
          {query && (
            <button
              onMouseDown={e => { e.preventDefault(); setQuery(''); setOpen(false); setActiveIndex(-1) }}
              aria-label="Clear search"
              style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                color: '#BFC4BF', display: 'flex', alignItems: 'center', flexShrink: 0,
                transition: 'color 0.1s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#F7F6F1' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#BFC4BF' }}
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
      {typeof document !== 'undefined' && createPortal(dropdown, document.body)}
    </>
  )
}
