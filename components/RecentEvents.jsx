'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from '../lib/motion.js'
import { useEvents } from '../lib/hooks.js'
import { formatDate, posterBackground } from '../lib/utils.js'
import { optimizedImage } from '../lib/media.js'
import LazyVideo from './ui/LazyVideo.jsx'
import { useSiteContent } from './SiteContentProvider.jsx'

function DetailCard({ event, slide }) {
  return (
    <div data-slide={slide} className="will-change-transform" style={{ perspective: '1200px' }}>
      {/* Picture frame (gold, bevelled) */}
      <div
        className="rounded-md p-3 transition-transform duration-500 ease-out hover:[transform:rotateX(4deg)_rotateY(-6deg)_translateZ(20px)] md:p-5"
        style={{
          transformStyle: 'preserve-3d',
          background:
            'linear-gradient(135deg, #F6E27A 0%, #B8860B 22%, #FFF3B0 45%, #8A6508 68%, #E6C35C 100%)',
          boxShadow:
            '0 30px 60px -15px rgba(5, 15, 60, 0.6), 0 12px 24px -8px rgba(5, 15, 60, 0.4), inset 0 2px 3px rgba(255,255,255,0.7), inset 0 -3px 5px rgba(70, 40, 0, 0.6)'
        }}
      >
        {/* Inner lip of the frame */}
        <div
          className="rounded-sm p-[3px]"
          style={{
            background: 'linear-gradient(315deg, #FFF3B0 0%, #9A6F0A 50%, #5E4005 100%)',
            boxShadow: 'inset 0 0 6px rgba(0,0,0,0.5)'
          }}
        >
          {/* Transparent glass "picture" area */}
          <div
            className="rounded-sm border border-white/30 bg-white/10 p-6 backdrop-blur-xl md:p-10"
            style={{ boxShadow: 'inset 0 0 40px rgba(255,255,255,0.12), inset 0 2px 8px rgba(0,0,0,0.35)' }}
          >
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">
              {formatDate(event.date)}
            </span>
            <h3 className="mt-3 font-display text-4xl font-black leading-[0.95] text-white drop-shadow-sm md:text-6xl">
              {event.title}
            </h3>
            <p className="mt-3 text-sm font-semibold text-white/80 md:text-base">{event.venue}</p>
            <p className="mt-6 text-base leading-relaxed text-white/90 md:text-lg">
              {event.description}
            </p>
            <Link href={`/events/${event._id}`} className="group mt-8 inline-flex items-center gap-2">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-black text-lg text-white transition-transform duration-300 group-hover:scale-110">
                ↗
              </span>
              <span className="rounded-xl bg-black px-6 py-3.5 text-sm font-extrabold uppercase tracking-wide text-white transition-all duration-300 group-hover:bg-zinc-900">
                View event
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

const ZOOM_MIN = 1
const ZOOM_MAX = 3
const ZOOM_HOVER = 1.8 // lens "extends" to this when you point at it


function OvalVideo({ event, slide }) {
  const lensRef = useRef(null)
  const glassRef = useRef(null)
  const sceneRef = useRef(null)
  const ringRef = useRef(null)
  const redRef = useRef(null)
  const readoutRef = useRef(null)
  const afRef = useRef(null)

  useEffect(() => {
    const lens = lensRef.current
    if (!lens) return

    const st = { target: 1, cur: 1, nx: 0, ny: 0, raf: 0 }

    const render = () => {
      const diff = st.target - st.cur
      st.cur += diff * 0.1 // motorised zoom easing
      if (Math.abs(diff) < 0.002) st.cur = st.target
      const z = st.cur
      const t = z - ZOOM_MIN

      // Scene: zoom from centre, with a gentle pan toward the cursor while zoomed
      if (sceneRef.current) {
        const blur = Math.min(3, Math.abs(st.target - st.cur) * 7) // autofocus hunting
        sceneRef.current.style.transform = `translate(${-st.nx * t * 9}%, ${-st.ny * t * 9}%) scale(${z})`
        sceneRef.current.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none'
      }
      // Barrel extends toward you as you zoom in
      if (glassRef.current) glassRef.current.style.transform = `scale(${1 + t * 0.06})`
      if (redRef.current) redRef.current.style.transform = `scale(${1 + t * 0.03})`
      // Zoom ring rotates
      if (ringRef.current) ringRef.current.style.transform = `rotate(${t * 140}deg)`
      // Focal length
      if (readoutRef.current) {
        const mm = Math.round(24 + (t / (ZOOM_MAX - ZOOM_MIN)) * 46)
        readoutRef.current.textContent = `${mm}mm`
      }
      // AF box: white while hunting, green when locked
      if (afRef.current) {
        afRef.current.style.color = st.cur === st.target ? '#4ade80' : '#ffffff'
      }

      st.raf = st.cur === st.target ? 0 : requestAnimationFrame(render)
    }
    const kick = () => {
      if (!st.raf) st.raf = requestAnimationFrame(render)
    }

    const onEnter = () => {
      st.target = ZOOM_HOVER
      kick()
    }
    const onLeave = () => {
      st.target = ZOOM_MIN
      st.nx = 0
      st.ny = 0
      if (afRef.current) afRef.current.style.opacity = '0'
      kick()
    }
    const onMove = (e) => {
      const g = glassRef.current?.getBoundingClientRect()
      if (!g) return
      const cx = g.left + g.width / 2
      const cy = g.top + g.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const r = g.width / 2
      st.nx = Math.max(-1, Math.min(1, dx / r))
      st.ny = Math.max(-1, Math.min(1, dy / r))
      // AF box follows the cursor while it is over the glass
      if (afRef.current) {
        const inside = Math.hypot(dx, dy) < r * 0.92
        afRef.current.style.opacity = inside ? '1' : '0'
        afRef.current.style.left = `${e.clientX - g.left}px`
        afRef.current.style.top = `${e.clientY - g.top}px`
      }
      kick()
    }
    // Wheel: scroll up = zoom in, scroll down = zoom out. At the limits the page scrolls normally.
    const onWheel = (e) => {
      const zoomingIn = e.deltaY < 0
      if ((zoomingIn && st.target >= ZOOM_MAX) || (!zoomingIn && st.target <= ZOOM_MIN)) return
      e.preventDefault()
      st.target = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, st.target - e.deltaY * 0.004))
      kick()
    }
    const onDbl = () => {
      st.target = ZOOM_MIN
      kick()
    }

    lens.addEventListener('mouseenter', onEnter)
    lens.addEventListener('mouseleave', onLeave)
    lens.addEventListener('mousemove', onMove)
    lens.addEventListener('wheel', onWheel, { passive: false })
    lens.addEventListener('dblclick', onDbl)
    return () => {
      cancelAnimationFrame(st.raf)
      lens.removeEventListener('mouseenter', onEnter)
      lens.removeEventListener('mouseleave', onLeave)
      lens.removeEventListener('mousemove', onMove)
      lens.removeEventListener('wheel', onWheel)
      lens.removeEventListener('dblclick', onDbl)
    }
  }, [])

  return (
    <div
      ref={lensRef}
      data-slide={slide}
      className="group relative will-change-transform rounded-full"
      style={{
        aspectRatio: '1 / 1',
        background: 'radial-gradient(circle at 30% 22%, #34343a 0%, #141417 45%, #060607 100%)',
        boxShadow:
          '0 40px 80px -10px rgba(5, 15, 60, 0.65), inset 0 0 0 1px rgba(255,255,255,0.14), inset 0 3px 6px rgba(255,255,255,0.12), inset 0 -6px 12px rgba(0,0,0,0.8)'
      }}
    >
      {/* Engraved text on the outer barrel (this is the zoom ring: it rotates) */}
      <svg
        ref={ringRef}
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <path id="lens-ring-text" d="M 50 50 m -45.2 0 a 45.2 45.2 0 1 1 90.4 0 a 45.2 45.2 0 1 1 -90.4 0" />
        </defs>
        <text fontSize="2.6" fontWeight="600" letterSpacing="0.9" fill="rgba(255,255,255,0.5)" fontFamily="ui-monospace, monospace">
          <textPath href="#lens-ring-text" startOffset="0">
            QPIE  LIVE 24-70mm  1:2.8  ◆  ∅82  ◆  QPIE  LIVE 24-70mm  1:2.8  ◆  ∅82  ◆
          </textPath>
        </text>
      </svg>

      {/* Red accent ring */}
      <div
        ref={redRef}
        className="absolute rounded-full"
        style={{
          inset: '11%',
          boxShadow: '0 0 0 3px #dc2626, 0 0 14px 2px rgba(220,38,38,0.55), inset 0 0 0 1px rgba(0,0,0,0.6)'
        }}
      />

      {/* Fine engraved rings */}
      <div
        className="absolute rounded-full"
        style={{
          inset: '14%',
          background: 'repeating-radial-gradient(circle, #09090b 0px 2px, #18181c 2px 4px)',
          boxShadow: 'inset 0 0 16px rgba(0,0,0,0.95), 0 0 0 1px rgba(255,255,255,0.06)'
        }}
      />

      {/* Glass element (extends slightly when zooming) */}
      <div
        ref={glassRef}
        className="absolute cursor-none overflow-hidden rounded-full"
        style={{
          inset: '21%',
          boxShadow: '0 0 0 3px #000, 0 0 0 4px rgba(120,160,255,0.25), inset 0 0 40px rgba(0,0,0,0.7)'
        }}
      >
        <div ref={sceneRef} className="absolute inset-0 will-change-transform">
          {event.videoUrl ? (
            <LazyVideo
              className="h-full w-full object-cover"
              src={event.videoUrl}
              poster={event.posterImage ? optimizedImage(event.posterImage, 800) : undefined}
            />
          ) : (
            <div className="h-full w-full bg-cover bg-center" style={posterBackground(event.posterImage, 800)} />
          )}
        </div>

        {/* Vignette */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ background: 'radial-gradient(circle, transparent 50%, rgba(0,0,0,0.65) 100%)' }}
        />
        {/* Multi-coating iridescence (edges only) */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full mix-blend-screen"
          style={{
            background:
              'conic-gradient(from 200deg, rgba(56,189,248,0.45), rgba(168,85,247,0.4), rgba(34,197,94,0.3), rgba(56,189,248,0.45))',
            WebkitMaskImage: 'radial-gradient(circle, transparent 55%, #000 100%)',
            maskImage: 'radial-gradient(circle, transparent 55%, #000 100%)'
          }}
        />
        {/* Specular highlight */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(ellipse 40% 28% at 28% 20%, rgba(255,255,255,0.5), transparent 70%)'
          }}
        />
        {/* Anamorphic flare streak */}
        <div
          className="pointer-events-none absolute left-[-10%] right-[-10%] top-[58%] h-[2px] -rotate-[14deg] blur-[1px]"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(120,180,255,0.85), transparent)' }}
        />
        {/* Internal reflection dots */}
        <div
          className="pointer-events-none absolute bottom-[22%] right-[24%] h-[7%] w-[7%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.6), transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute bottom-[30%] right-[34%] h-[3.5%] w-[3.5%] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.7), transparent 70%)' }}
        />

        {/* Autofocus box following the cursor */}
        <svg
          ref={afRef}
          viewBox="0 0 40 40"
          className="pointer-events-none absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-200"
          style={{ left: '50%', top: '50%', color: '#ffffff' }}
          aria-hidden="true"
        >
          <path
            d="M2 12 V2 H12 M28 2 H38 V12 M38 28 V38 H28 M12 38 H2 V28"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Focal length readout */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[12%] flex justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span
            ref={readoutRef}
            className="rounded-full bg-black/60 px-3 py-1 font-mono text-xs font-bold tracking-wider text-white backdrop-blur"
          >
            24mm
          </span>
        </div>
      </div>
    </div>
  )
}

// limit: how many to show (null = all). standalone: used as the /recent page (shows loading/empty text).
export default function RecentEvents({ limit = 3, standalone = false }) {
  const { events, loading } = useEvents({ recent: true, limit })
  const { home } = useSiteContent()
  const sectionRef = useRef(null)
  const titleRef = useRef(null)

  useEffect(() => {
    if (!sectionRef.current || !titleRef.current) return
    const ctx = gsap.context(() => {
      // 1. Center Title Smooth Fade In & Zoom
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 50, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.2,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: titleRef.current,
            start: 'top 85%'
          }
        }
      )

      // 2. Ultra-Smooth Row Animations
      const rows = sectionRef.current.querySelectorAll('.zigzag-row')
      rows.forEach((row) => {
        const leftEl = row.querySelector('[data-slide="left"]')
        const rightEl = row.querySelector('[data-slide="right"]')

        if (leftEl) {
          gsap.fromTo(
            leftEl,
            { opacity: 0, x: -60, y: 30, scale: 0.95 },
            {
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
              duration: 1.3,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
              }
            }
          )
        }

        if (rightEl) {
          gsap.fromTo(
            rightEl,
            { opacity: 0, x: 60, y: 30, scale: 0.95 },
            {
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
              duration: 1.3,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
              }
            }
          )
        }
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [events])

  if (events.length === 0) {
    if (!standalone) return null
    return (
      <section className="flex min-h-screen items-center justify-center px-6 text-center" style={{ background: home.recentBg }}>
        <p className="font-display text-2xl font-black uppercase text-white/80">
          {loading ? 'Loading events…' : 'No recent events yet'}
        </p>
      </section>
    )
  }

  return (
    <section id="recent-events" ref={sectionRef} className="relative z-10 px-6 py-32 md:px-16 overflow-hidden" style={{ background: home.recentBg }}>
      
      {/* Centered Massive Glow Heading */}
      <div className="mb-24 text-center">
        <h2
          ref={titleRef}
          className="select-none font-display text-[8vw] font-black tracking-tight text-white uppercase drop-shadow-lg md:text-[6vw]"
        >
          {home.recentTitleA} <span className="text-white filter drop-shadow-[0_0_25px_rgba(255,255,255,0.45)]">{home.recentTitleB}</span>
        </h2>
      </div>

      <div className="flex flex-col gap-28 max-w-7xl mx-auto">
        {events.map((event, i) => {
                    const detailFirst = i % 2 === 0

          return (
            <div
              key={event._id}
              className="zigzag-row grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16"
            >
              {detailFirst ? (
                <>
                  <DetailCard event={event} slide="left" />
                  <OvalVideo event={event} slide="right" />
                </>
              ) : (
                <>
                  <div className="order-2 md:order-1">
                    <OvalVideo event={event} slide="left" />
                  </div>
                  <div className="order-1 md:order-2">
                    <DetailCard event={event} slide="right" />
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {!standalone && (
        <div className="mt-20 text-center">
          <Link
            href="/recent"
            className="inline-block rounded-full bg-white px-8 py-3 text-sm font-bold uppercase tracking-widest text-slate-900 transition-transform duration-300 hover:-translate-y-0.5"
          >
            View all recent events
          </Link>
        </div>
      )}
    </section>
  )
}