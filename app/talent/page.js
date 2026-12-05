import { notFound } from 'next/navigation'
import '../cine.css'
import './talent.css'
import CineNavbar from '../../components/cine/CineNavbar.jsx'
import CineFooter from '../../components/cine/CineFooter.jsx'
import TalentExperience from '../../components/talent/TalentExperience.jsx'
import { getSiteContent } from '../../lib/siteContentServer.js'

export const revalidate = 60

export async function generateMetadata() {
  const { talent } = await getSiteContent()
  return { title: `${talent.titleA} ${talent.titleB} | QPIE`, description: talent.heroText }
}

// Talent Hunt: same cinematic shell as Home (cine-*), behind a glass pane the visitor breaks (shatter-*).
export default async function TalentPage() {
  const { talent } = await getSiteContent()
  if (!talent.enabled) notFound()

  return (
    <main className="cine-root min-h-screen">
      <CineNavbar />
      <TalentExperience />
      <CineFooter />
    </main>
  )
}
