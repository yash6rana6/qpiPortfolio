'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'
import { useSiteContent } from '../SiteContentProvider.jsx'

const VIDEO_SOURCES = [
  'https://videos.pexels.com/video-files/12525562/12525562-uhd_2560_1440_60fps.mp4',
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
]
const POSTER = 'https://images.pexels.com/videos/12525562/pexels-photo-12525562.jpeg?auto=compress&cs=tinysrgb&w=1600'

const pad2 = (n) => String(n).padStart(2, '0')

/** Viewfinder corner bracket */
function Corner({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={`absolute h-7 w-7 text-white/60 md:h-10 md:w-10 ${className}`} aria-hidden="true">
      <path d="M2 16V2h14" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

export default function CineHero({ ready = true }) {
  const { nav } = useSiteContent()
  const sectionRef = useRef(null)
  const titleRef = useRef(null)
  const mediaRef = useRef(null)
  const timecodeRef = useRef(null)
  const [src, setSrc] = useState(0)
  const [noVideo, setNoVideo] = useState(false)

  // Data Saver / 2G: keep the poster, skip the big video.
  useEffect(() => {
    const c = navigator.connection
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) setNoVideo(true)
  }, [])

  // Running camera timecode (HH:MM:SS:FF at 24 fps), written straight to the DOM.
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const draw = (now) => {
      const f = Math.floor(((now - start) / 1000) * 24)
      const ff = f % 24
      const s = Math.floor(f / 24)
      if (timecodeRef.current) {
        timecodeRef.current.textContent = `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}:${pad2(ff)}`
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Intro (after the preloader) + scroll parallax
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-line] > span', { yPercent: 115, rotate: 3, duration: 1.3, ease: 'power4.out', stagger: 0.12 })
      gsap.from('[data-hero-fade]', { opacity: 0, y: 24, duration: 1, ease: 'power3.out', delay: 0.5, stagger: 0.1 })

      const st = { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to(titleRef.current, { yPercent: -25, ease: 'none', scrollTrigger: st })
      gsap.to(mediaRef.current, { scale: 1.18, ease: 'none', scrollTrigger: st })
    }, sectionRef)
    return () => ctx.revert()
  }, [ready])

  return (
    <section ref={sectionRef} className="grain relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-night text-white">
      {/* Media */}
      <div ref={mediaRef} className="absolute inset-0 will-change-transform">
        {!noVideo ? (
          <video
            key={VIDEO_SOURCES[src]}
            className="h-full w-full object-cover opacity-40 mix-blend-luminosity"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={POSTER}
            src={VIDEO_SOURCES[src]}
            onError={() => (src < VIDEO_SOURCES.length - 1 ? setSrc(src + 1) : setNoVideo(true))}
          />
        ) : (
          <div className="h-full w-full bg-cover bg-center opacity-40" style={{ backgroundImage: `url(${POSTER})` }} />
        )}
      </div>

      {/* Colour wash */}
      <div className="aurora animate-drift-a -left-24 top-1/4 h-[45vmax] w-[45vmax] bg-pop-pink" />
      <div className="aurora animate-drift-b -right-32 top-0 h-[40vmax] w-[40vmax] bg-pop-violet" />
      <div className="aurora animate-drift-c bottom-[-20%] left-1/3 h-[38vmax] w-[38vmax] bg-pop-cyan opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-night/40 via-transparent to-night" />

      {/* Viewfinder */}
      <div className="pointer-events-none absolute inset-4 z-10 md:inset-8">
        <Corner className="left-0 top-16 md:top-20" />
        <Corner className="right-0 top-16 rotate-90 md:top-20" />
        <Corner className="bottom-0 left-0 -rotate-90" />
        <Corner className="bottom-0 right-0 rotate-180" />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between px-6 pb-10 pt-28 md:px-16 md:pt-32">
        {/* Top meta */}
        <div data-hero-fade className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-white/70 md:text-xs">
          <span className="flex items-center gap-2">
            <span className="rec-blink h-2 w-2 rounded-full bg-pop-pink shadow-[0_0_10px_#FF2A85]" />
            Rec <span ref={timecodeRef} className="tabular-nums text-white">00:00:00:00</span>
          </span>
          <span className="hidden sm:inline">4K · 24 FPS · Lucknow</span>
          <span>Scene 01 / Take 01</span>
        </div>

        {/* Title */}
        <div ref={titleRef} className="will-change-transform">
          <h1 className="font-serif text-[22vw] leading-[0.82] tracking-tight md:text-[15vw]">
            <span data-hero-line className="block overflow-hidden pb-[0.04em]">
              <span className="block">QPIE</span>
            </span>
            <span data-hero-line className="block overflow-hidden pb-[0.08em] pl-[8vw]">
              <span className="text-prism block italic">Digital</span>
            </span>
          </h1>

          <div className="mt-6 flex flex-col gap-6 md:mt-8 md:flex-row md:items-end md:justify-between">
            <p data-hero-fade className="max-w-md text-base leading-relaxed text-white/75 md:text-lg">
              Live shows, concerts, festivals and esports nights. Discovered, seated and booked in seconds.
            </p>
            <div data-hero-fade className="flex flex-wrap gap-3">
              <Link
                href={nav.ctaHref || '/events'}
                className="group inline-flex items-center gap-2 rounded-full bg-prism px-6 py-3.5 text-sm font-bold uppercase tracking-[0.15em] text-night shadow-glow-vice transition-transform duration-300 ease-spring hover:-translate-y-1"
              >
                {nav.ctaLabel || 'Book a show'}
                <span className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center rounded-full border border-white/30 px-6 py-3.5 text-sm font-bold uppercase tracking-[0.15em] text-white transition-colors hover:border-pop-cyan hover:text-pop-cyan"
              >
                About us
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom meta */}
        <div data-hero-fade className="flex items-end justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-white/60 md:text-xs">
          <span className="flex items-center gap-3">
            <span className="scroll-line block h-10 w-px bg-white/20" />
            Scroll
          </span>
          <span>(Live events · Ticketing)</span>
        </div>
      </div>
    </section>
  )
}
