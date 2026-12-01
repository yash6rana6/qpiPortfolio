'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Polaroid, { PLACEHOLDERS } from './Polaroid.jsx'
import { useSiteContent } from '../SiteContentProvider.jsx'

const TILTS = [-3, 2.5, -1.5, 3.5, -2.5, 1.5]

export default function ScrapLine({ events = [], loading }) {
  const { recentpage: rp } = useSiteContent()
  const ref = useRef(null)
  const d = useRef({ down: false, moved: false, x: 0, left: 0 })
  const list = events.length ? events : loading ? [] : PLACEHOLDERS

  const down = (e) => {
    if (e.pointerType === 'touch') return
    d.current = { down: true, moved: false, x: e.clientX, left: ref.current.scrollLeft }
    ref.current.dataset.dragging = 'true'
  }
  const move = (e) => {
    if (!d.current.down) return
    const dx = e.clientX - d.current.x
    if (Math.abs(dx) > 4) d.current.moved = true
    ref.current.scrollLeft = d.current.left - dx
  }
  const end = () => {
    d.current.down = false
    if (ref.current) ref.current.dataset.dragging = 'false'
  }
  const swallow = (e) => {
    if (d.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      d.current.moved = false
    }
  }

  return (
    <section id="gallery" className="scrap-cream scrap-grid pb-24 pt-10 md:pb-32">
      <div className="scrap-wrap mb-6 grid gap-6 md:grid-cols-[1.6fr_1fr] md:items-end">
        <div>
          <p className="scrap-script" style={{ fontSize: 'clamp(26px, 3vw, 38px)', transform: 'rotate(-3deg)' }}>{rp.galleryScript}</p>
          <h2 className="scrap-h" style={{ fontSize: 'clamp(36px, 6vw, 88px)' }}>{rp.galleryTitleA}<br />{rp.galleryTitleB}</h2>
        </div>
        <p className="max-w-[44ch] text-[14px] leading-relaxed opacity-80">
          {rp.galleryText}
        </p>
      </div>

      <div
        ref={ref}
        className="scrap-line"
        data-dragging="false"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={end}
        onPointerLeave={end}
        onClickCapture={swallow}
      >
        <div className="scrap-line-track">
          {list.map((ev, i) => (
            <Polaroid key={ev._id} ev={ev} hang rotate={TILTS[i % TILTS.length]} w={230} delay={(i % 4) * -1.1} />
          ))}
        </div>
      </div>
      <p className="scrap-wrap mt-2 text-[11px] uppercase tracking-[0.2em] opacity-60">{rp.galleryHint}</p>
    </section>
  )
}
