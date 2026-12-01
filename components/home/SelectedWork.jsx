'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'
import { useEvents } from '../../lib/hooks.js'
import { cn, pad, formatDate, formatPrice, posterBackground } from '../../lib/utils.js'
import EmptyState from '../ui/EmptyState.jsx'
import { AlbumIcon, ArrowIcon } from '../ui/Icons.jsx'

const TINTS = ['#FF2A85', '#00E5FF', '#FFB627', '#8B5CF6', '#D6FF3F', '#FF5A1F']

function WorkCard({ event, i, total }) {
  const tint = TINTS[i % TINTS.length]
  const price = formatPrice(event.pricePerSeat)
  const bookable = event.pricePerSeat > 0 && event.availableSeats > 0

  return (
    <article
      data-work-card
      className="group relative w-[78vw] shrink-0 snap-start sm:w-[400px] lg:w-[440px]"
      style={{ '--tint': tint }}
    >
      <Link
        href={`/events/${event._id}`}
        draggable={false}
        className="relative block aspect-[4/5] overflow-hidden rounded-[22px] bg-reel ring-1 ring-white/10 transition-[transform,box-shadow] duration-700 ease-spring hover:-translate-y-2 hover:shadow-[0_30px_80px_-20px_var(--tint)]"
      >
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center grayscale transition-all duration-1000 ease-spring group-hover:scale-110 group-hover:grayscale-0"
          style={posterBackground(event.posterImage, 900)}
        />
        {/* colour tint that lifts on hover */}
        <div className="absolute inset-0 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0" style={{ background: tint }} />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-transparent" />

        {/* top row */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
          <span className="font-mono text-xs tracking-[0.2em] text-white/80">
            {pad(i + 1)} <span className="text-white/40">/ {pad(total)}</span>
          </span>
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-night/30 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-transparent group-hover:bg-[var(--tint)]">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-white transition-colors group-hover:fill-night" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5z" />
            </svg>
          </span>
        </div>

        {/* bottom copy */}
        <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em]" style={{ color: tint }}>
            {[event.category, formatDate(event.date)].filter(Boolean).join(' · ') || 'Coming soon'}
          </span>
          <h3 className="mt-2 font-serif text-4xl leading-[0.95] text-white md:text-5xl">{event.title}</h3>
          <p className="mt-3 text-xs text-white/60">
            {[event.venue, price && `from ${price}`].filter(Boolean).join(' · ')}
          </p>
          <span className="mt-4 inline-flex translate-y-3 items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            View event <ArrowIcon className="h-4 w-4" />
          </span>
        </div>
      </Link>

      {bookable && (
        <Link
          href={`/bookshow?event=${event._id}`}
          className="absolute -bottom-4 right-6 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-night shadow-lg transition-transform duration-300 hover:-translate-y-1"
          style={{ background: tint }}
        >
          Book now
        </Link>
      )}
    </article>
  )
}

export default function SelectedWork() {
  const { events, loading } = useEvents()
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef({ down: false, x: 0, left: 0, moved: false })

  const total = events.length

  // counter + progress bar follow the track
  const onScroll = () => {
    const el = trackRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max > 0 ? el.scrollLeft / max : 0)
    const card = el.querySelector('[data-work-card]')
    if (card) setActive(Math.min(total - 1, Math.round(el.scrollLeft / (card.offsetWidth + 24))))
  }

  // mouse drag to scroll (touch already scrolls natively)
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse') return
    drag.current = { down: true, x: e.clientX, left: trackRef.current.scrollLeft, moved: false }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d.down) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 5 && !d.moved) {
      d.moved = true
      setDragging(true)
    }
    if (d.moved) trackRef.current.scrollLeft = d.left - dx
  }
  const endDrag = () => {
    drag.current.down = false
    setDragging(false)
  }
  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  const nudge = (dir) => {
    const el = trackRef.current
    const card = el?.querySelector('[data-work-card]')
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: 'smooth' })
  }

  useEffect(() => {
    if (!total || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-work-head] > *', {
        yPercent: 100,
        opacity: 0,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.1,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' }
      })
      gsap.from('[data-work-card]', {
        x: 120,
        opacity: 0,
        rotate: 4,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: trackRef.current, start: 'top 85%' }
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [total])

  return (
    <section id="gallery" ref={sectionRef} className="relative z-10 overflow-hidden bg-night pb-24 pt-10 text-white md:pb-32">
      <div className="px-6 md:px-16">
        <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/50">
          <span className="text-pop-mango">( 02 )</span> Events & gallery
          <span className="h-px w-16 bg-white/20" />
        </p>

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 data-work-head className="overflow-hidden font-serif text-6xl leading-[0.9] md:text-[9rem]">
            <span className="block">Selected</span>
            <span className="text-prism block italic">work</span>
          </h2>

          {total > 0 && (
            <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.25em] text-white/60">
              <span className="tabular-nums text-white">
                {pad(active + 1)} <span className="text-white/40">/ {pad(total)}</span>
              </span>
              <span className="hidden sm:inline">Drag the frame — Scroll →</span>
              <div className="flex gap-2">
                {[-1, 1].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => nudge(d)}
                    aria-label={d < 0 ? 'Previous' : 'Next'}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 transition-all hover:border-transparent hover:bg-pop-pink hover:text-night"
                  >
                    <ArrowIcon direction={d < 0 ? 'left' : 'right'} className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {loading && (
        <div className="mt-14 flex gap-6 overflow-hidden px-6 md:px-16">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[4/5] w-[78vw] shrink-0 animate-pulse rounded-[22px] bg-white/10 sm:w-[400px]" />
          ))}
        </div>
      )}

      {!loading && !total && (
        <div className="mt-14 px-6 md:px-16">
          <EmptyState tone="dark" title="No events yet" message="New shows will appear here as soon as they're published." />
        </div>
      )}

      {total > 0 && (
        <>
          <div
            ref={trackRef}
            onScroll={onScroll}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
            onClickCapture={onClickCapture}
            className={cn(
              'no-scrollbar mt-14 flex gap-6 overflow-x-auto scroll-px-6 px-6 pb-8 md:scroll-px-16 md:px-16',
              dragging ? 'cursor-grabbing select-none' : 'cursor-grab snap-x snap-mandatory'
            )}
          >
            {events.map((event, i) => (
              <WorkCard key={event._id} event={event} i={i} total={total} />
            ))}
            <div className="w-1 shrink-0" />
          </div>

          <div className="mx-6 mt-6 h-[3px] overflow-hidden rounded-full bg-white/10 md:mx-16">
            <div className="h-full bg-prism transition-[width] duration-200" style={{ width: `${Math.max(8, progress * 100)}%` }} />
          </div>
        </>
      )}

      <div className="mt-14 flex justify-center px-6">
        <Link
          href="/album"
          className="group inline-flex items-center gap-3 rounded-full border border-white/25 px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-white transition-all duration-500 hover:-translate-y-1 hover:border-transparent hover:bg-prism hover:text-night"
        >
          <AlbumIcon />
          Watch album
          <ArrowIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  )
}
