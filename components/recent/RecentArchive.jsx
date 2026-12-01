'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'
import { useEvents } from '../../lib/hooks.js'
import { cn, pad, formatDate, formatTime, formatPrice, posterBackground } from '../../lib/utils.js'
import { optimizedImage } from '../../lib/media.js'
import { useSiteContent } from '../SiteContentProvider.jsx'
import LazyVideo from '../ui/LazyVideo.jsx'
import { ArrowIcon } from '../ui/Icons.jsx'

const TINTS = ['#FF2A85', '#00E5FF', '#FFB627', '#8B5CF6', '#D6FF3F', '#FF5A1F']
const tintFor = (i) => TINTS[i % TINTS.length]

/* ───────── Hero ───────── */
function ArchiveHero({ count, titleA, titleB, titles }) {
  const ref = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-rh-line] > span', { yPercent: 115, rotate: 3, duration: 1.3, ease: 'power4.out', stagger: 0.12 })
      gsap.from('[data-rh-fade]', { opacity: 0, y: 20, duration: 1, delay: 0.4, stagger: 0.1 })
    }, ref)
    return () => ctx.revert()
  }, [])

  const loop = titles.length ? [...titles, ...titles, ...titles, ...titles] : []

  return (
    <section ref={ref} className="grain relative overflow-hidden bg-night pt-32 text-white md:pt-40">
      <div className="aurora animate-drift-a -left-20 top-10 h-[34rem] w-[34rem] bg-pop-pink opacity-50" />
      <div className="aurora animate-drift-b right-[-10%] top-0 h-[30rem] w-[30rem] bg-pop-violet opacity-50" />
      <div className="aurora animate-drift-c bottom-0 left-1/2 h-80 w-80 bg-pop-cyan opacity-40" />

      <div className="relative z-10 px-6 md:px-16">
        <div data-rh-fade className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-white/60 md:text-xs">
          <span className="flex items-center gap-2">
            <span className="rec-blink h-2 w-2 rounded-full bg-pop-pink shadow-[0_0_10px_#FF2A85]" /> Archive · Playback
          </span>
          <span>{pad(count)} shows on file</span>
        </div>

        <h1 className="mt-10 font-serif text-[21vw] leading-[0.82] tracking-tight md:text-[14vw]">
          <span data-rh-line className="block overflow-hidden pb-[0.04em]">
            <span className="block">{titleA || 'Recent'}</span>
          </span>
          <span data-rh-line className="block overflow-hidden pb-[0.1em] text-right">
            <span className="text-prism block italic">{titleB || 'Events'}</span>
          </span>
        </h1>

        <p data-rh-fade className="mt-6 max-w-md text-base leading-relaxed text-white/70 md:-mt-16 md:text-lg">
          Nights that already happened, kept on file. Rewind the crowds, the lights and the last encore.
        </p>
      </div>

      {loop.length > 0 && (
        <div className="relative z-10 mt-16 border-y border-white/10 py-5 md:mt-24">
          <div className="marquee-track" style={{ animationDuration: '50s' }}>
            {loop.map((t, i) => (
              <span key={i} className="flex items-center whitespace-nowrap">
                <span className={cn('font-serif text-4xl md:text-6xl', i % 2 ? 'italic' : 'text-outline')} style={i % 2 ? { color: tintFor(i) } : undefined}>
                  {t}
                </span>
                <span className="mx-8 text-2xl" style={{ color: tintFor(i + 3) }}>
                  ✦
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

/* ───────── Featured (latest) ───────── */
function Featured({ event }) {
  const ref = useRef(null)
  const price = formatPrice(event.pricePerSeat)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-feat-media]', {
        clipPath: 'inset(20% 20% 20% 20% round 28px)',
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: ref.current, start: 'top 80%' }
      })
      gsap.from('[data-feat-copy] > *', {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: ref.current, start: 'top 70%' }
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="relative z-10 bg-night px-6 py-20 text-white md:px-16 md:py-28">
      <p className="mb-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/50">
        <span className="whitespace-nowrap text-pop-lime">( Latest )</span> <span className="whitespace-nowrap">Last show</span>
        <span className="h-px w-16 bg-white/20" />
      </p>

      <Link href={`/events/${event._id}`} className="group grid items-end gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div data-feat-media className="relative aspect-[16/10] overflow-hidden rounded-[28px] ring-1 ring-white/10">
          {event.videoUrl ? (
            <LazyVideo
              className="h-full w-full scale-105 object-cover transition-transform duration-1000 ease-spring group-hover:scale-110"
              src={event.videoUrl}
              poster={event.posterImage ? optimizedImage(event.posterImage, 1400) : undefined}
            />
          ) : (
            <div
              className="h-full w-full scale-105 bg-cover bg-center transition-transform duration-1000 ease-spring group-hover:scale-110"
              style={posterBackground(event.posterImage, 1400)}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
          <span className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-night/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-pop-lime" /> {event.videoUrl ? 'Playing' : 'Still'}
          </span>
          <span className="absolute bottom-5 right-5 flex h-16 w-16 items-center justify-center rounded-full bg-prism text-night transition-transform duration-500 ease-spring group-hover:-rotate-45 group-hover:scale-110">
            <ArrowIcon className="h-6 w-6" />
          </span>
        </div>

        <div data-feat-copy>
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-pop-pink">
            {[event.category, formatDate(event.date)].filter(Boolean).join(' · ')}
          </span>
          <h2 className="mt-4 font-serif text-6xl leading-[0.9] transition-all duration-500 group-hover:italic md:text-8xl">{event.title}</h2>
          {event.description && <p className="mt-6 line-clamp-4 text-base leading-relaxed text-white/70">{event.description}</p>}
          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-6 font-mono text-[11px] uppercase tracking-[0.2em]">
            <div>
              <dt className="text-white/40">Venue</dt>
              <dd className="mt-1 text-white">{event.venue || 'TBA'}</dd>
            </div>
            <div>
              <dt className="text-white/40">Time</dt>
              <dd className="mt-1 text-white">{formatTime(event.date) || 'TBA'}</dd>
            </div>
            {price && (
              <div>
                <dt className="text-white/40">Tickets</dt>
                <dd className="mt-1 text-white">from {price}</dd>
              </div>
            )}
          </dl>
        </div>
      </Link>
    </section>
  )
}

/* ───────── Grid card ───────── */
function ArchiveCard({ event, i, tall }) {
  const tint = tintFor(i)
  return (
    <Link
      href={`/events/${event._id}`}
      data-arc-card
      className={cn('group relative block overflow-hidden rounded-[22px] bg-reel ring-1 ring-white/10 transition-[transform,box-shadow] duration-700 ease-spring hover:-translate-y-2 hover:shadow-[0_30px_80px_-25px_var(--tint)]', tall ? 'row-span-2' : 'row-span-1')}
      style={{ '--tint': tint }}
    >
      <div className="relative h-full w-full">
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center grayscale transition-all duration-1000 ease-spring group-hover:scale-110 group-hover:grayscale-0"
          style={posterBackground(event.posterImage, 800)}
        />
        <div className="absolute inset-0 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0" style={{ background: tint }} />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent" />

        <span className="absolute left-4 top-4 font-mono text-[11px] tracking-[0.2em] text-white/80">{pad(i + 1)}</span>
        <span className="absolute right-4 top-4 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-night" style={{ background: tint }}>
          {event.category || 'Live'}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em]" style={{ color: tint }}>
            {formatDate(event.date) || 'Date TBA'}
          </span>
          <h3 className="mt-2 font-serif text-3xl leading-[0.95] text-white md:text-4xl">{event.title}</h3>
          <p className="mt-2 flex items-center justify-between text-xs text-white/60">
            <span className="truncate">{event.venue}</span>
            <ArrowIcon className="h-4 w-4 -translate-x-2 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
          </p>
        </div>
      </div>
    </Link>
  )
}

/* ───────── List row ───────── */
function ArchiveRow({ event, i }) {
  const tint = tintFor(i)
  return (
    <li data-arc-card>
      <Link
        href={`/events/${event._id}`}
        className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 overflow-hidden border-b border-white/10 py-6 md:grid-cols-[4rem_7rem_1fr_14rem_10rem_auto] md:gap-8 md:py-8"
      >
        <span className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-spring group-hover:scale-x-100" style={{ background: tint }} />
        <span className="relative font-mono text-xs text-white/50 group-hover:text-night">{pad(i + 1)}</span>
        <span
          className="relative hidden aspect-[4/3] w-full overflow-hidden rounded-lg bg-cover bg-center md:block"
          style={posterBackground(event.posterImage, 300)}
        />
        <span className="relative font-serif text-3xl leading-none text-white transition-all duration-500 group-hover:translate-x-2 group-hover:italic group-hover:text-night md:text-5xl">
          {event.title}
        </span>
        <span className="relative hidden truncate text-sm text-white/60 group-hover:text-night md:block">{event.venue}</span>
        <span className="relative hidden font-mono text-xs uppercase tracking-[0.2em] text-white/60 group-hover:text-night md:block">
          {formatDate(event.date)}
        </span>
        <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition-all group-hover:-rotate-45 group-hover:border-night group-hover:text-night">
          <ArrowIcon className="h-4 w-4" />
        </span>
      </Link>
    </li>
  )
}

/* ───────── Page body ───────── */
export default function RecentArchive() {
  const { events, loading } = useEvents({ recent: true })
  const { home } = useSiteContent()
  const [cat, setCat] = useState('All')
  const [view, setView] = useState('grid')
  const listRef = useRef(null)

  const sorted = useMemo(
    () => [...events].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)),
    [events]
  )
  const featured = sorted[0]
  const rest = sorted.slice(1)
  const categories = useMemo(() => ['All', ...new Set(rest.map((e) => e.category).filter(Boolean))], [rest])
  const shown = cat === 'All' ? rest : rest.filter((e) => e.category === cat)

  // cards fly in whenever the filter / view changes
  useEffect(() => {
    if (!listRef.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-arc-card]',
        { y: 60, opacity: 0, rotate: 1.5 },
        { y: 0, opacity: 1, rotate: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06 }
      )
    }, listRef)
    return () => ctx.revert()
  }, [cat, view, shown.length])

  return (
    <>
      <ArchiveHero count={events.length} titleA={home.recentTitleA} titleB={home.recentTitleB} titles={sorted.slice(0, 8).map((e) => e.title)} />

      {loading && (
        <section className="bg-night px-6 py-20 md:px-16">
          <div className="grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-[22px] bg-white/10" />
            ))}
          </div>
        </section>
      )}

      {!loading && !events.length && (
        <section className="flex min-h-[50vh] flex-col items-center justify-center bg-night px-6 py-24 text-center text-white">
          <p className="font-serif text-5xl italic text-white/80 md:text-7xl">Nothing on the reel yet.</p>
          <p className="mt-4 text-white/50">Past shows show up here once they are marked as recent.</p>
          <Link href="/events" className="mt-10 rounded-full bg-prism px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-night">
            See upcoming events ↗
          </Link>
        </section>
      )}

      {featured && <Featured event={featured} />}

      {rest.length > 0 && (
        <section className="relative z-10 bg-night px-6 pb-28 text-white md:px-16 md:pb-36">
          {/* controls */}
          <div className="sticky top-0 z-20 -mx-6 mb-10 flex flex-col gap-4 border-b border-white/10 bg-night/80 px-6 py-4 backdrop-blur-md md:-mx-16 md:flex-row md:items-center md:justify-between md:px-16">
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {categories.map((c, i) => {
                const on = c === cat
                const color = i === 0 ? '#FFFFFF' : tintFor(i - 1)
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCat(c)}
                    className={cn(
                      'shrink-0 rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-all duration-300',
                      on ? 'text-night' : 'border-white/20 text-white/70 hover:text-white'
                    )}
                    style={on ? { background: color, borderColor: color } : undefined}
                  >
                    {c}
                  </button>
                )
              })}
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/50">{pad(shown.length)} shows</span>
              <div className="flex rounded-full border border-white/20 p-1">
                {['grid', 'list'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setView(v)}
                    aria-pressed={view === v}
                    className={cn(
                      'rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-all',
                      view === v ? 'bg-prism text-night' : 'text-white/60 hover:text-white'
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div ref={listRef}>
            {view === 'grid' ? (
              <div className="grid grid-flow-dense auto-rows-[240px] grid-cols-1 gap-6 sm:grid-cols-2 md:auto-rows-[280px] lg:grid-cols-3">
                {shown.map((e, i) => (
                  <ArchiveCard key={e._id} event={e} i={i} tall={i % 4 === 0 || i % 4 === 3} />
                ))}
              </div>
            ) : (
              <ul className="border-t border-white/10">
                {shown.map((e, i) => (
                  <ArchiveRow key={e._id} event={e} i={i} />
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </>
  )
}
