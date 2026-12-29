import { NavLink, useLocation } from 'react-router-dom'

// ── Homepage-specific compact footer ─────────────────────────────────────────
function HomepageFooter() {
  return (
    <footer
      style={{
        background:  '#101612',
        borderTop:   '1px solid #344239',
        fontFamily:  "'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          flexWrap:       'wrap',
          gap:            12,
          padding:        '18px clamp(20px,5vw,76px)',
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 24, height: 24, borderRadius: 6,
              background: '#2A3D30', border: '1px solid rgba(72,109,92,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
              <ellipse cx="8" cy="8" rx="6" ry="4.2" stroke="rgba(255,255,255,0.80)" strokeWidth="1.2"/>
              <rect x="5.5" y="5.2" width="5" height="5.6" rx="0.5" stroke="rgba(196,170,114,0.90)" strokeWidth="1"/>
              <line x1="5.5" y1="6.6" x2="10.5" y2="6.6" stroke="rgba(196,170,114,0.90)" strokeWidth="0.75"/>
              <line x1="5.5" y1="9.4" x2="10.5" y2="9.4" stroke="rgba(196,170,114,0.90)" strokeWidth="0.75"/>
            </svg>
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'white', letterSpacing: '-0.01em' }}>
            Cricket<span style={{ color: '#86A497' }}>Atlas</span>
          </span>
        </div>

        {/* Links + non-affiliation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <nav style={{ display: 'flex', gap: 20 }} aria-label="Footer navigation">
            {[
              { label: 'Data sources', path: '/behind-the-data' },
              { label: 'Methodology',  path: '/behind-the-data' },
              { label: 'About',        path: '/about' },
            ].map(item => (
              <NavLink
                key={item.label}
                to={item.path}
                style={{ textDecoration: 'none' }}
              >
                {({ isActive }) => (
                  <span
                    style={{
                      fontSize:   12,
                      color:      isActive ? '#B8C5BA' : 'rgba(184,197,186,0.55)',
                      transition: 'color 0.15s',
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <span style={{ fontSize: 11, color: 'rgba(184,197,186,0.35)', whiteSpace: 'nowrap' }}>
            Not affiliated with Cricket Australia.
          </span>
        </div>
      </div>
    </footer>
  )
}

// ── Main footer (all other pages — unchanged) ─────────────────────────────────
export function Footer() {
  const location = useLocation()

  if (location.pathname === '/') return <HomepageFooter />

  const year = new Date().getFullYear()

  return (
    <footer
      style={{
        background: '#141914',
        borderTop: '1px solid rgba(72,109,92,0.18)',
      }}
    >
      <div className="max-w-content mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: '#2A3D30', border: '1px solid rgba(72,109,92,0.3)' }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <ellipse cx="8" cy="8" rx="6" ry="4.2" stroke="rgba(255,255,255,0.80)" strokeWidth="1.2"/>
                  <rect x="5.5" y="5.2" width="5" height="5.6" rx="0.5" stroke="rgba(196,170,114,0.90)" strokeWidth="1"/>
                  <line x1="5.5" y1="6.6" x2="10.5" y2="6.6" stroke="rgba(196,170,114,0.90)" strokeWidth="0.75"/>
                  <line x1="5.5" y1="9.4" x2="10.5" y2="9.4" stroke="rgba(196,170,114,0.90)" strokeWidth="0.75"/>
                </svg>
              </div>
              <span
                className="font-display font-semibold text-sm"
                style={{ color: 'white', letterSpacing: '-0.01em' }}
              >
                Cricket<span style={{ color: '#C4AA72' }}>Atlas</span>
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', lineHeight: 1.65, maxWidth: '260px' }}>
              Independent geospatial analysis of community cricket across Victoria.
              An analytics portfolio project.
            </p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.18)' }}>
              Not affiliated with Cricket Australia.
            </p>
          </div>

          {/* Navigation */}
          <div className="flex flex-col gap-2">
            <div
              className="text-xs font-semibold uppercase tracking-widest mb-2"
              style={{ color: 'rgba(255,255,255,0.2)', letterSpacing: '0.08em' }}
            >
              Analysis
            </div>
            {[
              { label: 'Participation Trends', path: '/participation' },
              { label: 'Participation Explorer', path: '/explorer' },
              { label: 'Victorian Opportunity Atlas', path: '/atlas' },
              { label: 'Data Quality', path: '/quality' },
              { label: 'Methodology', path: '/research' },
            ].map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                style={{ textDecoration: 'none' }}
                className="text-xs transition-colors"
              >
                {({ isActive }) => (
                  <span style={{ color: isActive ? '#C4AA72' : 'rgba(255,255,255,0.32)' }}>
                    {item.label}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          {/* Data sources */}
          <div className="flex flex-col gap-3">
            <div
              className="text-xs font-semibold uppercase tracking-widest mb-1"
              style={{ color: 'rgba(255,255,255,0.2)', letterSpacing: '0.08em' }}
            >
              Data Sources
            </div>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.28)', lineHeight: 1.65 }}>
              Cricket Australia Annual Reports · ABS SEIFA 2021 · ABS Census 2021 ·
              AusPlay (Sport Australia) · DataVic
            </p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.18)', lineHeight: 1.65, marginTop: 4 }}>
              Facility data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.28)', textDecoration: 'none' }}>OpenStreetMap contributors</a>, ODbL 1.0 ·{' '}
              ABS data © Commonwealth of Australia, CC BY 4.0
            </p>
            <div className="flex flex-col gap-1.5 mt-1">
              <NavLink
                to="/research"
                style={{ fontSize: '12px', color: '#C4AA72', textDecoration: 'none' }}
              >
                Methodology documentation →
              </NavLink>
              <NavLink
                to="/quality"
                style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', textDecoration: 'none' }}
              >
                Data Quality Observatory →
              </NavLink>
            </div>
          </div>
        </div>

        <div
          className="mt-10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          style={{ borderTop: '1px solid rgba(72,109,92,0.15)' }}
        >
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.18)' }}>
            © {year} CricketAtlas. All analytical findings carry appropriate epistemic qualifications.
          </p>
          <NavLink
            to="/about"
            style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', textDecoration: 'none' }}
          >
            About this project
          </NavLink>
        </div>
      </div>
    </footer>
  )
}
