'use client'

import { useState } from 'react'


const PANELS = [
  { id: 1, title: 'Live Shows', text: 'From stage lights to the last encore, we run every night like it is our own.', src: '/team/cmd.webp' },
  { id: 2, title: 'Our Crew', text: 'A small team that cares about every seat, every ticket, every detail.', src: '/team/aryan.webp' },
  { id: 3, title: 'Backstage', text: 'The people you never see on stage, the reason the show goes on.', src: '/team/mandeep.webp' },
  { id: 4, title: 'Community', text: 'We grow with the city, the artists and the crowd that shows up.', src: '/team/robbin.webp' },
  { id: 5, title: 'Join Us', text: 'Got a can-do attitude? Come be part of what we are building next.', src: '/team/sumit.webp' }
]

// Active panel takes ~60% of the row: g / (g + (n - 1)) = 0.6  ->  g = 1.5 * (n - 1)
const GROW_ACTIVE = 1.5 * (PANELS.length - 1)

export default function LifeAtQpie() {
  const [active, setActive] = useState(null)

  return (
    <section className="relative z-10 bg-sand px-6 py-20 md:px-10 md:py-24">
      <div className="mx-auto max-w-[1800px]">
        <h2 className="font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-ink md:text-6xl">
          Life at <span className="text-coral">QPIE</span>
        </h2>
        <p className="mt-4 max-w-xl text-base text-ink/70 md:text-lg">
          We foster a culture where people with a can-do attitude can be a part of our growing team.
        </p>

        <div
          className="mt-10 flex h-[680px] flex-col gap-3 md:h-[85vh] md:min-h-[640px] md:flex-row md:gap-6"
          onMouseLeave={() => setActive(null)}
        >
          {PANELS.map((p, i) => {
            const isActive = active === i
            const isIdle = active === null
            return (
              <div
                key={p.id}
                tabIndex={0}
                role="button"
                aria-label={p.title}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(isActive ? null : i)}
                className="group relative min-h-0 min-w-0 basis-0 cursor-pointer overflow-hidden rounded-2xl bg-ink shadow-lg outline-none transition-[flex-grow] duration-700 ease-spring motion-reduce:transition-none"
                style={{ flexGrow: isIdle ? 1 : isActive ? GROW_ACTIVE : 1 }}
              >
                <img
                  src={p.src}
                  alt={p.title}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover object-top transition-all duration-700 ease-spring motion-reduce:transition-none ${
                    isActive ? 'scale-100 grayscale-0' : isIdle ? 'scale-110 grayscale-0' : 'scale-110 grayscale'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Title: vertical when squeezed (desktop), horizontal otherwise */}
                <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-4 md:p-5">
                  <h3
                    className={`font-display text-lg font-black uppercase tracking-wide text-white drop-shadow md:text-2xl ${
                      !isActive && !isIdle ? 'md:[writing-mode:vertical-rl] md:rotate-180 md:self-start' : ''
                    }`}
                  >
                    {p.title}
                  </h3>
                  <p
                    className={`overflow-hidden text-sm leading-snug text-white/85 transition-all duration-500 ${
                      isActive ? 'mt-2 max-h-24 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    {p.text}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}