// ═══════════════════════════════════════════════════════════════════════════════
// LandingPage.tsx — CricketAtlas homepage
// Cinematic editorial homepage: hero + horizontal discovery collection
// ═══════════════════════════════════════════════════════════════════════════════

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'

// ── Design tokens (homepage-only dark system) ─────────────────────────────────
const HP = {
  bg:      '#101612',
  surface: '#17271C',
  gold:    '#D9B870',
  ivory:   '#F5F2E8',
  muted:   '#B8C5BA',
  border:  '#344239',
  font:    "'Inter', system-ui, sans-serif",
  serif:   "'Newsreader', Georgia, serif",
} as const

// Responsive gutter — consistent across hero, heading, cards, footer
const GUT = 'clamp(20px, 5vw, 76px)'

const BASE = import.meta.env.BASE_URL
function img(filename: string): string {
  return encodeURI(`${BASE}images/${filename}`)
}

// ── Card data — Opportunity Atlas leads as the flagship research experience ────
const CARDS = [
  {
    id:       'atlas',
    category: 'OPPORTUNITY ATLAS',
    question: 'Where could cricket grow next?',
    desc:     'Explore Victorian communities, youth populations and access to facilities.',
    href:     '/atlas',
    webp:     'homepage-opportunity-atlas.webp',
    alt:      'Aerial view of Victorian community cricket facilities',
    flagship: true,
    pos:      'center 50%',
    goldQ:    true,
  },
  {
    id:       'participation',
    category: 'PARTICIPATION',
    question: 'Is Australian cricket growing?',
    desc:     'Understand how participation has changed over time.',
    href:     '/participation',
    webp:     "Australian Junior Cricketer's Straight Drive.webp",
    alt:      'Junior cricketer playing a straight drive shot on a sunlit oval',
    flagship: false,
    pos:      'center 30%',
    goldQ:    false,
  },
  {
    id:       'explorer',
    category: 'EXPLORER',
    question: 'Who is playing the game?',
    desc:     'Investigate differences in participation across demographic groups.',
    href:     '/explorer',
    webp:     'Sunny suburban cricket break.webp',
    alt:      'Players enjoying a break during a suburban community cricket match',
    flagship: false,
    pos:      'center 40%',
    goldQ:    false,
  },
  {
    id:       'behind-the-data',
    category: 'BEHIND THE DATA',
    question: 'What can the numbers really tell us?',
    desc:     'Understand how the evidence is collected, measured and interpreted.',
    href:     '/behind-the-data',
    webp:     'homepage-behind-the-data.webp',
    alt:      'Cricket stumps on a sunlit ground, representing analytical rigour',
    flagship: false,
    pos:      'center 40%',
    goldQ:    false,
  },
  {
    id:       'about',
    category: 'ABOUT',
    question: 'Why was CricketAtlas built?',
    desc:     'Discover the purpose and approach behind the platform.',
    href:     '/about',
    webp:     'Community Cricket Beyond the Boundary.webp',
    alt:      'Teenage cricket players sitting on a bench watching community cricket',
    flagship: false,
    pos:      'center 35%',
    goldQ:    false,
  },
]

const CARD_W      = 300
const PHOTO_H     = 170
const CARD_G      = 16
const SCROLL_STEP = CARD_W + CARD_G

// ── Editorial feature card — question-led, Netflix-style hover ───────────────
function FeatureCard({
  card,
  reducedMotion,
  dimmed,
  hoverDimmed,
  dragMovedRef,
  onHoverIn,
  onHoverOut,
}: {
  card: typeof CARDS[0]
  reducedMotion: boolean
  dimmed: boolean
  hoverDimmed: boolean
  dragMovedRef: React.MutableRefObject<boolean>
  onHoverIn: (id: string) => void
  onHoverOut: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const on  = !reducedMotion && hovered
  const dim = !reducedMotion && (dimmed || hoverDimmed) && !hovered
  const EAS = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'

  const handleEnter = () => { setHovered(true); onHoverIn(card.id) }
  const handleLeave = () => { setHovered(false); onHoverOut() }

  return (
    // z-index wrapper — allows raised card to appear above its neighbours
    <div style={{ position: 'relative', zIndex: on ? 2 : 1 }}>
      <Link
        to={card.href}
        aria-label={`${card.category}: ${card.question}`}
        onClick={(e) => { if (dragMovedRef.current) e.preventDefault() }}
        style={{
          display:         'block',
          textDecoration:  'none',
          flexShrink:      0,
          width:           CARD_W,
          scrollSnapAlign: 'start',
          outline:         'none',
          transform:       on
            ? 'translateY(-8px) scale(1.03)'
            : 'translateY(0) scale(1)',
          transition:      reducedMotion ? 'none' : `transform 180ms ${EAS}`,
        }}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={() => { setHovered(true); onHoverIn(card.id) }}
        onBlur={() => { setHovered(false); onHoverOut() }}
      >
        {/* Photograph */}
        <div style={{
          height:       PHOTO_H,
          overflow:     'hidden',
          position:     'relative',
          borderRadius: 7,
          background:   HP.surface,
        }}>
          <img
            src={img(card.webp)}
            alt={card.alt}
            loading="lazy"
            style={{
              width:          '100%',
              height:         '100%',
              objectFit:      'cover',
              objectPosition: card.pos,
              display:        'block',
              transform:      on ? 'scale(1.10)' : 'scale(1)',
              filter:         on ? 'brightness(1.12)' : dim ? 'brightness(0.90)' : 'brightness(1)',
              transition:     reducedMotion
                ? 'none'
                : `transform 280ms ${EAS}, filter 240ms ${EAS}`,
            }}
          />
          {/* Flagship: hairline gold at base of photo */}
          {card.flagship && (
            <div style={{
              position:   'absolute',
              bottom:     0, left: 0, right: 0,
              height:     2,
              background: `linear-gradient(90deg, transparent 0%, ${HP.gold} 50%, transparent 100%)`,
            }} />
          )}
        </div>

        {/* Text area — dims gently; opacity kept high enough for comfortable readability */}
        <div style={{
          paddingTop: 12,
          opacity:    dim ? 0.72 : 1,
          transition: reducedMotion ? 'none' : `opacity 240ms ${EAS}`,
        }}>
          {/* Category label + directional arrow */}
          <div style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            marginBottom:   9,
          }}>
            <span style={{
              fontFamily:    HP.font,
              fontSize:      11,
              fontWeight:    600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase' as const,
              color:         'rgba(184,197,186,0.48)',
              lineHeight:    1,
            }}>
              {card.category}
            </span>
            <span style={{
              fontSize:   13,
              color:      card.flagship
                ? HP.gold
                : (on ? 'rgba(184,197,186,0.92)' : 'rgba(184,197,186,0.38)'),
              transform:  on ? 'translate(4px,-4px)' : 'translate(0,0)',
              transition: reducedMotion ? 'none' : `transform 180ms ${EAS}, color 180ms ${EAS}`,
              display:    'inline-block',
              lineHeight: 1,
              flexShrink: 0,
            }}>
              ↗
            </span>
          </div>

          {/* Editorial question — dominant */}
          <p style={{
            fontFamily:    HP.serif,
            fontWeight:    400,
            fontSize:      21,
            color:         card.goldQ
              ? HP.gold
              : (on ? '#FFFFFF' : HP.ivory),
            lineHeight:    1.20,
            letterSpacing: '-0.02em',
            margin:        '0 0 10px',
            transition:    (!reducedMotion && !card.goldQ) ? `color 180ms ${EAS}` : 'none',
          }}>
            {card.question}
          </p>

          {/* Description — always visible, brightens on hover */}
          <p style={{
            fontFamily: HP.font,
            fontSize:   14,
            color:      on ? 'rgba(184,197,186,0.90)' : 'rgba(184,197,186,0.68)',
            lineHeight: 1.55,
            margin:     0,
            transition: reducedMotion ? 'none' : `color 180ms ${EAS}`,
          }}>
            {card.desc}
          </p>
        </div>
      </Link>
    </div>
  )
}

// ── Understated arrow button ──────────────────────────────────────────────────
function ArrowBtn({
  dir,
  disabled,
  onClick,
}: {
  dir: 'prev' | 'next'
  disabled: boolean
  onClick: () => void
}) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label={dir === 'prev' ? 'Previous' : 'Next'}
      style={{
        width:          32,
        height:         32,
        borderRadius:   '50%',
        border:         `1px solid ${disabled ? 'rgba(52,66,57,0.18)' : hov ? 'rgba(52,66,57,1)' : 'rgba(52,66,57,0.80)'}`,
        background:     (!disabled && hov) ? 'rgba(52,66,57,0.35)' : 'transparent',
        color:          disabled ? 'rgba(184,197,186,0.16)' : hov ? '#FFFFFF' : 'rgba(184,197,186,0.82)',
        cursor:         disabled ? 'not-allowed' : 'pointer',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        fontSize:       13,
        lineHeight:     1,
        transition:     'border-color 0.15s, color 0.15s, background 0.15s',
        flexShrink:     0,
      }}
    >
      {dir === 'prev' ? '←' : '→'}
    </button>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function LandingPage() {
  const [reducedMotion, setReducedMotion] = useState(false)
  const [canPrev,       setCanPrev]       = useState(false)
  const [canNext,       setCanNext]       = useState(true)
  const [hasOverflow,   setHasOverflow]   = useState(true)

  // Settle effect: atlas starts as the settled card so it is visually emphasised on load.
  // Surrounding cards dim gently — opacity kept high enough for comfortable readability.
  const [settledId,   setSettledId]   = useState<string | null>('atlas')
  const [hasScrolled, setHasScrolled] = useState(true)
  const [isScrolling, setIsScrolling] = useState(false)

  // Hover tracking: dims adjacent cards while one is hovered (Netflix feel)
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)

  // Hero CTA hover state
  const [ctaHovered, setCtaHovered] = useState(false)

  const scrollRef    = useRef<HTMLDivElement>(null)
  const scrollEndRef = useRef<number | null>(null)

  // Drag-to-scroll state
  const dragMovedRef = useRef(false)
  const dragStateRef = useRef({ dragging: false, startX: 0, startScroll: 0 })

  // Reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const h = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])

  // Scroll position tracking + settle detection
  const updateScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const pos = el.scrollLeft
    setHasOverflow(max > 4)
    setCanPrev(pos > 4)
    setCanNext(pos < max - 4)
    setHasScrolled(true)
    setIsScrolling(true)

    if (scrollEndRef.current) window.clearTimeout(scrollEndRef.current)
    scrollEndRef.current = window.setTimeout(() => {
      setIsScrolling(false)
      // Determine which card is most centred in the visible area
      const gutPx = Math.min(76, Math.max(20, el.clientWidth * 0.05))
      const visibleCenter = el.scrollLeft + el.clientWidth / 2 - gutPx
      const idx = Math.max(0, Math.min(
        CARDS.length - 1,
        Math.round((visibleCenter - CARD_W / 2) / SCROLL_STEP),
      ))
      setSettledId(CARDS[idx]?.id ?? null)
    }, 160)
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.addEventListener('scroll', updateScroll, { passive: true })
    const ro = new ResizeObserver(updateScroll)
    ro.observe(el)
    updateScroll()
    return () => {
      el.removeEventListener('scroll', updateScroll)
      ro.disconnect()
      if (scrollEndRef.current) window.clearTimeout(scrollEndRef.current)
    }
  }, [updateScroll])

  // Global mouseup — ends drag even if released outside the scroll area
  useEffect(() => {
    const up = () => {
      if (!dragStateRef.current.dragging) return
      dragStateRef.current.dragging = false
      // Reset moved flag after click event has fired
      setTimeout(() => { dragMovedRef.current = false }, 0)
    }
    window.addEventListener('mouseup', up)
    return () => window.removeEventListener('mouseup', up)
  }, [])

  // Arrow button scroll
  const scroll = useCallback((dir: 'prev' | 'next') => {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({
      left:     dir === 'next' ? SCROLL_STEP : -SCROLL_STEP,
      behavior: reducedMotion ? 'instant' : 'smooth',
    })
  }, [reducedMotion])

  // Keyboard navigation on scroll container
  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scroll('next') }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); scroll('prev') }
  }, [scroll])

  // Card hover callbacks — shared with FeatureCard children
  const onCardHoverIn  = useCallback((id: string) => setHoveredCard(id), [])
  const onCardHoverOut = useCallback(() => setHoveredCard(null), [])

  // Desktop drag-to-scroll handlers
  const onDragMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const el = scrollRef.current
    if (!el) return
    dragStateRef.current = { dragging: true, startX: e.pageX, startScroll: el.scrollLeft }
    dragMovedRef.current = false
  }, [])

  const onDragMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return
    const dx = e.pageX - dragStateRef.current.startX
    if (Math.abs(dx) > 6) dragMovedRef.current = true
    const el = scrollRef.current
    if (el) el.scrollLeft = dragStateRef.current.startScroll - dx
  }, [])

  const onDragMouseUp = useCallback(() => {
    if (!dragStateRef.current.dragging) return
    dragStateRef.current.dragging = false
    setTimeout(() => { dragMovedRef.current = false }, 0)
  }, [])

  // Settle dimming: active only after the user has scrolled, only when overflow exists
  const hasSettledFocus = hasScrolled && !isScrolling && settledId !== null && hasOverflow

  return (
    <div
      style={{
        background: HP.bg,
        marginTop:  '-56px', // extend behind transparent nav
        fontFamily: HP.font,
      }}
    >
      {/* Scrollbar hiding + focus styles + responsive atlas card */}
      <style>{`
        .ca-scroll-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .ca-scroll-hide::-webkit-scrollbar { display: none; }
        .ca-scroll-hide:focus { outline: none; }
        .ca-scroll-hide:focus-visible {
          outline: 2px solid rgba(29,184,150,0.5);
          outline-offset: -2px;
        }
      `}</style>

      {/* ── 1. HERO ──────────────────────────────────────────────────────────── */}
      <section
        style={{
          position: 'relative',
          height:   'clamp(460px, 58vh, 560px)',
          overflow: 'hidden',
        }}
        aria-label="CricketAtlas — cinematic hero"
      >
        {/* Background photo */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <img
            src={img('homepage-hero.webp')}
            alt="Community cricket match at golden hour with Melbourne skyline in background"
            fetchPriority="high"
            style={{
              width:          '100%',
              height:         '100%',
              objectFit:      'cover',
              objectPosition: 'center 18%',
              display:        'block',
            }}
          />
        </div>

        {/* Gradient — covers the left and bottom, keeps a veil across the full width */}
        <div style={{
          position:   'absolute',
          inset:      0,
          background: 'linear-gradient(105deg, rgba(16,22,18,0.94) 0%, rgba(16,22,18,0.72) 30%, rgba(16,22,18,0.28) 56%, rgba(16,22,18,0.10) 78%, rgba(16,22,18,0.06) 100%)',
        }} />

        {/* Bottom dissolve — deepens so the card row transition is seamless */}
        <div style={{
          position:   'absolute',
          bottom:     0, left: 0, right: 0,
          height:     130,
          background: 'linear-gradient(to top, rgba(16,22,18,1) 0%, rgba(16,22,18,0.60) 55%, transparent 100%)',
        }} />

        {/* Hero content — anchored bottom-left */}
        <div style={{
          position: 'absolute',
          bottom:   0, left: 0,
          padding:  `clamp(16px,2vw,32px) ${GUT}`,
          zIndex:   10,
        }}>

          <div style={{ maxWidth: 460 }}>
            <h1 style={{
              fontFamily:    HP.serif,
              fontWeight:    400,
              fontSize:      'clamp(1.75rem, 3vw, 2.75rem)',
              color:         HP.ivory,
              lineHeight:    1.10,
              letterSpacing: '-0.025em',
              margin:        0,
              marginBottom:  8,
            }}>
              Understanding Australian community cricket.
            </h1>

            <p style={{
              fontFamily:    HP.serif,
              fontStyle:     'italic',
              fontWeight:    400,
              fontSize:      'clamp(1rem, 1.5vw, 1.4rem)',
              color:         HP.gold,
              lineHeight:    1.2,
              margin:        0,
              marginBottom:  14,
              letterSpacing: '-0.01em',
            }}>
              From participation to opportunity.
            </p>

            <p style={{
              fontFamily: HP.font,
              fontSize:   'clamp(12px, 1vw, 14px)',
              color:      'rgba(184,197,186,0.78)',
              lineHeight: 1.65,
              margin:     '0 0 20px',
              maxWidth:   420,
            }}>
              Discover who plays Australian community cricket, how participation
              is changing and where the game could grow.
            </p>

            <Link
              to="/atlas"
              onMouseEnter={() => setCtaHovered(true)}
              onMouseLeave={() => setCtaHovered(false)}
              style={{
                display:        'inline-flex',
                alignItems:     'center',
                gap:            9,
                padding:        '11px 22px',
                borderRadius:   6,
                background:     ctaHovered ? '#E8C97A' : HP.gold,
                color:          '#0D1210',
                fontFamily:     HP.font,
                fontSize:       14,
                fontWeight:     600,
                letterSpacing:  '-0.01em',
                textDecoration: 'none',
                transition:     'background 0.15s',
                lineHeight:     1,
                boxShadow:      '0 2px 16px rgba(217,184,112,0.22)',
              }}
            >
              Explore the Opportunity Atlas
              {/* Location pin — scales gently on hover */}
              <svg
                width="13"
                height="17"
                viewBox="0 0 14 18"
                fill="none"
                aria-hidden="true"
                style={{
                  transform:  ctaHovered ? 'scale(1.12) translateY(-1px)' : 'scale(1) translateY(0)',
                  transition: 'transform 0.22s cubic-bezier(0.34,1.56,0.64,1)',
                  flexShrink: 0,
                  marginLeft: 2,
                }}
              >
                <path
                  d="M7 0C3.13 0 0 3.13 0 7c0 5.25 7 11 7 11s7-5.75 7-11c0-3.87-3.13-7-7-7z"
                  fill="#0D1210"
                  fillOpacity="0.75"
                />
                <circle cx="7" cy="7" r="2.5" fill="#D9B870" />
              </svg>
            </Link>
          </div>

        </div>
      </section>

      {/* ── 2. DISCOVERY COLLECTION ──────────────────────────────────────────── */}
      <section
        style={{ background: HP.bg, paddingBottom: 44 }}
        aria-label="Explore CricketAtlas modules"
      >
        {/* Header: upright editorial serif heading + compact arrow controls */}
        <div style={{
          display:         'flex',
          alignItems:      'center',
          justifyContent:  'space-between',
          padding:         `18px ${GUT} 14px`,
        }}>
          <h2 style={{
            fontFamily:    HP.serif,
            fontSize:      'clamp(0.95rem, 1.4vw, 1.2rem)',
            fontWeight:    400,
            color:         HP.ivory,
            letterSpacing: '-0.01em',
            margin:        0,
          }}>
            Explore CricketAtlas
          </h2>

          {hasOverflow && (
            <div style={{ display: 'flex', gap: 7 }}>
              <ArrowBtn dir="prev" disabled={!canPrev} onClick={() => scroll('prev')} />
              <ArrowBtn dir="next" disabled={!canNext} onClick={() => scroll('next')} />
            </div>
          )}
        </div>

        {/* Drag-to-scroll outer wrapper + scrollable card row */}
        <div
          onMouseDown={onDragMouseDown}
          onMouseMove={onDragMouseMove}
          onMouseUp={onDragMouseUp}
          style={{ userSelect: 'none' }}
        >
          <div
            ref={scrollRef}
            className="ca-scroll-hide"
            role="list"
            tabIndex={0}
            aria-label="Module cards — use arrow keys or swipe to browse"
            onKeyDown={onKeyDown}
            style={{
              display:         'flex',
              gap:             CARD_G,
              overflowX:       'auto',
              overflowY:       'hidden',
              scrollSnapType:  'x mandatory',
              WebkitOverflowScrolling: 'touch' as React.CSSProperties['WebkitOverflowScrolling'],
              paddingLeft:     GUT,
              paddingRight:    GUT,
              paddingTop:      20,
              paddingBottom:   24,
              touchAction:     'pan-x pan-y',
            }}
          >
            {CARDS.map(card => (
              <div
                key={card.id}
                role="listitem"
                style={{ flexShrink: 0 }}
              >
                <FeatureCard
                  card={card}
                  reducedMotion={reducedMotion}
                  dimmed={hasSettledFocus && card.id !== settledId}
                  hoverDimmed={hoveredCard !== null && hoveredCard !== card.id}
                  dragMovedRef={dragMovedRef}
                  onHoverIn={onCardHoverIn}
                  onHoverOut={onCardHoverOut}
                />
              </div>
            ))}

            {/* Trailing spacer — partial next-card reveal */}
            <div style={{ flexShrink: 0, width: 24 }} />
          </div>
        </div>
      </section>
    </div>
  )
}
