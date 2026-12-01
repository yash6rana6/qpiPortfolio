'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'
import { useSiteContent } from '../SiteContentProvider.jsx'
import { pad } from '../../lib/utils.js'

const TINTS = ['#FF2A85', '#00E5FF', '#FFB627', '#8B5CF6', '#D6FF3F', '#FF5A1F']

/** "Life at QPIE" on a paper-coloured section: panels that open up on hover, colour-tinted when closed. */
export default function LifeReel() {
  const { home } = useSiteContent()
  const panels = (home.lifePanels || []).filter((p) => p.title || p.image).slice(0, 6)
  const [active, setActive] = useState(null)
  const sectionRef = useRef(null)

  // Active panel takes ~60% of the row: g / (g + (n - 1)) = 0.6  ->  g = 1.5 * (n - 1)
  const grow = 1.5 * Math.max(1, panels.length - 1)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-life-panel]', {
        y: 80,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 65%' }
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [panels.length])

  if (!panels.length) return null

  return (
    <section ref={sectionRef} className="relative z-10 px-6 py-24 text-night md:px-12 md:py-32" style={{ background: home.lifeBg || '#F4F1EA' }}>
      <div className="mx-auto max-w-[1800px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-night/50">
              <span className="text-pop-pink">( 04 )</span> Behind the scenes
              <span className="h-px w-16 bg-night/20" />
            </p>
            <h2 className="font-serif text-6xl leading-[0.9] md:text-[8rem]">
              {home.lifeTitleA}{' '}
              <span className="italic" style={{ color: '#FF2A85' }}>
                {home.lifeTitleB}
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-night/70 md:text-lg">{home.lifeText}</p>
        </div>

        <div className="mt-14 flex h-[720px] flex-col gap-3 md:h-[80vh] md:min-h-[620px] md:flex-row md:gap-4" onMouseLeave={() => setActive(null)}>
          {panels.map((p, i) => {
            const isActive = active === i
            const isIdle = active === null
            const tint = TINTS[i % TINTS.length]
            return (
              <div
                key={i}
                data-life-panel
                tabIndex={0}
                role="button"
                aria-label={p.title}
                aria-expanded={isActive}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(isActive ? null : i)}
                className="group relative min-h-0 min-w-0 basis-0 cursor-pointer overflow-hidden rounded-[22px] bg-night outline-none ring-offset-4 transition-[flex-grow] duration-700 ease-spring focus-visible:ring-2 focus-visible:ring-night motion-reduce:transition-none"
                style={{ flexGrow: isIdle || !isActive ? 1 : grow }}
              >
                {p.image && (
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover object-top grayscale transition-all duration-700 ease-spring ${
                      isActive ? 'scale-100 grayscale-0' : 'scale-110'
                    }`}
                  />
                )}
                {/* duotone tint while closed */}
                <div
                  className={`absolute inset-0 mix-blend-multiply transition-opacity duration-700 ${isActive ? 'opacity-0' : 'opacity-75'}`}
                  style={{ background: tint }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/10 to-transparent" />

                <span className="absolute left-4 top-4 font-mono text-[11px] tracking-[0.2em] text-white/80">{pad(i + 1)}</span>

                <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-4 md:p-6">
                  <h3
                    className={`font-serif text-2xl leading-none text-white md:text-4xl ${
                      !isActive && !isIdle ? 'md:rotate-180 md:self-start md:[writing-mode:vertical-rl]' : ''
                    } ${isActive ? 'italic' : ''}`}
                  >
                    {p.title}
                  </h3>
                  <p
                    className={`overflow-hidden text-sm leading-snug text-white/85 transition-all duration-500 ${
                      isActive ? 'mt-3 max-h-24 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    {p.text}
                  </p>
                  <span
                    className={`mt-4 h-[3px] rounded-full transition-all duration-700 ease-spring ${isActive ? 'w-24' : 'w-0'}`}
                    style={{ background: tint }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
