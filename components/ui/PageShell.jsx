import Navbar from '../Navbar.jsx'
import SiteFooter from '../cine/SiteFooter.jsx'

/**
 * One shell for every page: Navbar + content + footer.
 * tone: 'solid' (light pages on sand) | 'overlay' (dark / hero pages)
 * Navbar is fixed, so content gets top padding unless `flush` (full-bleed hero pages).
 */
export default function PageShell({ tone = 'solid', flush = false, className = '', children }) {
  const dark = tone === 'overlay'
  return (
    <div className={`${dark ? 'theme-noir' : ''} min-h-screen bg-page text-fg`}>
      <Navbar tone={tone} />
      <main className={`${flush ? '' : 'pt-24 md:pt-28'} ${className}`}>{children}</main>
      <SiteFooter />
    </div>
  )
}
