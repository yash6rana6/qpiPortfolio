'use client'

const ITEMS = ['Live Shows', 'Concerts', 'Festivals', 'Esports Nights', 'Stand-up', 'Real-time Seats', 'Instant Tickets', 'Secure Payments']
const COLORS = ['#FF2A85', '#00E5FF', '#FFB627', '#D6FF3F', '#8B5CF6', '#FF5A1F']

function Star({ color }) {
  return (
    <svg viewBox="0 0 24 24" className="spin-slow mx-6 h-6 w-6 shrink-0 md:mx-10 md:h-9 md:w-9" aria-hidden="true">
      <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill={color} />
    </svg>
  )
}

/** Two counter-scrolling bands: big serif service names, then a tilted colour ribbon. */
export default function ServiceMarquee() {
  const loop = [...ITEMS, ...ITEMS]

  return (
    <section className="relative z-10 overflow-hidden bg-night py-10 md:py-14" aria-label="What we do">
      <div className="marquee-pause border-y border-white/10 py-5 md:py-7">
        <div className="marquee-track">
          {loop.map((item, i) => (
            <span key={i} className="flex items-center">
              <span
                className={`whitespace-nowrap font-serif text-5xl leading-none md:text-8xl ${i % 2 ? 'italic' : 'text-white'}`}
                style={i % 2 ? { color: COLORS[i % COLORS.length] } : undefined}
              >
                {item}
              </span>
              <Star color={COLORS[(i + 2) % COLORS.length]} />
            </span>
          ))}
        </div>
      </div>

      <div className="relative -mx-4 mt-8 -rotate-2 bg-prism py-3 md:mt-10 md:py-4">
        <div className="marquee-track reverse fast">
          {loop.map((item, i) => (
            <span key={i} className="flex items-center whitespace-nowrap font-mono text-sm font-semibold uppercase tracking-[0.3em] text-night md:text-base">
              {item}
              <span className="mx-6 md:mx-10">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
