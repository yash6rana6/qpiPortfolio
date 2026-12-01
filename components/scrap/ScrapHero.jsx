'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Polaroid, { PLACEHOLDERS } from './Polaroid.jsx'
import { tornPolygon } from './torn.js'
import { formatNumber } from '../../lib/utils.js'
import { useSiteContent } from '../SiteContentProvider.jsx'

function Butterfly() {
  const wing = (
    <g className="flap">
      <path d="M50 40 C30 5 2 8 6 32 C8 48 30 52 50 42Z" fill="#e8892b" stroke="#3b1d0a" strokeWidth="2" />
      <path d="M50 44 C32 50 14 62 24 74 C36 80 46 60 50 46Z" fill="#c96a17" stroke="#3b1d0a" strokeWidth="2" />
      <circle cx="24" cy="26" r="4" fill="#fbe9c4" opacity=".8" />
    </g>
  )
  return (
    <svg viewBox="0 0 100 80" className="scrap-butterfly" aria-hidden="true">
      {wing}
      <g transform="translate(100,0) scale(-1,1)">{wing}</g>
      <rect x="48" y="28" width="4" height="34" rx="2" fill="#3b1d0a" />
      <path d="M49 28 C44 16 40 12 36 10 M51 28 C56 16 60 12 64 10" stroke="#3b1d0a" strokeWidth="1.4" fill="none" />
    </svg>
  )
}

export default function ScrapHero({ events = [], loading }) {
  const { recentpage: rp } = useSiteContent()
  const root = useRef(null)
  const cities = new Set(events.map((e) => e.city).filter(Boolean)).size
  const seats = events.reduce((n, e) => n + (Number(e.totalSeats) || 0), 0)
  const stats = [
    [String(events.length).padStart(2, '0'), rp.statLabel1],
    [`${String(cities).padStart(2, '0')}${cities ? '+' : ''}`, rp.statLabel2],
    [seats ? formatNumber(seats) : '00', rp.statLabel3]
  ]
  const shots = [...events.slice(0, 3), ...PLACEHOLDERS].slice(0, 3)

  // little parallax: layers drift against the pointer
  const onMove = (e) => {
    const el = root.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
    el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
  }

  return (
    <section className="scrap-hero-wrap">
      <div ref={root} className="scrap-hero" onPointerMove={onMove}>
        <div className="scrap-hero-inner">
          <div>
            <p className="scrap-script scrap-in" style={{ '--d': '.1s', fontSize: 'clamp(30px, 4vw, 48px)', transform: 'rotate(-4deg)' }}>{rp.heroScript}</p>
            <h1 className="scrap-h scrap-in" style={{ '--d': '.2s', fontSize: 'clamp(38px, 5.6vw, 88px)', color: '#f6ecd3' }}>
              {rp.heroLineA}<br />{rp.heroLineB}{' '}
              <span className="scrap-circled">
                {rp.heroCircled}
                <svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
                  <path pathLength="1" d="M20 62 C20 20 120 8 190 12 C270 16 292 50 280 80 C266 112 160 116 90 108 C30 100 6 70 40 40" />
                </svg>
              </span>
            </h1>
            <p className="scrap-in mt-6 max-w-[40ch] text-[13px] uppercase leading-relaxed tracking-[0.12em] text-[#f6ecd3]/75 md:text-[14px]" style={{ '--d': '.4s' }}>
              {rp.heroText}
            </p>
            <Link href={rp.heroButtonHref || '/events'} className="scrap-btn scrap-in mt-8" style={{ '--d': '.55s' }}>
              {rp.heroButtonLabel} <i>↗</i>
            </Link>
          </div>

          <div className="scrap-collage" aria-label="Recent event photos">
            <div className="scrap-layer l1" style={{ '--k': 14 }}><Polaroid ev={shots[0]} rotate={-8} w={200} /></div>
            <div className="scrap-layer l2" style={{ '--k': 26 }}><Polaroid ev={shots[1]} rotate={5} w={236} /></div>
            <div className="scrap-layer l3" style={{ '--k': 10 }}><Polaroid ev={shots[2]} rotate={-3} w={180} /></div>
            <div className="scrap-layer l4" style={{ '--k': 34 }}><Butterfly /></div>
            <div className="scrap-layer l5" style={{ '--k': 18 }}>
              <div className="scrap-ticket"><b>{rp.ticketLabel}</b><span>No. {String(events.length || 1).padStart(4, '0')}</span></div>
            </div>
          </div>
        </div>

        <div className="scrap-stats">
          {stats.map(([n, l]) => (
            <div key={l}>
              <b className="scrap-h">{loading ? '··' : n}</b>
              <span>{l}</span>
            </div>
          ))}
        </div>

        <div className="scrap-torn-strip" style={{ clipPath: tornPolygon(1.7, 64, 30, 'top') }} />
      </div>
    </section>
  )
}
