'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Reveal from '../ui/Reveal.jsx'
import { tornPolygon } from './torn.js'
import { formatDate } from '../../lib/utils.js'
import { useSiteContent } from '../SiteContentProvider.jsx'

const COLORS = ['#b9f0a7', '#f9b9d2', '#fbe58a', '#a9d6f5']
const TILTS = [-2, 1.5, -1, 2.2, -1.6, 1]

function embedFor(url = '') {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/)
  return m ? `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0` : null
}

export default function ScrapNotes({ events = [], loading }) {
  const { recentpage: rp } = useSiteContent()
  const [reel, setReel] = useState(null)

  useEffect(() => {
    if (!reel) return
    const onKey = (e) => e.key === 'Escape' && setReel(null)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [reel])

  const empty = !loading && events.length === 0

  return (
    <section className="scrap-dark scrap-wrap py-24 md:py-32">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="scrap-script" style={{ fontSize: 'clamp(26px, 3vw, 38px)', transform: 'rotate(-3deg)' }}>{rp.notesScript}</p>
          <h2 className="scrap-h" style={{ fontSize: 'clamp(36px, 6vw, 88px)', color: '#f6ecd3' }}>{rp.notesTitleA}<br />{rp.notesTitleB}</h2>
        </div>
        <Link href={rp.notesButtonHref || '/events'} className="scrap-btn light">{rp.notesButtonLabel} <i>↗</i></Link>
      </div>

      {empty && (
        <div className="scrap-note-wrap" style={{ '--r': '-2deg', maxWidth: 420 }}>
          <i className="scrap-tape" />
          <div className="scrap-note" style={{ '--c': COLORS[2], clipPath: tornPolygon(2.3, 40, 14, 'bottom') }}>
            <h3 className="scrap-h">{rp.emptyTitle}</h3>
            <p>{rp.emptyText}</p>
          </div>
        </div>
      )}

      <Reveal stagger={0.1} from="up" className="scrap-notes">
        {events.map((ev, i) => (
          <div key={ev._id} className="scrap-note-wrap" style={{ '--r': `${TILTS[i % TILTS.length]}deg` }}>
            <i className="scrap-tape" style={{ '--tr': `${i % 2 ? 4 : -4}deg` }} />
            <div className="scrap-note" style={{ '--c': COLORS[i % COLORS.length], clipPath: tornPolygon(2 + i * 0.7, 40, 14, 'bottom') }}>
              <span className="scrap-script scrap-note-num">{String(i + 1).padStart(2, '0')}</span>
              <p className="scrap-note-meta">{[ev.date ? formatDate(ev.date) : '', ev.venue || ev.city].filter(Boolean).join(' — ')}</p>
              <h3 className="scrap-h" style={{ fontSize: 'clamp(26px, 3vw, 36px)' }}>{ev.title}</h3>
              {ev.description && <p className="scrap-note-text">{ev.description}</p>}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/events/${ev._id}`} className="scrap-btn sm">{rp.viewEventLabel} <i>↗</i></Link>
                {ev.videoUrl && (
                  <button type="button" className="scrap-btn sm ghost" onClick={() => setReel(ev)}>{rp.watchReelLabel}</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </Reveal>

      {reel && (
        <div className="cine-modal" role="dialog" aria-modal="true" onClick={() => setReel(null)}>
          <button type="button" className="cine-mono absolute right-6 top-6" style={{ background: 'none', border: 0, color: '#fff', cursor: 'pointer' }} onClick={() => setReel(null)}>Close ✕</button>
          {embedFor(reel.videoUrl) ? (
            <iframe src={embedFor(reel.videoUrl)} title={reel.title} allow="autoplay; encrypted-media; fullscreen" allowFullScreen onClick={(e) => e.stopPropagation()} />
          ) : (
            <video src={reel.videoUrl} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} />
          )}
        </div>
      )}
    </section>
  )
}
