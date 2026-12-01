'use client'

import { useEffect, useState } from 'react'
import { useSiteContent } from '../SiteContentProvider.jsx'

export default function CineReel() {
  const { homepage: hp } = useSiteContent()
  const POSTER = hp.reelPoster
  const VIDEO = hp.reelVideo
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <section className="cine-reel cine-grain">
      <div className="cine-reel-bg" style={POSTER ? { backgroundImage: `url("${POSTER}")` } : undefined} />
      <button type="button" className="cine-play" aria-label="Play the reel" onClick={() => setOpen(true)}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
      </button>
      <div className="cine-wrap relative z-10 pb-12">
        <p className="cine-mono mb-4 opacity-70">( {hp.reelLabel} )</p>
        <h2 className="cine-h" style={{ fontSize: 'clamp(40px, 8vw, 110px)' }}>{hp.reelTitleA}<br />{hp.reelTitleB}</h2>
      </div>

      {open && VIDEO && (
        <div className="cine-modal" role="dialog" aria-modal="true" onClick={() => setOpen(false)}>
          <button type="button" className="cine-mono absolute right-6 top-6" style={{ background: 'none', border: 0, color: '#fff', cursor: 'pointer' }} onClick={() => setOpen(false)}>Close ✕</button>
          <video src={VIDEO} poster={POSTER || undefined} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </section>
  )
}
