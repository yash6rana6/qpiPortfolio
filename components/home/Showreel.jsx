'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'
import { useEvents } from '../../lib/hooks.js'
import { pad, formatDate, posterBackground } from '../../lib/utils.js'
import { useSiteContent } from '../SiteContentProvider.jsx'
import { ArrowIcon } from '../ui/Icons.jsx'

const FALLBACK_REEL = 'https://videos.pexels.com/video-files/12525562/12525562-uhd_2560_1440_60fps.mp4'
const ROW_COLORS = ['#FF2A85', '#00E5FF', '#FFB627', '#D6FF3F', '#8B5CF6', '#FF5A1F']

function ReelModal({ src, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div role="dialog" aria-modal="true" aria-label="Showreel" className="fixed inset-0 z-[90] flex items-center justify-center bg-night/95 p-4 backdrop-blur-md md:p-12" onClick={onClose}>
      <button
        type="button"
        onClick={onClose}
        className="absolute right-5 top-5 rounded-full border border-white/30 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white hover:border-pop-pink hover:text-pop-pink"
      >
        Close ✕
      </button>
      <div className="relative w-full max-w-6xl overflow-hidden rounded-2xl p-[2px] bg-prism" onClick={(e) => e.stopPropagation()}>
        <video src={src} className="aspect-video w-full rounded-[14px] bg-black" controls autoPlay playsInline />
      </div>
    </div>
  )
}

/** "Play the reel" — a spinning round button, then the recent events as big hover rows. */
export default function Showreel({ limit = 4 }) {
  const { events } = useEvents({ recent: true, limit })
  const { home } = useSiteContent()
  const [playing, setPlaying] = useState(false)
  const closeReel = useCallback(() => setPlaying(false), [])
  const [hover, setHover] = useState(null)
  const sectionRef = useRef(null)
  const previewRef = useRef(null)

  const reelSrc = events.find((e) => e.videoUrl)?.videoUrl || FALLBACK_REEL
  const accent = home.recentBg || '#4169E1'

  // poster preview that follows the cursor over the list (desktop)
  useEffect(() => {
    const el = previewRef.current
    if (!el) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
    const onMove = (e) => {
      xTo(e.clientX)
      yTo(e.clientY)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-reel-btn]', {
        scale: 0.4,
        rotate: -90,
        opacity: 0,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: '[data-reel-btn]', start: 'top 85%' }
      })
      gsap.from('[data-reel-row]', {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '[data-reel-list]', start: 'top 80%' }
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [events.length])

  return (
    <section id="recent-events" ref={sectionRef} className="grain relative z-10 overflow-hidden bg-night px-6 py-24 text-white md:px-16 md:py-36">
      <div className="aurora left-[-10%] top-1/4 h-[30rem] w-[30rem] opacity-40" style={{ background: accent }} />
      <div className="aurora bottom-0 right-[-5%] h-80 w-80 bg-pop-pink opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Reel */}
        <div className="flex flex-col items-start gap-12 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/50">
              <span className="text-pop-lime">( 03 )</span> Showreel
              <span className="h-px w-16 bg-white/20" />
            </p>
            <h2 className="font-serif text-7xl leading-[0.88] md:text-[10rem]">
              Play
              <br />
              <span className="text-prism italic">the reel</span>
            </h2>
          </div>

          <button
            type="button"
            data-reel-btn
            onClick={() => setPlaying(true)}
            aria-label="Play the showreel"
            className="group relative flex aspect-square w-56 shrink-0 items-center justify-center self-center md:w-72"
          >
            <span className="spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#FF2A85,#FFB627,#D6FF3F,#00E5FF,#8B5CF6,#FF2A85)] p-[2px]">
              <span className="block h-full w-full rounded-full bg-night" />
            </span>
            <svg viewBox="0 0 200 200" className="spin-slower absolute inset-3 text-white/80" aria-hidden="true">
              <defs>
                <path id="reel-circle" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
              </defs>
              <text fontSize="12.5" letterSpacing="5" fill="currentColor" fontFamily="ui-monospace, monospace">
                <textPath href="#reel-circle">PLAY THE REEL ✦ QPIE LIVE ✦ PLAY THE REEL ✦ QPIE LIVE ✦</textPath>
              </text>
            </svg>
            <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-prism transition-transform duration-500 ease-spring group-hover:scale-125 md:h-28 md:w-28">
              <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8 fill-night" aria-hidden="true">
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
            </span>
          </button>
        </div>

        {/* Recent events list */}
        {events.length > 0 && (
          <div data-reel-list className="mt-24 md:mt-32">
            <div className="mb-6 flex items-end justify-between border-b border-white/15 pb-4">
              <h3 className="font-serif text-4xl md:text-6xl">
                {home.recentTitleA} <span className="italic text-white/60">{home.recentTitleB}</span>
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/50">{pad(events.length)} shows</span>
            </div>

            <ul onMouseLeave={() => setHover(null)}>
              {events.map((event, i) => {
                const color = ROW_COLORS[i % ROW_COLORS.length]
                return (
                  <li key={event._id} data-reel-row onMouseEnter={() => setHover(i)}>
                    <Link
                      href={`/events/${event._id}`}
                      className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 overflow-hidden border-b border-white/10 py-6 md:grid-cols-[5rem_1fr_14rem_10rem_auto] md:gap-8 md:py-9"
                    >
                      <span
                        className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-spring group-hover:scale-y-100"
                        style={{ background: color }}
                      />
                      <span className="relative font-mono text-xs text-white/50 transition-colors group-hover:text-night">{pad(i + 1)}</span>
                      <span className="relative font-serif text-3xl leading-none transition-all duration-500 group-hover:translate-x-3 group-hover:italic group-hover:text-night md:text-6xl">
                        {event.title}
                      </span>
                      <span className="relative hidden truncate text-sm text-white/60 transition-colors group-hover:text-night md:block">{event.venue}</span>
                      <span className="relative hidden font-mono text-xs uppercase tracking-[0.2em] text-white/60 transition-colors group-hover:text-night md:block">
                        {formatDate(event.date)}
                      </span>
                      <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/30 transition-all group-hover:-rotate-45 group-hover:border-night group-hover:text-night">
                        <ArrowIcon className="h-4 w-4" />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="mt-12 text-center">
              <Link
                href="/recent"
                className="inline-flex items-center gap-3 rounded-full border border-white/25 px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.3em] transition-all duration-500 hover:border-transparent hover:bg-prism hover:text-night"
              >
                View all recent events <ArrowIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Cursor-following poster */}
      <div ref={previewRef} className="pointer-events-none fixed left-0 top-0 z-30 hidden md:block" aria-hidden="true">
        <div
          className="overflow-hidden rounded-xl transition-[opacity,transform] duration-300"
          style={{ opacity: hover === null ? 0 : 1, transform: `translate(-50%, -50%) scale(${hover === null ? 0.6 : 1}) rotate(${hover === null ? 0 : -4}deg)` }}
        >
          <div className="h-56 w-44 bg-cover bg-center" style={hover === null ? undefined : posterBackground(events[hover]?.posterImage, 400)} />
        </div>
      </div>

      {playing && <ReelModal src={reelSrc} onClose={closeReel} />}
    </section>
  )
}
