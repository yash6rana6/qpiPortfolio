import { Fragment } from 'react'

const ITEMS = ['Live Shows', 'Festivals', 'Esports Nights', 'Concerts', 'Seat Booking', 'Instant Tickets']

/** Thin cinematic ticker between Hero and Gallery (pure CSS, see .animate-marquee). */
export default function ServicesTicker() {
  const track = [...ITEMS, ...ITEMS]
  return (
    <div className="relative z-10 overflow-hidden whitespace-nowrap border-y border-white/10 bg-sand py-5" aria-hidden="true">
      <div className="animate-marquee flex w-max items-center gap-8" style={{ animationDuration: '36s' }}>
        {[0, 1].map((rep) => (
          <Fragment key={rep}>
            {track.map((item, i) => (
              <span key={`${rep}-${i}`} className="flex items-center gap-8">
                <span className={`label-caps ${i % 3 === 1 ? 'text-white' : 'text-white/30'}`}>{item}</span>
                <span className="text-xs text-logo-red">✦</span>
              </span>
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
