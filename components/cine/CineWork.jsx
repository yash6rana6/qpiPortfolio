'use client'

import { useRef } from 'react'
import useAutoScroll from './useAutoScroll.js'
import Link from 'next/link'
import { formatDate, formatPrice, pad } from '../../lib/utils.js'
import { optimizedImage } from '../../lib/media.js'
import { useSiteContent } from '../SiteContentProvider.jsx'

const ARTS = ['cine-art-glow', 'cine-art-stripes', 'cine-art-grid']
const PLACEHOLDERS = [
  { _id: 'p1', title: 'Opening night', category: 'Coming soon' },
  { _id: 'p2', title: 'Live sessions', category: 'Coming soon' },
  { _id: 'p3', title: 'Festival season', category: 'Coming soon' }
]

function Card({ ev, i }) {
  const real = !String(ev._id).startsWith('p')
  const art = ev.posterImage ? { backgroundImage: `url("${optimizedImage(ev.posterImage, 700)}")` } : null
  const inner = (
    <>
      <div className={`cine-card-art ${art ? '' : ARTS[i % ARTS.length]}`} style={art || undefined} />
      <div className="cine-card-meta">
        <div className="flex items-start justify-between">
          <span className="cine-mono">{pad(i + 1)}</span>
          <span className="cine-circle" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
          </span>
        </div>
        <div>
          <p className="cine-mono mb-2 opacity-70">{[ev.category, ev.city].filter(Boolean).join(' · ')}</p>
          <div className="flex items-end justify-between gap-3">
            <h3 className="cine-h" style={{ fontSize: 'clamp(26px, 6vw, 34px)', textShadow: '0 1px 12px rgba(0,0,0,.5)' }}>{ev.title}</h3>
            <span className="cine-mono shrink-0 text-right opacity-80">
              {ev.date ? formatDate(ev.date, { day: 'numeric', month: 'short' }) : ''}
              {ev.pricePerSeat > 0 && <><br />{formatPrice(ev.pricePerSeat)}</>}
            </span>
          </div>
        </div>
      </div>
    </>
  )
  return real ? (
    <Link href={`/events/${ev._id}`} className="cine-card" draggable={false}>{inner}</Link>
  ) : (
    <div className="cine-card">{inner}</div>
  )
}

export default function CineWork({
  events = [],
  loading,
  id = 'cine-work',
  titleA,
  titleB,
  label = '03',
  hint,
  emptyText, // when set, an empty list shows this text instead of placeholder cards
  compact = false
}) {
  const { homepage: hp } = useSiteContent()
  const ref = useRef(null)
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 })
  const list = events.length ? events : loading ? [] : emptyText ? [] : PLACEHOLDERS
  useAutoScroll(ref, hp.autoScroll && list.length > 1, list.length)

  const onDown = (e) => {
    if (e.pointerType === 'touch') return // touch already scrolls natively
    const el = ref.current
    drag.current = { down: true, moved: false, x: e.clientX, left: el.scrollLeft }
    el.dataset.dragging = 'true'
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d.down) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4) d.moved = true
    ref.current.scrollLeft = d.left - dx
  }
  const end = () => {
    drag.current.down = false
    if (ref.current) ref.current.dataset.dragging = 'false'
  }
  // swallow the click that ends a drag so cards don't navigate
  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  return (
    <section id={id} className={`cine-dark ${compact ? 'py-16 md:py-24' : 'py-24 md:py-36'}`}>
      <div className="cine-wrap mb-10 flex items-end justify-between gap-6">
        <div>
          <h2 className="cine-h" style={{ fontSize: 'clamp(44px, 9vw, 130px)' }}>{titleA ?? hp.workTitleA}<br />{titleB ?? hp.workTitleB}</h2>
          <p className="cine-mono mt-6 opacity-60">( {label} ) {hint ?? hp.workHint}</p>
        </div>
        <div className="hidden md:block"><Link href="/events" className="cine-btn">{hp.workButtonLabel}</Link></div>
      </div>

      {emptyText && !loading && !list.length && (
        <p className="cine-wrap cine-mono opacity-60">{emptyText}</p>
      )}

      <div
        ref={ref}
        className="cine-drag"
        data-dragging="false"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={end}
        onPointerLeave={end}
        onClickCapture={onClickCapture}
        hidden={!list.length}
      >
        {list.map((ev, i) => <Card key={ev._id} ev={ev} i={i} />)}
        <div className="shrink-0" style={{ width: 'clamp(8px, 3vw, 40px)' }} />
      </div>

      <div className="cine-wrap mt-8 md:hidden"><Link href="/events" className="cine-btn">{hp.workButtonLabel}</Link></div>
    </section>
  )
}
