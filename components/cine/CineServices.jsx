import Reveal from '../ui/Reveal.jsx'

const ROWS = [
  ['Discover', 'Concerts, festivals and esports nights in your city — filter by city, date or search.'],
  ['Pick seats', 'A live seat map that updates in real time. Tap your seats or hit best available.'],
  ['Pay securely', 'Seats are held for you while you pay through Razorpay. No double bookings, ever.'],
  ['Walk in', 'Booking code, QR and PDF ticket land in your inbox the moment payment clears.']
]

// Decorative seat map: deterministic pattern (no randomness, so no hydration mismatch)
const SEAT_COLS = 17, SEAT_ROWS = 8, GAP = 28
function SeatMap() {
  const seats = []
  for (let r = 0; r < SEAT_ROWS; r++) {
    for (let c = 0; c < SEAT_COLS; c++) {
      if (c === 8) continue // centre aisle
      const v = (r * 31 + c * 17 + r * c * 7) % 10
      const state = v < 5 ? 'booked' : v === 8 ? 'pick' : 'free'
      seats.push({ x: 14 + c * GAP, y: 78 + r * GAP, state, key: `${r}-${c}`, d: ((r + c) % 7) * 0.35 })
    }
  }
  const W = 14 * 2 + (SEAT_COLS - 1) * GAP, H = 78 + (SEAT_ROWS - 1) * GAP + 22
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cine-seatmap" role="img" aria-label="Decorative seat map">
      <rect x="70" y="8" width={W - 140} height="30" rx="15" fill="none" stroke="currentColor" strokeWidth="1" />
      <text x={W / 2} y="28" textAnchor="middle" fontSize="11" letterSpacing="6" fontFamily="var(--cine-mono)" fill="currentColor">STAGE</text>
      {seats.map((s) => (
        <g key={s.key}>
          {s.state === 'pick' && <circle cx={s.x} cy={s.y} r="11" className="cine-seat-ring" style={{ animationDelay: `${s.d}s` }} />}
          <circle
            cx={s.x} cy={s.y} r="8"
            fill={s.state === 'free' ? 'none' : 'currentColor'}
            stroke="currentColor" strokeWidth="1"
            opacity={s.state === 'booked' ? 0.9 : 1}
          />
        </g>
      ))}
    </svg>
  )
}

export default function CineServices({ count = 0 }) {
  return (
    <section className="cine-paper cine-wrap py-24 md:py-36">
      <div className="mb-14 grid items-end gap-10 md:grid-cols-[1.1fr_1fr]">
        <h2 className="cine-h" style={{ fontSize: 'clamp(44px, 9vw, 130px)' }}>How<br />it works</h2>
        <div className="hidden md:block">
          <p className="cine-mono mb-5 flex justify-between opacity-60">
            <span>( 02 ) Live seat map</span>
            <span>{count ? `${count} ${count === 1 ? 'show' : 'shows'} live now` : 'Shows coming soon'}</span>
          </p>
          <SeatMap />
          <p className="cine-mono mt-4 flex gap-6 opacity-60">
            <span>● Booked</span><span>○ Free</span><span>◉ Your pick</span>
          </p>
        </div>
      </div>
      <Reveal stagger={0.1} from="up">
        {ROWS.map(([title, text], i) => (
          <div key={title} className="cine-row">
            <span className="cine-mono cine-num">0{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </Reveal>
    </section>
  )
}
