'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSiteContent } from './SiteContentProvider.jsx'

/** Dashboard-controlled pill pinned to the bottom of the screen. Dismissed per tab session. */
export default function AnnouncementBar() {
  const { announcement: a } = useSiteContent()
  const key = `qpie-announce:${a.text}`
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    try {
      setHidden(sessionStorage.getItem(key) === '1')
    } catch {
      setHidden(false)
    }
  }, [key])

  if (!a.enabled || !a.text || hidden) return null

  const dismiss = () => {
    setHidden(true)
    try {
      sessionStorage.setItem(key, '1')
    } catch {}
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4">
      <div
        className="pointer-events-auto flex max-w-xl items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-2xl"
        style={{ background: a.bg }}
      >
        <span>{a.text}</span>
        {a.linkLabel && a.linkHref && (
          <Link href={a.linkHref} className="shrink-0 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold uppercase text-black">
            {a.linkLabel}
          </Link>
        )}
        <button type="button" onClick={dismiss} aria-label="Dismiss" className="shrink-0 text-white/80 hover:text-white">
          ✕
        </button>
      </div>
    </div>
  )
}
