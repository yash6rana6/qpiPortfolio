'use client'

import '../../app/cine.css'
import CineFooter from './CineFooter.jsx'

// Shared footer for every page. CineFooter reads its colours/fonts from the
// .cine-root CSS variables, so pages that aren't cine-themed get that wrapper here.
// theme: 'dark' (default) | 'plum' (About page)
export default function SiteFooter({ theme = 'dark' }) {
  return (
    <div className="cine-root">
      <CineFooter theme={theme} />
    </div>
  )
}
