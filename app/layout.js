import './globals.css'
import { AuthProvider } from '../components/AuthProvider.jsx'
import { SiteContentProvider } from '../components/SiteContentProvider.jsx'
import AnnouncementBar from '../components/AnnouncementBar.jsx'
import { getSiteContent } from '../lib/siteContentServer.js'

// Dashboard edits call revalidatePath() so they show instantly; this is the safety net.
export const revalidate = 60

export async function generateMetadata() {
  const { brand } = await getSiteContent()
  return { title: brand.metaTitle, description: brand.metaDescription }
}

export default async function RootLayout({ children }) {
  const content = await getSiteContent()
  return (
    <html lang="en">
      <body className="bg-sand text-ink">
        <SiteContentProvider value={content}>
          <AuthProvider>{children}</AuthProvider>
          <AnnouncementBar />
        </SiteContentProvider>
      </body>
    </html>
  )
}
