import { notFound } from 'next/navigation'
import Navbar from '../../components/Navbar.jsx'
import SiteFooter from '../../components/cine/SiteFooter.jsx'
import CollabExperience from '../../components/collab/CollabExperience.jsx'
import { getSiteContent } from '../../lib/siteContentServer.js'

export const revalidate = 60

export async function generateMetadata() {
  const { collab } = await getSiteContent()
  return {
    title: `${collab.heroTitleA} × ${collab.heroTitleB} — Live shows, cinematically captured`,
    description: collab.heroText
  }
}

export default async function CollabPage() {
  const { collab } = await getSiteContent()
  if (!collab.enabled) notFound() // switched off from the dashboard

  return (
    <main className="bg-[#050507] text-white">
      <Navbar tone="overlay" />
      <CollabExperience />
      <SiteFooter />
    </main>
  )
}
