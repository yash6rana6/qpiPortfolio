'use client'

import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'

/** Statement whose words light up one by one as you scroll past. */
export default function CineIntro({ text, label = 'About' }) {
  const root = useRef(null)
  const words = String(text || '').split(/\s+/).filter(Boolean)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.to('.cine-word', {
        opacity: 1, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'bottom 55%', scrub: true }
      })
    }, root)
    return () => ctx.revert()
  }, [text])

  return (
    <section ref={root} className="cine-dark cine-wrap py-28 md:py-40">
      <p className="cine-mono mb-8 opacity-60">( 01 ) {label}</p>
      <p className="cine-intro-text cine-h" style={{ textTransform: 'none', lineHeight: 1.12 }}>
        {words.map((w, i) => (
          <span key={i} className="cine-word">{w} </span>
        ))}
      </p>
    </section>
  )
}
