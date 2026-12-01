'use client'

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import Navbar from '../../components/Navbar.jsx'
import SiteFooter from '../../components/cine/SiteFooter.jsx'
import EventCard from '../../components/events/EventCard.jsx'
import CityPicker from '../../components/events/CityPicker.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { useEvents, useCity } from '../../lib/hooks.js'
import { eventPhase, citiesOf, matchesSearch, normalizeCity } from '../../lib/events.js'
import { cn } from '../../lib/utils.js'
import { useSiteContent } from '../../components/SiteContentProvider.jsx'

const PAGE_SIZE = 9 // cards shown at first, and added each time the visitor reaches the end

export default function EventsPage() {
  const { eventspage: ep } = useSiteContent()
  const TABS = [
    { id: 'live', label: ep.liveTabLabel },
    { id: 'upcoming', label: ep.upcomingTabLabel }
  ]
  const { events, loading, error } = useEvents({ slim: true }) // cards only: no descriptions / videos
  const [city, setCity] = useCity()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState(null) // null = auto (live if any, else upcoming)
  const [visible, setVisible] = useState(PAGE_SIZE)
  const sentinelRef = useRef(null)

  // Typing stays responsive: the list re-filters a beat behind the input.
  const deferredQuery = useDeferredValue(query)

  const cities = useMemo(() => citiesOf(events), [events])

  const { live, upcoming } = useMemo(() => {
    const now = Date.now()
    const matching = events
      .filter((e) => !city || normalizeCity(e.city) === normalizeCity(city))
      .filter((e) => matchesSearch(e, deferredQuery))
      .map((e) => ({ event: e, phase: eventPhase(e, now) }))
      .filter((x) => x.phase !== 'past')
      .sort((a, b) => new Date(a.event.date || 8.64e15) - new Date(b.event.date || 8.64e15))

    return {
      live: matching.filter((x) => x.phase === 'live'),
      upcoming: matching.filter((x) => x.phase === 'upcoming')
    }
  }, [events, city, deferredQuery])

  const active = tab || (live.length ? 'live' : 'upcoming')
  const list = active === 'live' ? live : upcoming
  const counts = { live: live.length, upcoming: upcoming.length }

  const shown = list.slice(0, visible)
  const hasMore = list.length > visible

  // A different city, search or tab starts again from the first page.
  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [city, deferredQuery, active])

  // Scrolling near the end loads the next page by itself (the button below does the same for keyboard users).
  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasMore || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible((v) => v + PAGE_SIZE)
      },
      { rootMargin: '400px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, visible])

  return (
    <main className="min-h-screen bg-sand text-ink">
      <Navbar tone="solid" />

      <div className="mx-auto max-w-6xl px-6 pb-24 pt-32 md:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-coral">{ep.eyebrow}</p>
        <h1 className="mt-3 font-display text-5xl font-black uppercase leading-[0.95] tracking-tight md:text-7xl">
          {ep.titlePrefix} <span className="text-coral">{city || ep.allCitiesLabel}</span>
        </h1>

        <div className="mt-10 flex flex-col gap-3 md:flex-row">
          <CityPicker cities={cities} value={city} onChange={setCity} />
          <label className="relative flex-1">
            <span className="sr-only">Search events</span>
            <svg viewBox="0 0 24 24" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-coral" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ep.searchPlaceholder}
              className="w-full rounded-2xl border border-ink/10 bg-white py-3.5 pl-12 pr-4 text-base outline-none transition-colors focus:border-coral"
            />
          </label>
        </div>

        <div className="mt-10 flex gap-2 border-b border-ink/10">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                '-mb-px flex items-center gap-2 border-b-2 px-5 py-3 font-display text-sm font-bold uppercase tracking-wide transition-colors',
                active === t.id ? 'border-coral text-ink' : 'border-transparent text-ink/40 hover:text-ink'
              )}
            >
              {t.id === 'live' && <span className="live-dot h-2 w-2 rounded-full bg-vice-pink" />}
              {t.label}
              <span className="rounded-full bg-ink/5 px-2 py-0.5 text-xs">{counts[t.id]}</span>
            </button>
          ))}
        </div>

        <div className="mt-10">
          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="aspect-[4/5] animate-pulse rounded-3xl bg-ink/5" />
              ))}
            </div>
          )}

          {!loading && error && <EmptyState title={ep.errorTitle} message={ep.errorText} />}

          {!loading && !error && list.length === 0 && (
            <EmptyState
              title={active === 'live' ? ep.emptyLiveTitle : ep.emptyUpcomingTitle}
              message={
                city
                  ? ep.emptyCityText.replaceAll('{type}', active === 'live' ? 'live' : 'upcoming').replaceAll('{city}', city)
                  : ep.emptyAllText
              }
            />
          )}

          {!loading && list.length > 0 && (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map(({ event, phase }) => (
                  <EventCard key={event._id} event={event} phase={phase} />
                ))}
              </div>

              {hasMore && (
                <div ref={sentinelRef} className="mt-12 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    className="rounded-xl border border-ink/10 bg-white px-8 py-3.5 text-sm font-bold uppercase tracking-wide text-ink transition-colors hover:border-coral hover:text-coral"
                  >
                    Show more · {list.length - visible} left
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <SiteFooter />
    </main>
  )
}
