'use client'

import '../../app/cine.css'
import CineFooter from './CineFooter.jsx'

// Shared footer for every page. CineFooter reads its colours/fonts from the
// .cine-root CSS variables, so pages that aren't cine-themed get that wrapper here.
export default function SiteFooter() {
  return (
    <div className="cine-root">
      <CineFooter />
    </div>
  )
}
