'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'
import { useSiteContent } from '../SiteContentProvider.jsx'

/** Last word before the footer: a big statement over drifting colour. */
export default function ClosingCall() {
  const { nav } = useSiteContent()
  const ref = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-close-line] > span', {
        yPercent: 110,
        duration: 1.2,
        ease: 'power4.out',
        stagger: 0.12,
        scrollTrigger: { trigger: ref.current, start: 'top 70%' }
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="grain relative z-10 overflow-hidden bg-night px-6 py-32 text-center text-white md:py-48">
      <div className="aurora animate-drift-a left-[5%] top-[10%] h-[28rem] w-[28rem] bg-pop-pink opacity-60" />
      <div className="aurora animate-drift-b right-[5%] top-[20%] h-[26rem] w-[26rem] bg-pop-cyan opacity-50" />
      <div className="aurora animate-drift-c bottom-[-10%] left-1/3 h-[24rem] w-[24rem] bg-pop-mango opacity-50" />
      <div className="aurora animate-drift-a bottom-0 right-1/4 h-72 w-72 bg-pop-violet opacity-60" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60">( Final scene )</p>
        <h2 className="font-serif text-6xl leading-[0.92] md:text-[8.5rem]">
          <span data-close-line className="block overflow-hidden pb-2">
            <span className="block">Every night</span>
          </span>
          <span data-close-line className="block overflow-hidden pb-2">
            <span className="block">deserves a</span>
          </span>
          <span data-close-line className="block overflow-hidden pb-4">
            <span className="text-prism block italic">full house.</span>
          </span>
        </h2>
        <p className="mx-auto mt-8 max-w-md text-white/70">Grab your seat before the lights go down.</p>
        <Link
          href={nav.ctaHref || '/events'}
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-night transition-all duration-500 hover:-translate-y-1 hover:bg-prism"
        >
          {nav.ctaLabel || 'Book a show'} ↗
        </Link>
      </div>
    </section>
  )
}
