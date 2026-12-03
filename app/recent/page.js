'use client'

import '../cine.css' // navbar / footer / video-modal classes (all cine-* scoped)
import '../recent.css'
import { caveat, playfair, specialElite } from './fonts.js'
import CineNavbar from '../../components/cine/CineNavbar.jsx'
import CineFooter from '../../components/cine/CineFooter.jsx'
import ScrapHero from '../../components/scrap/ScrapHero.jsx'
import ScrapLine from '../../components/scrap/ScrapLine.jsx'
import ScrapNotes from '../../components/scrap/ScrapNotes.jsx'
import { useEvents } from '../../lib/hooks.js'
import { useSiteContent } from '../../components/SiteContentProvider.jsx'

// Recent events — vintage scrapbook theme. RecentEvents.jsx (used elsewhere) is untouched.
export default function RecentPage() {
  const { events, loading } = useEvents({ recent: true })
  const { recentpage: rp } = useSiteContent()

  return (
    <main className={`cine-root scrap-page min-h-screen ${caveat.variable} ${playfair.variable} ${specialElite.variable}`}>
      <CineNavbar />
      <ScrapHero events={events} loading={loading} />
      {rp.showGallery && <ScrapLine events={events} loading={loading} />}
      {rp.showNotes && <ScrapNotes events={events} loading={loading} />}
      <CineFooter />
    </main>
  )
}
