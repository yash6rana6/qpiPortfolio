'use client'

import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'

// Words with a colour get lit in that colour; the rest go white.
const COPY = [
  ['QPIE', '#FF2A85'],
  ['Digital', '#FF2A85'],
  'is the professional identity & event management layer for',
  ['organizers,', '#00E5FF'],
  ['venues', '#FFB627'],
  'and',
  ['artists', '#D6FF3F'],
  '— powering public presences and seamless booking destinations, one full house at a time.'
]

const WORDS = COPY.flatMap((part) =>
  Array.isArray(part) ? [{ w: part[0], c: part[1] }] : part.split(' ').map((w) => ({ w, c: null }))
)

export default function IntroReveal() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const words = sectionRef.current?.querySelectorAll('.reveal-word')
    if (!words?.length) return
    if (prefersReducedMotion()) {
      words.forEach((w) => (w.style.opacity = '1'))
      return
    }
    const ctx = gsap.context(() => {
      gsap.to(words, {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%', end: 'bottom 55%', scrub: true }
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} className="relative z-10 overflow-hidden bg-night px-6 py-28 text-white md:px-16 md:py-40">
      <div className="aurora right-[-10%] top-10 h-72 w-72 bg-pop-violet opacity-30" />
      <div className="relative mx-auto max-w-6xl">
        <p className="mb-10 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/50">
          <span className="text-pop-cyan">( 01 )</span> Who we are
          <span className="h-px w-16 bg-white/20" />
        </p>
        <p className="font-serif text-[2.4rem] leading-[1.08] md:text-7xl md:leading-[1.05]">
          {WORDS.map(({ w, c }, i) => (
            <span key={i} className={`reveal-word ${c ? 'italic' : ''}`} style={c ? { color: c } : undefined}>
              {w}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
