'use client'

import { useEffect, useMemo, useState } from 'react'
import './cine.css'
import CinePreloader from '../components/cine/CinePreloader.jsx'
import CineNavbar from '../components/cine/CineNavbar.jsx'
import CineHero from '../components/cine/CineHero.jsx'
import CineMarquee from '../components/cine/CineMarquee.jsx'
import CineIntro from '../components/cine/CineIntro.jsx'
import CineServices from '../components/cine/CineServices.jsx'
import CineWork from '../components/cine/CineWork.jsx'
import CineStrip from '../components/cine/CineStrip.jsx'
import CineReel from '../components/cine/CineReel.jsx'
import CineQuote from '../components/cine/CineQuote.jsx'
import CineFooter from '../components/cine/CineFooter.jsx'
import { useEvents } from '../lib/hooks.js'
import { eventPhase } from '../lib/events.js'
import { useSiteContent } from '../components/SiteContentProvider.jsx'

// Home page — cinematic theme. All styling lives in cine.css (cine-* classes only),
// and nothing shared with /about (Navbar, Footer, globals.css) is modified.
export default function Home() {
  const { home, about, homepage: hp } = useSiteContent()
  const [loading, setLoading] = useState(!!hp.preloaderEnabled)

  // Counter plays once per tab session: coming back to Home (or a reload) goes straight to the page.
  useEffect(() => {
    try {
      if (sessionStorage.getItem('qpie-pre') === '1') setLoading(false)
      else sessionStorage.setItem('qpie-pre', '1')
    } catch {}
  }, [])
  const { events, loading: eventsLoading } = useEvents({ slim: true, limit: 40 })

  // "All shows" keeps the list exactly as before (newest first, 12). "Upcoming" is only today onwards, soonest first.
  const allEvents = useMemo(() => events.slice(0, 12), [events])
  const upcomingEvents = useMemo(() => {
    const now = Date.now()
    return events
      .filter((e) => eventPhase(e, now) !== 'past')
      .sort((a, b) => new Date(a.date || 8.64e15) - new Date(b.date || 8.64e15))
      .slice(0, 12)
  }, [events])

  return (
    <main className="cine-root min-h-screen">
      {loading && <CinePreloader onComplete={() => setLoading(false)} />}
      <CineNavbar />
      <CineHero ready={!loading} />
      {hp.showMarquee && <CineMarquee items={about.marquee} />}
      {hp.showIntro && <CineIntro label={hp.introLabel} text={hp.introText || about.heroIntro} />}
      {hp.showServices && <CineServices count={allEvents.length} />}
      {hp.showUpcoming && (
        <CineWork
          id="cine-upcoming"
          events={upcomingEvents}
          loading={eventsLoading}
          titleA={hp.upcomingTitleA}
          titleB={hp.upcomingTitleB}
          label="03"
          hint={hp.upcomingHint}
          emptyText={hp.upcomingEmptyText}
        />
      )}
      {hp.showWork && home.showRecent && (
        <CineWork events={allEvents} loading={eventsLoading} label="04" compact={hp.showUpcoming} />
      )}
      {hp.showStrip && home.showRecent && <CineStrip events={allEvents} />}
      {hp.showReel && <CineReel />}
      {home.showLife && <CineQuote label={`${home.lifeTitleA} ${home.lifeTitleB}`.trim()} text={home.lifeText} />}
      <CineFooter />
    </main>
  )
}
