import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Participation', path: '/participation', title: 'National Participation Trends' },
  { label: 'Explorer', path: '/explorer', title: 'Cricket Participation Explorer' },
  { label: 'Opportunity Atlas', path: '/atlas', title: 'Victorian Opportunity Atlas', highlight: true },
  { label: 'Behind the Data', path: '/behind-the-data', title: 'Data Sources, Methodology & Limitations' },
]

const ink    = '#14212D'
const muted  = '#64748B'
const accent = '#486D5C'   // muted eucalyptus (replaces bright teal)
const border = '#DCE4E1'

export function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled]     = useState(false)
  const location = useLocation()

  useEffect(() => { setMobileOpen(false) }, [location])

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handler, { passive: true })
    handler()
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // isHomepage: used for dark-treatment colour decisions throughout all scroll states
  const isHomepage = location.pathname === '/'
  // isHero: purely controls transparency — homepage AND at top
  const isHero = isHomepage && !scrolled

  // Homepage: always dark. Other pages: always light.
  const navBg     = isHomepage
    ? (scrolled ? 'rgba(16,22,18,0.95)' : 'transparent')
    : '#FFFFFF'
  const navBorder = isHomepage
    ? (scrolled ? '1px solid rgba(52,66,57,0.5)' : '1px solid transparent')
    : `1px solid ${border}`
  const navShadow = scrolled && !isHomepage ? '0 1px 8px rgba(21,35,49,0.07)' : 'none'
  const navBlur   = isHomepage && scrolled ? 'blur(12px) saturate(1.4)' : 'none'

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background:          navBg,
        borderBottom:        navBorder,
        boxShadow:           navShadow,
        backdropFilter:      navBlur,
        WebkitBackdropFilter: navBlur,
      } as React.CSSProperties}
    >
      <div className="max-w-content mx-auto px-6">
        <div className="flex items-center justify-between h-14">

          {/* Wordmark */}
          <div className="flex items-center">
            <NavLink
              to="/"
              className="flex items-center gap-2.5 group"
              aria-label="CricketAtlas home"
              style={{ textDecoration: 'none' }}
            >
              {/* Concept A: aerial cricket oval icon */}
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 group-hover:scale-105 flex-shrink-0"
                style={{ background: '#2A3D30', border: '1px solid rgba(72,109,92,0.3)' }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  {/* Oval boundary */}
                  <ellipse cx="8" cy="8" rx="6" ry="4.2" stroke="rgba(255,255,255,0.80)" strokeWidth="1.2"/>
                  {/* Pitch rectangle */}
                  <rect x="5.5" y="5.2" width="5" height="5.6" rx="0.5" stroke="rgba(196,170,114,0.90)" strokeWidth="1"/>
                  {/* Crease lines */}
                  <line x1="5.5" y1="6.6" x2="10.5" y2="6.6" stroke="rgba(196,170,114,0.90)" strokeWidth="0.75"/>
                  <line x1="5.5" y1="9.4" x2="10.5" y2="9.4" stroke="rgba(196,170,114,0.90)" strokeWidth="0.75"/>
                </svg>
              </div>
              <span
                className="font-display font-semibold text-[15px] leading-none"
                style={{
                  color:         isHomepage ? 'white' : ink,
                  letterSpacing: '-0.01em',
                  transition:    'color 0.3s',
                }}
              >
                Cricket<span style={{ color: isHomepage ? '#86A497' : accent }}>Atlas</span>
              </span>
              {/* Home indicator — only shown on non-homepage so users know where the logo leads */}
              {!isHomepage && (
                <svg
                  width="13" height="13" viewBox="0 0 13 13" fill="none"
                  aria-hidden="true"
                  style={{ opacity: 0.38, flexShrink: 0, marginLeft: -4 }}
                >
                  <path d="M1.5 6.5L6.5 2l5 4.5" stroke={ink} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2.5 5.7V11h3V8h2v3h3V5.7" stroke={ink} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </NavLink>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5" aria-label="Main navigation">
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                title={item.title}
                style={{ textDecoration: 'none' }}
                className={({ isActive }) =>
                  item.highlight
                    ? isActive
                      ? 'px-3.5 py-1.5 text-sm font-semibold rounded-md'
                      : 'px-3.5 py-1.5 text-sm font-semibold rounded-md transition-all duration-150'
                    : 'px-3.5 py-1.5 text-sm rounded-md transition-all duration-150'
                }
              >
                {({ isActive }) => (
                  <span
                    style={
                      item.highlight
                        ? {
                            color:        isActive ? accent : (isHomepage ? 'rgba(29,184,150,0.85)' : 'rgba(0,131,92,0.8)'),
                            background:   isActive ? 'rgba(29,184,150,0.10)' : 'transparent',
                            padding:      '6px 14px',
                            borderRadius: '6px',
                            border:       isActive ? `1px solid rgba(29,184,150,0.22)` : '1px solid transparent',
                            display:      'block',
                            transition:   'all 0.2s',
                          }
                        : {
                            color:        isActive
                              ? (isHomepage ? 'white' : ink)
                              : (isHomepage ? 'rgba(255,255,255,0.72)' : muted),
                            fontWeight:   isActive ? 600 : 400,
                            padding:      '6px 14px',
                            borderRadius: '6px',
                            display:      'block',
                            transition:   'color 0.2s',
                          }
                    }
                  >
                    {item.label}
                  </span>
                )}
              </NavLink>
            ))}
            <NavLink
              to="/about"
              style={{ textDecoration: 'none' }}
              className="ml-1 px-3.5 py-1.5 text-sm rounded-md"
            >
              {({ isActive }) => (
                <span
                  style={{
                    color:        isActive
                      ? (isHomepage ? 'white' : ink)
                      : (isHomepage ? 'rgba(255,255,255,0.58)' : '#94A3B8'),
                    padding:      '6px 14px',
                    borderRadius: '6px',
                    display:      'block',
                    transition:   'color 0.2s',
                  }}
                >
                  About
                </span>
              )}
            </NavLink>
          </nav>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg transition-colors"
            style={{
              color:      isHomepage ? 'rgba(255,255,255,0.75)' : muted,
              background: isHomepage ? 'rgba(255,255,255,0.08)' : 'rgba(21,35,49,0.06)',
            }}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="md:hidden animate-fade-in"
          style={{
            background: isHomepage ? 'rgba(16,22,18,0.97)' : '#FFFFFF',
            borderTop:  `1px solid ${isHomepage ? 'rgba(52,66,57,0.6)' : border}`,
          }}
        >
          <nav className="px-6 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                style={{ textDecoration: 'none' }}
                className="rounded-lg transition-colors"
              >
                {({ isActive }) => (
                  <span
                    className="flex items-center justify-between px-4 py-3 rounded-lg"
                    style={{
                      color: item.highlight
                        ? accent
                        : isActive
                          ? (isHomepage ? 'white' : ink)
                          : (isHomepage ? 'rgba(255,255,255,0.72)' : muted),
                      background: isActive
                        ? (isHomepage ? 'rgba(255,255,255,0.06)' : 'rgba(21,35,49,0.04)')
                        : 'transparent',
                    }}
                  >
                    <span className="text-sm font-medium">{item.label}</span>
                    <span className="text-xs" style={{ color: isHomepage ? 'rgba(255,255,255,0.25)' : '#CBD5E1' }}>
                      {item.title}
                    </span>
                  </span>
                )}
              </NavLink>
            ))}
            <NavLink
              to="/about"
              style={{ textDecoration: 'none' }}
              className="rounded-lg"
            >
              {({ isActive }) => (
                <span
                  className="flex items-center px-4 py-3 rounded-lg text-sm font-medium"
                  style={{
                    color: isActive
                      ? (isHomepage ? 'white' : ink)
                      : (isHomepage ? 'rgba(255,255,255,0.58)' : '#94A3B8'),
                    background: isActive
                      ? (isHomepage ? 'rgba(255,255,255,0.06)' : 'rgba(21,35,49,0.04)')
                      : 'transparent',
                  }}
                >
                  About
                </span>
              )}
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  )
}
