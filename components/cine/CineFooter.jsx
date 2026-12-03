'use client'

import { useState } from 'react'
import Link from 'next/link'
import Reveal from '../ui/Reveal.jsx'
import { useSiteContent } from '../SiteContentProvider.jsx'

const ICONS = {
  instagram: 'M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zM12 16a4 4 0 110-8 4 4 0 010 8zm6.4-11.8a1.4 1.4 0 100 2.9 1.4 1.4 0 000-2.9z',
  facebook: 'M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z',
  linkedin: 'M4.98 3.5a2.5 2.5 0 11-.01 5 2.5 2.5 0 01.01-5zM3 9.5h4v11.5H3V9.5zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6.1V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4V9.5z',
  youtube: 'M23.5 6.2a3 3 0 00-2.1-2.1C19.500 3.600 12 3.600 12 3.600s-7.500 0-9.400.5A3 3 0 00.5 6.200C0 8.100 0 12 0 12s0 3.900.5 5.800a3 3 0 002.100 2.100c1.900.5 9.400.5 9.400.5s7.500 0 9.400-.5a3 3 0 002.100-2.100c.5-1.900.5-5.800.5-5.800s0-3.900-.5-5.800zM9.600 15.600V8.400l6.200 3.600-6.200 3.600z',
  x: 'M18.200 2.300h3.300l-7.200 8.300L22.800 22h-6.700l-5.200-6.800L5 22H1.700l7.700-8.800L1.300 2.300h6.800l4.700 6.200 5.400-6.200zm-1.200 17.700h1.800L7.100 4.200H5.200L17 20z'
}

function iconFor(url = '') {
  const u = url.toLowerCase()
  if (u.includes('instagram')) return 'instagram'
  if (u.includes('facebook') || u.includes('fb.com')) return 'facebook'
  if (u.includes('linkedin')) return 'linkedin'
  if (u.includes('youtu')) return 'youtube'
  if (u.includes('twitter') || u.includes('x.com')) return 'x'
  return null
}

// theme: 'dark' (default: home, recent, collab, events) | 'plum' (About page)
export default function CineFooter({ theme = 'dark' }) {
  const { footer: f, nav } = useSiteContent()
  const links = nav.links.filter((l) => l.show && l.label && l.href)
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle | saving | done | error
  const [msg, setMsg] = useState('')

  const words = String(f.heading || '').replace(/\s+/g, ' ').trim().split(' ')
  const last = words.pop()
  const icon = iconFor(f.socialUrl)

  async function subscribe(e) {
    e.preventDefault()
    setState('saving')
    setMsg('')
    try {
      const res = await fetch('/api/v1/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'That did not go through. Try again.')
      setState('done')
      setMsg(data.emailed ? 'You are on the list — check your inbox.' : 'You are on the list.')
      setEmail('')
    } catch (err) {
      setState('error')
      setMsg(err.message)
    }
  }

  return (
    <footer className="cine-footer" data-theme={theme}>
      {/* accent band */}
      <div className="cine-cta">
        <h2>{words.join(' ')} <strong>{last}</strong></h2>
        <div className="cine-cta-links">
          {f.ctaPrimaryLabel && <Link href={f.ctaPrimaryHref || '/events'}>{f.ctaPrimaryLabel}</Link>}
          {f.ctaSecondaryLabel && <Link href={f.ctaSecondaryHref || '/collab'}>{f.ctaSecondaryLabel}</Link>}
        </div>
      </div>

      {/* light body */}
      <div className="cine-foot-body">
        <div className="cine-wrap cine-foot-grid">
          <div>
            <div className="cine-foot-top mb-8 flex items-center gap-5">
              {f.socialUrl && (
                <a href={f.socialUrl} target="_blank" rel="noopener noreferrer" aria-label={f.socialLabel || 'Social'} className="cine-social">
                  {icon ? (
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={ICONS[icon]} /></svg>
                  ) : (
                    <span className="cine-mono">{f.socialLabel} ↗</span>
                  )}
                </a>
              )}
              <a href="#top" className="cine-mono cine-social" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{f.backToTopLabel}</a>
            </div>
            <p className="cine-foot-small">{f.copyright}</p>
            <p className="cine-foot-small cine-foot-by mt-2">{f.presentedBy}</p>
          </div>

          <form onSubmit={subscribe} noValidate>
            <p className="cine-foot-sub mb-4 max-w-[30ch] text-[20px] leading-snug opacity-75">{f.subheading}</p>
            <div className="flex items-end gap-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={f.placeholder}
                aria-label="Email address"
                className="cine-input"
              />
              <button type="submit" disabled={state === 'saving'} className="cine-btn dark shrink-0">
                {state === 'saving' ? '…' : f.joinLabel}
              </button>
            </div>
            {msg && <p role="status" className="cine-mono mt-4" style={{ opacity: state === 'error' ? 1 : 0.7 }}>{msg}</p>}
          </form>

          <div className="cine-foot-cols">
            <div>
              <p className="cine-foot-head">{f.exploreHeading}</p>
              {links.map((l) => <Link key={l.href} href={l.href} className="cine-foot-link">{l.label}</Link>)}
              {(f.extraLinks || []).filter((l) => l.label && l.href).map((l, i) => <Link key={`x${i}`} href={l.href} className="cine-foot-link">{l.label}</Link>)}
            </div>
            <div>
              <p className="cine-foot-head">{f.accountHeading}</p>
              <Link href="/bookings" className="cine-foot-link">{nav.ticketsLabel}</Link>
              <Link href="/login" className="cine-foot-link">{nav.signInLabel}</Link>
            </div>
          </div>
        </div>

        {/* giant logo from /public/logo.svg, cropped to its ink so it spans the full width */}
        {f.showWordmark && (
          <Reveal from="up" duration={1.2} className="cine-wordmark">
            <div className="cine-logo-crop" role="img" aria-label={nav.brand}>
              <img src="/logo.svg" alt="" draggable={false} />
            </div>
          </Reveal>
        )}
      </div>
    </footer>
  )
}
