import './globals.css'
import { Cormorant_Garamond, JetBrains_Mono, Inter } from 'next/font/google'
import { AuthProvider } from '../components/AuthProvider.jsx'
import { SiteContentProvider } from '../components/SiteContentProvider.jsx'
import AnnouncementBar from '../components/AnnouncementBar.jsx'
import PondCursor from '../components/PondCursor.jsx'
import { getSiteContent } from '../lib/siteContentServer.js'

// Self-hosted by Next at build time: no render-blocking request to fonts.googleapis.com.
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-cormorant' })
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-jetbrains' })

// Dashboard edits call revalidatePath() so they show instantly; this is the safety net.
export const revalidate = 60

export async function generateMetadata() {
  const { brand } = await getSiteContent()
  return { title: brand.metaTitle, description: brand.metaDescription }
}

export default async function RootLayout({ children }) {
  const content = await getSiteContent()
  return (
    <html lang="en" className={`${cormorant.variable} ${jetbrains.variable} ${inter.variable}`}>
      <body className="bg-page font-body text-fg antialiased">
        <style
          // colours are validated #RRGGBB values (sanitiser), so this is safe to inline
          dangerouslySetInnerHTML={{
            __html: `html .cine-root{--cine-accent:${content.theme.accent};--cine-paper:${content.theme.paper};--cine-black:${content.theme.black};--cine-ink:${content.theme.ink}}`
          }}
        />
        <SiteContentProvider value={content}>
          <AuthProvider>{children}</AuthProvider>
          <AnnouncementBar />
          <PondCursor accent={content.theme.accent} />
        </SiteContentProvider>
      </body>
    </html>
  )
}
