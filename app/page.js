'use client'

import { useState } from 'react'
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
import { useSiteContent } from '../components/SiteContentProvider.jsx'

// Home page — cinematic theme. All styling lives in cine.css (cine-* classes only),
// and nothing shared with /about (Navbar, Footer, globals.css) is modified.
export default function Home() {
  const { home, about, homepage: hp } = useSiteContent()
  const [loading, setLoading] = useState(!!hp.preloaderEnabled)
  const { events, loading: eventsLoading } = useEvents({ slim: true, limit: 12 })

  return (
    <main className="cine-root min-h-screen">
      {loading && <CinePreloader onComplete={() => setLoading(false)} />}
      <CineNavbar />
      <CineHero ready={!loading} />
      {hp.showMarquee && <CineMarquee items={about.marquee} />}
      {hp.showIntro && <CineIntro label={hp.introLabel} text={hp.introText || about.heroIntro} />}
      {hp.showServices && <CineServices count={events.length} />}
      {hp.showWork && home.showRecent && <CineWork events={events} loading={eventsLoading} />}
      {hp.showStrip && home.showRecent && <CineStrip events={events} />}
      {hp.showReel && <CineReel />}
      {home.showLife && <CineQuote label={`${home.lifeTitleA} ${home.lifeTitleB}`.trim()} text={home.lifeText} />}
      <CineFooter />
    </main>
  )
}
