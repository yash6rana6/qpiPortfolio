'use client'

import '../cine.css' // navbar / footer / video-modal classes (all cine-* scoped)
import '../recent.css'
import CineNavbar from '../../components/cine/CineNavbar.jsx'
import CineFooter from '../../components/cine/CineFooter.jsx'
import ScrapHero from '../../components/scrap/ScrapHero.jsx'
import ScrapLine from '../../components/scrap/ScrapLine.jsx'
import ScrapNotes from '../../components/scrap/ScrapNotes.jsx'
import { useEvents } from '../../lib/hooks.js'

// Recent events — vintage scrapbook theme. RecentEvents.jsx (used elsewhere) is untouched.
export default function RecentPage() {
  const { events, loading } = useEvents({ recent: true })

  return (
    <main className="cine-root scrap-page min-h-screen">
      <CineNavbar />
      <ScrapHero events={events} loading={loading} />
      <ScrapLine events={events} loading={loading} />
      <ScrapNotes events={events} loading={loading} />
      <CineFooter />
    </main>
  )
}
