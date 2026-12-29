import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

// ── Tokens ────────────────────────────────────────────────────────────────────
const C = {
  bg0: '#191B1A', bg1: '#252B29',
  em: '#22AD76', gold: '#E5C878', blue: '#3988B7',
  div0: '#2E3634',
  text: '#F4F6F8', textSec: '#C4CBC7', textMut: '#7A8A8D',
}
const SR = "'Newsreader', Georgia, serif"
const SS = "'Inter', system-ui, sans-serif"
const SM = "'JetBrains Mono', 'Fira Code', monospace"
const EAS = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
const BASE = import.meta.env.BASE_URL

// ── Scroll-reveal hook ────────────────────────────────────────────────────────
function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); obs.disconnect() }
    }, { threshold })
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

// ── Data ──────────────────────────────────────────────────────────────────────
const MODULES = [
  { num: '01', category: 'PARTICIPATION', question: 'Is Australian cricket growing?', desc: 'Seven seasons of registered participation, COVID context and demographic trends.', to: '/participation', img: "Australian Junior Cricketer's Straight Drive.webp", pos: 'center 30%', flagship: false },
  { num: '02', category: 'EXPLORER', question: 'Who is playing the game?', desc: 'AusPlay survey estimates with the July 2023 methodology break explicitly marked.', to: '/explorer', img: 'Sunny suburban cricket break.webp', pos: 'center 40%', flagship: false },
  { num: '03', category: 'OPPORTUNITY ATLAS', question: 'Where could cricket grow next?', desc: 'Geospatial priority-ranking of 516 Victorian communities for cricket growth investment.', to: '/atlas', img: 'homepage-opportunity-atlas.webp', pos: 'center 50%', flagship: true },
  { num: '04', category: 'BEHIND THE DATA', question: 'What can the numbers really tell us?', desc: 'Sources, validation, definitions and analytical limitations in one place.', to: '/behind-the-data', img: 'homepage-behind-the-data.webp', pos: 'center 40%', flagship: false },
]

const COMMITMENTS = [
  'Registered participation counts and AusPlay survey estimates are never combined or compared as equivalent measures.',
  'The AusPlay methodology break introduced in July 2023 is explicitly marked on all relevant charts; pre- and post-break series are shown separately.',
  'Aggregate participation growth is never treated as evidence of individual acquisition or retention.',
  'Geographic accessibility proxies are clearly distinguished from actual programme access and facility capacity.',
  'Analytical conclusions are determined by the data, not set in advance to support a narrative.',
]

const DATASETS = [
  { name: 'Cricket Australia Annual Participation Census', licence: 'Public report' },
  { name: 'AusPlay (Sport Australia)', licence: 'CC BY 3.0 AU' },
  { name: 'ABS Census of Population and Housing 2021', licence: 'CC BY 4.0' },
  { name: 'ABS SEIFA 2021 (IRSD + IEO)', licence: 'CC BY 4.0' },
  { name: 'ABS SA2 Boundaries (ASGS Edition 3)', licence: 'CC BY 4.0' },
  { name: 'DataVic Sport and Recreation Facilities', licence: 'CC BY 4.0' },
  { name: 'OpenStreetMap Cricket Facilities', licence: 'ODbL 1.0' },
]

const STACK = [
  { label: 'Data pipeline', chips: ['Python', 'pandas', 'GeoPandas', 'DuckDB', 'SQL', 'Pandera', 'pytest'], color: C.blue },
  { label: 'Frontend',      chips: ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router'],       color: C.em   },
  { label: 'Visualisation', chips: ['Apache ECharts', 'MapLibre GL JS', 'OpenFreeMap'],                       color: C.gold },
]

export default function AboutPage() {
  const [hoveredMod, setHoveredMod] = useState<string | null>(null)

  const [authorRef,  authorVis]  = useInView()
  const [modsRef,    modsVis]    = useInView()
  const [commitRef,  commitVis]  = useInView()
  const [dataRef,    dataVis]    = useInView()
  const [stackRef,   stackVis]   = useInView()
  const [bottomRef,  bottomVis]  = useInView()

  return (
    <div style={{ background: C.bg0, minHeight: '100vh', paddingTop: 56, fontFamily: SS, color: C.text }}>
      <style>{`
        @keyframes abFadeUp   { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes abFadeIn   { from{opacity:0} to{opacity:1} }
        @keyframes abSlideL   { from{opacity:0;transform:translateX(-18px)} to{opacity:1;transform:translateX(0)} }
        @keyframes abPulse    { 0%{box-shadow:0 0 0 0 rgba(34,173,118,.45)} 70%{box-shadow:0 0 0 14px rgba(34,173,118,0)} 100%{box-shadow:0 0 0 0 rgba(34,173,118,0)} }
        @keyframes abBarGrow  { from{transform:scaleX(0)} to{transform:scaleX(1)} }

        .ab-commit-row { transition: background .18s, padding-left .2s, border-color .18s; cursor: default; border-bottom: 1px solid ${C.div0}; }
        .ab-commit-row:hover { background: rgba(34,173,118,.05); padding-left: 10px; border-color: rgba(34,173,118,.25); }
        .ab-commit-row:hover .ab-num { color: ${C.em} !important; }
        .ab-commit-row:hover .ab-txt { color: ${C.text} !important; }

        .ab-data-row { transition: background .15s; border-bottom: 1px solid ${C.div0}; }
        .ab-data-row:hover { background: rgba(255,255,255,.04); }
        .ab-data-row:hover .ab-badge { box-shadow: 0 0 10px rgba(34,173,118,.35); }

        .ab-chip { transition: transform .18s ${EAS}, background .15s, box-shadow .15s; cursor: default; }
        .ab-chip:hover { transform: scale(1.08) translateY(-2px); box-shadow: 0 4px 14px rgba(0,0,0,.25); }

        .ab-stack-row { transition: opacity .2s; }
        .ab-stack-row:hover { opacity: 1 !important; }

        .ab-nav-link { transition: color .15s, transform .18s ${EAS} !important; }
        .ab-nav-link:hover { transform: translateX(5px) !important; }

        .ab-avatar { animation: abPulse 2.6s ease-in-out 1.4s infinite; }

        .ab-contact { transition: color .18s, letter-spacing .16s; text-decoration: none; }
        .ab-contact:hover { color: ${C.em} !important; letter-spacing: .02em; }

        @media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
      `}</style>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section style={{ position: 'relative', minHeight: 'clamp(420px, 58vh, 620px)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url("${BASE}images/${encodeURIComponent('Cricketers Walking Beneath the Gum Trees.webp')}")`, backgroundSize: 'cover', backgroundPosition: 'center 38%', filter: 'brightness(.28)' }} />
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, ${C.bg0} 14%, rgba(25,27,26,.5) 55%, transparent 100%)` }} />
        <div style={{ position: 'relative', maxWidth: 1100, margin: '0 auto', padding: '0 clamp(24px,5vw,56px) 56px', width: '100%' }}>
          <p style={{ fontFamily: SM, fontSize: 11, letterSpacing: '.12em', color: C.em, margin: '0 0 20px', animation: 'abFadeUp .6s ease .05s both' }}>
            CRICKETATLAS
          </p>
          <h1 style={{ fontFamily: SR, fontSize: 'clamp(44px,7vw,80px)', fontWeight: 600, lineHeight: 1.05, color: C.text, margin: '0 0 28px', letterSpacing: '-.02em', animation: 'abFadeUp .7s ease .18s both' }}>
            About<br /><em style={{ color: C.em, fontStyle: 'italic' }}>this project</em>
          </h1>
          <p style={{ fontFamily: SS, fontSize: 'clamp(16px,2vw,19px)', lineHeight: 1.75, color: C.textSec, maxWidth: 580, margin: '0 0 32px', animation: 'abFadeUp .6s ease .34s both' }}>
            Independent research into community cricket in Victoria. Real data, honest analysis, genuine questions about where the game can grow.
          </p>
          <div style={{ height: 2, maxWidth: 80, background: `linear-gradient(90deg, ${C.em}, transparent)`, borderRadius: 1, transformOrigin: 'left', animation: 'abBarGrow .8s ease .6s both' }} />
        </div>
      </section>

      <div style={{ borderTop: `1px solid ${C.div0}` }} />

      {/* ── Author ───────────────────────────────────────────────────────────── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '64px clamp(24px,5vw,56px)' }}>
        <div ref={authorRef} style={{ display: 'flex', gap: 32, alignItems: 'flex-start', flexWrap: 'wrap', animation: authorVis ? `abFadeUp .7s ${EAS} both` : 'none' }}>
          {/* Avatar with pulse ring */}
          <div className="ab-avatar" style={{ width: 72, height: 72, borderRadius: '50%', background: `${C.em}18`, border: `2px solid ${C.em}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontFamily: SR, fontSize: 22, fontWeight: 700, color: C.em }}>EM</span>
          </div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <p style={{ fontFamily: SR, fontSize: 'clamp(22px,3vw,30px)', fontWeight: 600, color: C.text, margin: '0 0 6px', letterSpacing: '-.01em' }}>Emmanuel Martin</p>
            <p style={{ fontFamily: SM, fontSize: 11, color: C.em, letterSpacing: '.08em', margin: '0 0 14px' }}>DATA ANALYST · MELBOURNE, AUSTRALIA</p>
            <a href="mailto:emmanuelmartin772023@gmail.com" className="ab-contact" style={{ fontFamily: SS, fontSize: 14, color: C.textSec, display: 'inline-flex', alignItems: 'center', gap: 8, margin: '0 0 18px' }}>
              <svg width="14" height="11" viewBox="0 0 14 11" fill="none"><rect x=".5" y=".5" width="13" height="10" rx="1.5" stroke="currentColor" strokeOpacity=".45"/><path d="M1 1.5L7 6.5L13 1.5" stroke="currentColor" strokeOpacity=".45" strokeWidth="1"/></svg>
              emmanuelmartin772023@gmail.com
            </a>
            <p style={{ fontFamily: SS, fontSize: 15, lineHeight: 1.75, color: C.textSec, maxWidth: 540, margin: 0 }}>
              I wanted to understand where community cricket in Victoria is actually growing, and where it is not. So I built the tools to find out: combining public census data, facility records, socioeconomic indices and participation surveys into something genuinely useful.
            </p>
          </div>
        </div>
      </section>

      <div style={{ borderTop: `1px solid ${C.div0}` }} />

      {/* ── Modules ──────────────────────────────────────────────────────────── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '64px clamp(24px,5vw,56px)' }}>
        <div ref={modsRef}>
          <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.textMut, margin: '0 0 28px', animation: modsVis ? `abFadeUp .5s ${EAS} both` : 'none' }}>ANALYTICAL MODULES</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {MODULES.map((m, mi) => {
              const on  = hoveredMod === m.num
              const dim = hoveredMod !== null && hoveredMod !== m.num
              return (
                <div key={m.num} style={{ position: 'relative', zIndex: on ? 2 : 1, animation: modsVis ? `abFadeUp .6s ${EAS} ${mi * .1 + .08}s both` : 'none' }}>
                  <Link
                    to={m.to}
                    style={{ display: 'block', textDecoration: 'none', transform: on ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)', transition: `transform 180ms ${EAS}` }}
                    onMouseEnter={() => setHoveredMod(m.num)}
                    onMouseLeave={() => setHoveredMod(null)}
                  >
                    <div style={{ height: 190, overflow: 'hidden', borderRadius: 6, background: C.bg1, position: 'relative' }}>
                      <img src={`${BASE}images/${encodeURIComponent(m.img)}`} alt="" loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: m.pos, display: 'block', transform: on ? 'scale(1.08)' : 'scale(1)', filter: dim ? 'brightness(0.82)' : on ? 'brightness(1.1)' : 'brightness(1)', transition: `transform 280ms ${EAS}, filter 240ms ${EAS}` }} />
                      {m.flagship && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />}
                    </div>
                    <div style={{ paddingTop: 12, opacity: dim ? 0.5 : 1, transition: `opacity 240ms ${EAS}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.08em', color: 'rgba(196,203,199,.45)' }}>{m.category}</span>
                        <span style={{ fontSize: 13, color: m.flagship ? C.gold : on ? 'rgba(196,203,199,.9)' : 'rgba(196,203,199,.32)', transform: on ? 'translate(4px,-4px)' : 'translate(0,0)', transition: `transform 180ms ${EAS}, color 180ms ${EAS}`, display: 'inline-block' }}>↗</span>
                      </div>
                      <p style={{ fontFamily: SR, fontSize: 19, fontWeight: 400, color: m.flagship ? C.gold : on ? '#FFF' : C.text, lineHeight: 1.2, letterSpacing: '-.02em', margin: '0 0 8px', transition: `color 180ms ${EAS}` }}>{m.question}</p>
                      <p style={{ fontFamily: SS, fontSize: 12, color: C.textMut, lineHeight: 1.6, margin: 0 }}>{m.desc}</p>
                    </div>
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <div style={{ borderTop: `1px solid ${C.div0}` }} />

      {/* ── Commitments + Datasets ───────────────────────────────────────────── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '64px clamp(24px,5vw,56px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 56 }}>

        {/* Commitments */}
        <div ref={commitRef}>
          <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.textMut, margin: '0 0 28px', animation: commitVis ? `abFadeUp .5s ${EAS} both` : 'none' }}>HOW THE ANALYSIS WORKS</p>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {COMMITMENTS.map((c, ci) => (
              <li key={ci} className="ab-commit-row"
                style={{ display: 'flex', gap: 16, padding: '15px 0 15px 0', animation: commitVis ? `abSlideL .55s ${EAS} ${ci * .09 + .05}s both` : 'none' }}>
                <span className="ab-num" style={{ fontFamily: SM, fontSize: 11, color: C.textMut, flexShrink: 0, marginTop: 2, transition: 'color .18s' }}>{String(ci + 1).padStart(2,'0')}</span>
                <p className="ab-txt" style={{ fontFamily: SS, fontSize: 13, color: C.textSec, lineHeight: 1.7, margin: 0, transition: 'color .18s' }}>{c}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Datasets */}
        <div ref={dataRef}>
          <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.textMut, margin: '0 0 28px', animation: dataVis ? `abFadeUp .5s ${EAS} both` : 'none' }}>DATASETS USED</p>
          <div>
            {DATASETS.map((d, di) => (
              <div key={di} className="ab-data-row"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 0', animation: dataVis ? `abFadeUp .5s ${EAS} ${di * .07 + .05}s both` : 'none' }}>
                <p style={{ fontFamily: SS, fontSize: 13, color: C.textSec, margin: 0, lineHeight: 1.4 }}>{d.name}</p>
                <span className="ab-badge" style={{ fontFamily: SM, fontSize: 9, color: C.em, background: `${C.em}14`, border: `1px solid ${C.em}30`, borderRadius: 2, padding: '2px 7px', flexShrink: 0, transition: 'box-shadow .18s' }}>{d.licence}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ borderTop: `1px solid ${C.div0}` }} />

      {/* ── Tech stack ───────────────────────────────────────────────────────── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '56px clamp(24px,5vw,56px)' }}>
        <div ref={stackRef}>
          <p style={{ fontFamily: SM, fontSize: 10, letterSpacing: '.1em', color: C.textMut, margin: '0 0 28px', animation: stackVis ? `abFadeUp .5s ${EAS} both` : 'none' }}>TECHNICAL STACK</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {STACK.map((s, si) => (
              <div key={s.label} className="ab-stack-row"
                style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', animation: stackVis ? `abFadeUp .55s ${EAS} ${si * .12 + .08}s both` : 'none', opacity: 0.9 }}>
                <span style={{ fontFamily: SM, fontSize: 10, color: s.color, letterSpacing: '.06em', width: 100, flexShrink: 0 }}>{s.label.toUpperCase()}</span>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                  {s.chips.map((ch, chi) => (
                    <span key={ch} className="ab-chip"
                      style={{ fontFamily: SM, fontSize: 11, color: s.color, background: `${s.color}12`, border: `1px solid ${s.color}30`, borderRadius: 2, padding: '3px 10px', animation: stackVis ? `abFadeIn .4s ease ${chi * .05 + si * .12 + .2}s both` : 'none' }}>
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Page bottom ──────────────────────────────────────────────────────── */}
      <section style={{ background: C.bg1, borderTop: `1px solid ${C.div0}`, padding: '52px clamp(24px,5vw,56px) 60px' }}>
        <div ref={bottomRef} style={{ maxWidth: 1100, margin: '0 auto' }}>

          {/* Wordmark */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36, animation: bottomVis ? `abFadeIn .6s ease both` : 'none' }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: '#2A3D30', border: '1px solid rgba(72,109,92,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
                <ellipse cx="8" cy="8" rx="6" ry="4.2" stroke="rgba(255,255,255,.80)" strokeWidth="1.2"/>
                <rect x="5.5" y="5.2" width="5" height="5.6" rx="0.5" stroke="rgba(196,170,114,.90)" strokeWidth="1"/>
                <line x1="5.5" y1="6.6" x2="10.5" y2="6.6" stroke="rgba(196,170,114,.90)" strokeWidth="0.75"/>
                <line x1="5.5" y1="9.4" x2="10.5" y2="9.4" stroke="rgba(196,170,114,.90)" strokeWidth="0.75"/>
              </svg>
            </div>
            <span style={{ fontFamily: SS, fontSize: 17, fontWeight: 600, color: C.text, letterSpacing: '-.01em' }}>
              Cricket<span style={{ color: C.em }}>Atlas</span>
            </span>
          </div>

          {/* Module nav links */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 0, marginBottom: 40 }}>
            {MODULES.map((m, mi) => (
              <Link key={m.num} to={m.to} className="ab-nav-link"
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', textDecoration: 'none', borderBottom: `1px solid ${C.div0}`, color: C.textSec, fontFamily: SS, fontSize: 13, animation: bottomVis ? `abSlideL .5s ${EAS} ${mi * .08 + .1}s both` : 'none' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = C.em }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = C.textSec }}>
                <span style={{ fontFamily: SM, fontSize: 9, color: C.textMut }}>{m.num}</span>
                <span>{m.category}</span>
                <span style={{ marginLeft: 'auto', color: C.textMut, fontSize: 12 }}>→</span>
              </Link>
            ))}
          </div>

          {/* Disclaimer */}
          <p style={{ fontFamily: SS, fontSize: 12, color: C.textMut, lineHeight: 1.65, maxWidth: 600, margin: 0, animation: bottomVis ? `abFadeIn .8s ease .4s both` : 'none' }}>
            Photographs are AI-generated and illustrative only. CricketAtlas is not affiliated with Cricket Australia or any cricket governing body.
          </p>
        </div>
      </section>

    </div>
  )
}
