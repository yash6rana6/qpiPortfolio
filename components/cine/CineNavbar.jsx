'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '../AuthProvider.jsx'
import { useSiteContent } from '../SiteContentProvider.jsx'

function ReelIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <circle cx="13" cy="13" r="11.5" />
      <circle cx="13" cy="13" r="2.2" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={13 + 6.2 * Math.cos((a * Math.PI) / 180)} cy={13 + 6.2 * Math.sin((a * Math.PI) / 180)} r="1.8" />
      ))}
    </svg>
  )
}

export default function CineNavbar() {
  const { nav } = useSiteContent()
  const links = nav.links.filter((l) => l.show && l.label && l.href)
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.7)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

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

  async function handleLogout() {
    setOpen(false)
    await logout()
    router.push('/')
    router.refresh()
  }

  return (
    <>
      <header className="cine-nav" data-solid={solid || open}>
        <Link href="/" className="cine-brand" aria-label={`${nav.brand} home`}>
          <ReelIcon /> {nav.brand}
        </Link>
        <nav className="cine-nav-links" aria-label="Primary">
          {links.slice(0, 5).map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </nav>
        <div className="cine-nav-right">
          {!loading && (
            <div className="cine-nav-auth">
              {user ? (
                <>
                  <Link href="/bookings">{nav.ticketsLabel}</Link>
                  {user.role === 'admin' && <Link href="/admin">Admin</Link>}
                  <button type="button" onClick={handleLogout}>{nav.signOutLabel}</button>
                </>
              ) : (
                <Link href="/login" className="cine-signin">{nav.signInLabel}</Link>
              )}
            </div>
          )}
          <button type="button" className="cine-menu-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? nav.closeLabel : nav.menuLabel}
          </button>
        </div>
      </header>

      <div className="cine-overlay" data-open={open} aria-hidden={!open}>
        <nav className="flex flex-col" style={{ fontFamily: 'var(--cine-serif)' }}>
          {links.map((l, i) => (
            <Link key={l.href} href={l.href} className="cine-big" tabIndex={open ? 0 : -1}>
              <span>0{i + 1}</span>
              {l.label}
            </Link>
          ))}
          {!loading && user && (
            <>
              <Link href="/bookings" className="cine-big" tabIndex={open ? 0 : -1}><span>→</span>{nav.ticketsLabel}</Link>
              {user.role === 'admin' && <Link href="/admin" className="cine-big" tabIndex={open ? 0 : -1}><span>→</span>Admin</Link>}
            </>
          )}
        </nav>
        <div className="cine-mono cine-overlay-foot mt-8 flex flex-wrap items-center justify-between gap-4">
          <Link href={nav.ctaHref || '/events'} className="cine-btn" tabIndex={open ? 0 : -1}>{nav.ctaLabel} ↗</Link>
          {!loading && (user ? (
            <button type="button" className="cine-mono" style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer' }} onClick={handleLogout}>{nav.signOutLabel}</button>
          ) : (
            <Link href="/login" className="cine-mono" tabIndex={open ? 0 : -1}>{nav.signInLabel}</Link>
          ))}
        </div>
      </div>
    </>
  )
}
