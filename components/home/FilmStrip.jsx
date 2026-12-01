'use client'

import { useEvents } from '../../lib/hooks.js'
import { posterBackground } from '../../lib/utils.js'

const SLATES = [
  { label: 'Scene 22', bg: '#FF2A85' },
  { label: 'Take 11', bg: '#00E5FF' },
  { label: 'Frame 07', bg: '#FFB627' },
  { label: 'Roll 03', bg: '#D6FF3F' },
  { label: 'Action!', bg: '#8B5CF6' },
  { label: 'Cut', bg: '#FF5A1F' }
]

/** A tilted strip of film that rolls forever: slate frames between event posters. */
export default function FilmStrip() {
  const { events } = useEvents({ limit: 6, slim: true })

  const frames = SLATES.flatMap((s, i) => {
    const e = events[i]
    return e ? [{ slate: s, key: `s${i}` }, { event: e, key: `e${i}` }] : [{ slate: s, key: `s${i}` }]
  })
  const loop = [...frames, ...frames]

  return (
    <section className="relative z-10 overflow-hidden bg-night py-16 md:py-24" aria-hidden="true">
      <div className="absolute inset-x-0 top-1/2 h-40 -translate-y-1/2 rotate-3 bg-prism opacity-30 blur-2xl" />
      <div className="film-strip relative -mx-6 rotate-[-3deg] shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
        <div className="marquee-track" style={{ animationDuration: '40s' }}>
          {loop.map((f, i) =>
            f.slate ? (
              <div
                key={f.key + i}
                className="mx-1.5 flex h-32 w-52 shrink-0 items-center justify-center rounded-[4px] md:h-44 md:w-72"
                style={{ background: f.slate.bg }}
              >
                <span className="font-serif text-4xl uppercase italic text-night md:text-5xl">{f.slate.label}</span>
              </div>
            ) : (
              <div
                key={f.key + i}
                className="relative mx-1.5 h-32 w-52 shrink-0 overflow-hidden rounded-[4px] bg-cover bg-center md:h-44 md:w-72"
                style={posterBackground(f.event.posterImage, 500)}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-night/80 to-transparent" />
                <span className="absolute bottom-2 left-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/90">
                  {f.event.title}
                </span>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  )
}
