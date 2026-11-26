'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/motion.js'
import { useEvents } from '../../lib/hooks.js'
import { optimizedImage } from '../../lib/media.js'
import { TEAM } from '../../lib/siteConfig.js'
import { useSiteContent } from '../SiteContentProvider.jsx'
import LazyVideo from '../ui/LazyVideo.jsx'

function Rise({ children, className = '' }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <span data-rise className="block will-change-transform">
        {children}
      </span>
    </span>
  )
}

export default function CollabExperience() {
  const { collab: c } = useSiteContent()
  const BLUE = c.accent
  const STATS = c.stats
  const SERVICES = c.services.map((x, i) => ({ ...x, n: String(i + 1).padStart(2, '0') }))
  const STEPS = c.steps.map((x, i) => ({ ...x, n: String(i + 1).padStart(2, '0') }))
  const CLIENTS = c.clients.length ? c.clients : ['QPIE']
  const PALETTE = [
    { name: 'Cinema Black', hex: '#050507', pct: 60, note: 'Uday Raj: the darkroom' },
    { name: 'Accent', hex: BLUE, pct: 30, note: 'The shared signal' },
    { name: 'QPIE Pink', hex: '#FF2A85', pct: 10, note: 'QPIE: the spark' }
  ]
  const rootRef = useRef(null)
  const timeRef = useRef(null)
  const { events } = useEvents({ limit: 6 })

  // Reel media: existing event videos/posters first, team photos as fallback
  const withMedia = events.filter((e) => e.videoUrl || e.posterImage).slice(0, 6)
  const reel = withMedia.length
    ? withMedia.map((e) => ({ id: e._id, title: e.title, video: e.videoUrl, poster: e.posterImage }))
    : TEAM.slice(0, 6).map((t) => ({ id: t.id, title: t.name, video: null, poster: t.photo }))
  const heroVideo = withMedia.find((e) => e.videoUrl)?.videoUrl
  const heroPoster = withMedia[0]?.posterImage

  // Viewfinder timecode
  useEffect(() => {
    const start = performance.now()
    const id = setInterval(() => {
      if (!timeRef.current) return
      const t = (performance.now() - start) / 1000
      const h = String(Math.floor(t / 3600)).padStart(2, '0')
      const m = String(Math.floor((t % 3600) / 60)).padStart(2, '0')
      const s = String(Math.floor(t % 60)).padStart(2, '0')
      const f = String(Math.floor((t % 1) * 24)).padStart(2, '0')
      timeRef.current.textContent = `${h}:${m}:${s}:${f}`
    }, 41)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const q = (s) => gsap.utils.toArray(s, root)

      // Scroll progress bar
      gsap.to('[data-progress]', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.3 }
      })

      // HERO
      gsap.from('[data-hero] [data-rise]', { yPercent: 115, duration: 1.3, ease: 'power4.out', stagger: 0.12, delay: 0.2 })
      gsap.from('[data-hero-fade]', { opacity: 0, y: 20, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.9 })
      gsap.from('[data-corner]', { scale: 1.6, opacity: 0, duration: 1.2, ease: 'power4.out', stagger: 0.08 })
      gsap.to('[data-rec]', { opacity: 0.15, duration: 0.6, repeat: -1, yoyo: true, ease: 'none' })
      gsap.to('[data-hero-title]', {
        yPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true }
      })
      gsap.to('[data-hero-bg]', {
        scale: 1.2,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true }
      })

      // MANIFESTO: words light up as you scroll
      gsap.fromTo(
        '[data-word]',
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-manifesto]', start: 'top 75%', end: 'bottom 60%', scrub: true }
        }
      )

      // STATS count-up
      q('[data-count]').forEach((el) => {
        const to = Number(el.dataset.to)
        const obj = { v: 0 }
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () =>
            gsap.to(obj, {
              v: to,
              duration: 2,
              ease: 'power3.out',
              onUpdate: () => {
                el.textContent = Math.round(obj.v)
              }
            })
        })
      })
      gsap.from('[data-stat]', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '[data-stats]', start: 'top 85%' }
      })

      // REEL: pinned horizontal scroll (desktop only)
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        const track = root.querySelector('[data-track]')
        if (!track) return
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 96)
        gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-reel]',
            start: 'top top',
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set('[data-reel-bar]', { scaleX: self.progress })
          }
        })
      })
      gsap.from('[data-reel-head] [data-rise]', {
        yPercent: 110,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '[data-reel]', start: 'top 75%' }
      })

      // BLUEPRINT
      gsap.from('[data-bp-text]', {
        yPercent: 25,
        opacity: 0,
        duration: 1.4,
        ease: 'power4.out',
        scrollTrigger: { trigger: '[data-blueprint]', start: 'top 70%' }
      })
      gsap.from('[data-svc]', {
        y: 70,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: { trigger: '[data-svc-grid]', start: 'top 80%' }
      })
      q('[data-draw]').forEach((p) => {
        const len = p.getTotalLength ? p.getTotalLength() : 1000
        gsap.fromTo(
          p,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: { trigger: '[data-steps]', start: 'top 80%', end: 'bottom 55%', scrub: true }
          }
        )
      })
      gsap.from('[data-node]', {
        scale: 0,
        transformOrigin: '50% 50%',
        stagger: 0.25,
        duration: 0.6,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '[data-steps]', start: 'top 80%' }
      })
      gsap.from('[data-step]', {
        y: 40,
        opacity: 0,
        stagger: 0.2,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '[data-steps]', start: 'top 80%' }
      })

      // COLOUR SYSTEM bars
      q('[data-bar]').forEach((bar) => {
        gsap.fromTo(
          bar,
          { width: '0%' },
          {
            width: `${bar.dataset.pct}%`,
            duration: 1.6,
            ease: 'power4.out',
            scrollTrigger: { trigger: bar, start: 'top 90%' }
          }
        )
      })
      gsap.from('[data-chip]', {
        scale: 0.6,
        opacity: 0,
        rotate: -8,
        stagger: 0.15,
        duration: 0.9,
        ease: 'back.out(1.7)',
        scrollTrigger: { trigger: '[data-palette]', start: 'top 80%' }
      })

      // CLIENT marquees
      gsap.to('[data-marquee="a"]', { xPercent: -50, repeat: -1, duration: 38, ease: 'none' })
      gsap.fromTo('[data-marquee="b"]', { xPercent: -50 }, { xPercent: 0, repeat: -1, duration: 46, ease: 'none' })

      // FINAL CTA
      gsap.from('[data-cta] [data-rise]', {
        yPercent: 115,
        duration: 1.3,
        ease: 'power4.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '[data-cta]', start: 'top 70%' }
      })
      gsap.from('[data-cta-fade]', {
        opacity: 0,
        y: 24,
        stagger: 0.1,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '[data-cta]', start: 'top 55%' }
      })

      // Magnetic buttons
      q('[data-magnet]').forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3' })
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3' })
        btn.addEventListener('mousemove', (e) => {
          const r = btn.getBoundingClientRect()
          xTo((e.clientX - (r.left + r.width / 2)) * 0.3)
          yTo((e.clientY - (r.top + r.height / 2)) * 0.3)
        })
        btn.addEventListener('mouseleave', () => {
          xTo(0)
          yTo(0)
        })
      })
    }, root)

    return () => ctx.revert()
  }, [reel.length])

  const words = c.manifesto.split(' ')

  return (
    <div ref={rootRef} className="relative overflow-x-clip" style={{ '--ca': BLUE }}>
      {/* scroll progress */}
      <div className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent">
        <div data-progress className="h-full origin-left scale-x-0" style={{ background: BLUE }} />
      </div>

      {/* ───────── HERO ───────── */}
      <section data-hero className="relative flex min-h-screen flex-col justify-end overflow-hidden px-6 pb-14 pt-32 md:px-16">
        <div data-hero-bg className="absolute inset-0 will-change-transform">
          {heroVideo ? (
            <LazyVideo
              src={heroVideo}
              poster={heroPoster ? optimizedImage(heroPoster, 1400) : undefined}
              className="h-full w-full object-cover opacity-40"
            />
          ) : heroPoster ? (
            <div
              className="h-full w-full bg-cover bg-center opacity-40"
              style={{ backgroundImage: `url(${optimizedImage(heroPoster, 1400)})` }}
            />
          ) : null}
        </div>
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at 70% 20%, ${BLUE}55, transparent 55%), linear-gradient(to bottom, rgba(5,5,7,0.5), #050507)`
          }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '64px 64px'
          }}
        />

        {/* viewfinder frame */}
        <div className="pointer-events-none absolute inset-6 md:inset-10">
          {['left-0 top-0 border-l-2 border-t-2', 'right-0 top-0 border-r-2 border-t-2', 'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map((c) => (
            <span key={c} data-corner className={`absolute h-8 w-8 border-white/80 md:h-12 md:w-12 ${c}`} />
          ))}
        </div>
        <div data-hero-fade className="absolute left-10 top-28 flex items-center gap-3 font-mono text-xs tracking-widest text-white/80 md:left-16">
          <span data-rec className="h-3 w-3 rounded-full bg-red-500" />
          REC <span ref={timeRef}>00:00:00:00</span>
        </div>
        <div data-hero-fade className="absolute right-10 top-28 hidden font-mono text-xs tracking-widest text-white/60 md:right-16 md:block">
          24 FPS · 4K · LUCKNOW
        </div>

        <div data-hero-title className="relative">
          <p data-hero-fade className="mb-6 font-mono text-xs uppercase tracking-[0.3em] md:text-sm" style={{ color: '#8FA0FF' }}>
            {c.heroEyebrow}
          </p>
          <h1 className="font-display text-[17vw] font-black uppercase leading-[0.82] tracking-tight md:text-[12vw]">
            <Rise>{c.heroTitleA}</Rise>
            <Rise>
              <span style={{ color: BLUE }}>×</span> {c.heroTitleB}
            </Rise>
          </h1>
          <div data-hero-fade className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-base text-white/70 md:text-lg">
              {c.heroText}
            </p>
            <a href="#reel" className="font-mono text-xs uppercase tracking-[0.3em] text-white/70 hover:text-white">
              Scroll ↓
            </a>
          </div>
        </div>
      </section>

      {/* ───────── MANIFESTO ───────── */}
      <section data-manifesto className="px-6 py-32 md:px-16 md:py-48">
        <p className="mx-auto max-w-6xl font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-6xl">
          {words.map((w, i) => (
            <span key={i} data-word className="mr-[0.25em] inline-block">
              {w}
            </span>
          ))}
        </p>
      </section>

      {/* ───────── STATS ───────── */}
      <section data-stats className="border-y border-white/10 px-6 py-20 md:px-16">
        <p className="mb-10 font-mono text-xs uppercase tracking-[0.3em] text-white/50">Uday Raj Film Productions, Lucknow</p>
        <div className="grid grid-cols-2 gap-y-12 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} data-stat>
              <div className="font-display text-6xl font-black leading-none md:text-8xl">
                <span data-count data-to={s.to}>0</span>
                <span style={{ color: BLUE }}>{s.suffix}</span>
              </div>
              <p className="mt-3 text-sm uppercase tracking-widest text-white/60">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── REEL (pinned horizontal) ───────── */}
      <section id="reel" data-reel className="relative overflow-hidden py-20 md:flex md:h-screen md:flex-col md:justify-center md:py-0">
        <div data-reel-head className="px-6 md:px-16">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: '#8FA0FF' }}>
            The reel
          </p>
          <h2 className="mt-3 font-display text-5xl font-black uppercase leading-[0.9] md:text-8xl">
            <Rise>Nights worth</Rise>
            <Rise>
              <span className="text-transparent" style={{ WebkitTextStroke: '2px #fff' }}>
                rewatching
              </span>
            </Rise>
          </h2>
        </div>

        <div className="mt-10 overflow-x-auto px-6 pb-6 md:overflow-visible md:px-16 md:pb-0">
          <div data-track className="flex w-max gap-5 will-change-transform md:gap-8">
            {reel.map((item, i) => (
              <article
                key={item.id}
                className="group relative h-[58vh] w-[74vw] shrink-0 overflow-hidden rounded-2xl bg-zinc-900 md:h-[52vh] md:w-[30vw]"
              >
                {item.video ? (
                  <LazyVideo
                    src={item.video}
                    poster={item.poster ? optimizedImage(item.poster, 900) : undefined}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                ) : (
                  <div
                    className="absolute inset-0 bg-cover bg-top transition-transform duration-700 group-hover:scale-110"
                    style={{ backgroundImage: `url(${optimizedImage(item.poster, 900)})` }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <span className="absolute left-5 top-5 font-mono text-xs tracking-widest text-white/80">
                  {String(i + 1).padStart(2, '0')} / {String(reel.length).padStart(2, '0')}
                </span>
                <h3 className="absolute inset-x-5 bottom-5 font-display text-2xl font-black uppercase leading-none md:text-3xl">
                  {item.title}
                </h3>
                <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100" style={{ background: BLUE }} />
              </article>
            ))}
          </div>
        </div>

        <div className="mx-6 mt-8 hidden h-[2px] bg-white/10 md:mx-16 md:block">
          <div data-reel-bar className="h-full origin-left scale-x-0" style={{ background: BLUE }} />
        </div>
      </section>

      {/* ───────── BLUEPRINT ───────── */}
      <section
        data-blueprint
        className="relative overflow-hidden px-6 py-28 md:px-16 md:py-40"
        style={{
          background: BLUE,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)',
          backgroundSize: '48px 48px'
        }}
      >
        <div
          data-bp-text
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-10 select-none font-display text-[22vw] font-black uppercase leading-none text-transparent [writing-mode:vertical-rl] md:right-8 md:text-[16vw]"
          style={{ WebkitTextStroke: '2px rgba(255,255,255,0.55)' }}
        >
          Blueprint
        </div>

        <div className="relative max-w-5xl">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/80">What Uday Raj brings</p>
          <h2 className="mt-3 font-display text-5xl font-black uppercase leading-[0.9] md:text-8xl">
            Lights.
            <br />
            Camera.
            <br />
            Live.
          </h2>
        </div>

        <div data-svc-grid className="relative mt-16 grid gap-px bg-white/30 md:mr-40 md:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <div
              key={s.n}
              data-svc
              className="group p-6 transition-colors duration-300 hover:bg-white md:p-8"
              style={{ background: BLUE }}
            >
              <span className="font-mono text-xs tracking-widest text-white/70 group-hover:text-[var(--ca)]">{s.n}</span>
              <h3 className="mt-10 font-display text-2xl font-black uppercase leading-tight group-hover:text-[var(--ca)]">
                {s.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/80 group-hover:text-black/70">{s.text}</p>
            </div>
          ))}
        </div>

        {/* process line */}
        <div data-steps className="relative mt-24 md:mr-40">
          <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="hidden h-10 w-full md:block" aria-hidden="true">
            <path data-draw d="M0 20 H1000" stroke="#fff" strokeWidth="2" fill="none" />
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} data-node cx={i * 333.3 + 12} cy="20" r="9" fill="#fff" stroke={BLUE} strokeWidth="4" />
            ))}
          </svg>
          <div className="mt-6 grid gap-10 md:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.n} data-step>
                <span className="font-mono text-xs tracking-widest text-white/70">{s.n}</span>
                <h3 className="mt-2 font-display text-3xl font-black uppercase">{s.title}</h3>
                <p className="mt-2 max-w-xs text-sm text-white/80">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── COLOUR SYSTEM ───────── */}
      <section data-palette className="px-6 py-28 md:px-16 md:py-40">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/50">Colour system</p>
        <h2 className="mt-3 max-w-4xl font-display text-4xl font-black uppercase leading-[0.95] md:text-7xl">
          Two brands, one <span style={{ color: BLUE }}>frame</span>.
        </h2>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {PALETTE.map((c) => (
            <div key={c.name}>
              <div
                data-chip
                className="flex h-44 items-end rounded-2xl border border-white/15 p-5"
                style={{ background: c.hex }}
              >
                <span className="font-mono text-xs tracking-widest text-white/90">{c.hex}</span>
              </div>
              <div className="mt-5 flex items-baseline justify-between">
                <h3 className="font-display text-xl font-black uppercase">{c.name}</h3>
                <span className="font-display text-3xl font-black">{c.pct}%</span>
              </div>
              <p className="mt-1 text-sm text-white/55">{c.note}</p>
              <div className="mt-4 h-2 w-full rounded-full bg-white/10">
                <div data-bar data-pct={c.pct} className="h-full rounded-full" style={{ background: c.hex === '#050507' ? '#fff' : c.hex, width: `${c.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── CLIENT MARQUEE ───────── */}
      <section className="overflow-hidden border-y border-white/10 py-14">
        <p className="mb-8 px-6 font-mono text-xs uppercase tracking-[0.3em] text-white/50 md:px-16">
          Uday Raj has shot for
        </p>
        {['a', 'b'].map((k) => (
          <div key={k} className="overflow-hidden py-2">
            <div data-marquee={k} className="flex w-max whitespace-nowrap will-change-transform">
              {[...CLIENTS, ...CLIENTS, ...CLIENTS, ...CLIENTS].map((c, i) => (
                <span
                  key={`${c}-${i}`}
                  className={`px-6 font-display text-5xl font-black uppercase md:px-10 md:text-8xl ${
                    k === 'a' ? 'text-white' : 'text-transparent'
                  }`}
                  style={k === 'b' ? { WebkitTextStroke: '1.5px rgba(255,255,255,0.7)' } : undefined}
                >
                  {c} <span style={{ color: BLUE }}>✦</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* ───────── FINAL CTA ───────── */}
      <section data-cta className="relative overflow-hidden px-6 py-32 text-center md:px-16 md:py-48">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[70vw] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
          style={{ background: `radial-gradient(circle, ${BLUE}, transparent 65%)` }}
        />
        <h2 className="relative font-display text-[18vw] font-black uppercase leading-[0.82] tracking-tight md:text-[13vw]">
          <Rise>{c.ctaTitleA}</Rise>
          <Rise>
            <span style={{ color: BLUE }}>{c.ctaTitleB}</span>
          </Rise>
        </h2>
        <p data-cta-fade className="relative mx-auto mt-10 max-w-lg text-white/70">
          {c.ctaText}
        </p>
        <div data-cta-fade className="relative mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            data-magnet
            href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}
            className="rounded-full px-8 py-4 text-sm font-extrabold uppercase tracking-wide text-white"
            style={{ background: BLUE }}
          >
            Call {c.phone}
          </a>
          <a
            data-magnet
            href={`mailto:${c.email}`}
            className="rounded-full border border-white/40 px-8 py-4 text-sm font-extrabold uppercase tracking-wide hover:bg-white hover:text-black"
          >
            Email the crew
          </a>
          <a
            data-magnet
            href={c.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-white/40 px-8 py-4 text-sm font-extrabold uppercase tracking-wide hover:bg-white hover:text-black"
          >
            Instagram ↗
          </a>
          <Link
            data-magnet
            href="/events"
            className="rounded-full bg-[#FF2A85] px-8 py-4 text-sm font-extrabold uppercase tracking-wide text-white"
          >
            Book a QPIE show
          </Link>
        </div>
      </section>
    </div>
  )
}
