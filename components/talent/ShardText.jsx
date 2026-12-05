// A word cut into glass pieces that fly in and lock together (pure CSS animation).
const PIECES = [
  ['0 0, 24% 0, 19% 58%, 0 47%', -60, -45, -14],
  ['24% 0, 52% 0, 45% 49%, 19% 58%', -15, -80, 9],
  ['52% 0, 74% 0, 79% 55%, 45% 49%', 25, -60, -8],
  ['74% 0, 100% 0, 100% 44%, 79% 55%', 70, -35, 15],
  ['0 47%, 19% 58%, 28% 100%, 0 100%', -75, 40, 11],
  ['19% 58%, 45% 49%, 55% 100%, 28% 100%', -20, 70, -10],
  ['45% 49%, 79% 55%, 73% 100%, 55% 100%', 30, 85, 12],
  ['79% 55%, 100% 44%, 100% 100%, 73% 100%', 80, 50, -13]
]

export default function ShardText({ children, delay = 0, className = '' }) {
  return (
    <span className={`shatter-word ${className}`}>
      <span className="shatter-word-size">{children}</span>
      {PIECES.map(([clip, x, y, r], i) => (
        <span
          key={clip}
          aria-hidden="true"
          className="shatter-piece"
          style={{ clipPath: `polygon(${clip})`, '--x': `${x}px`, '--y': `${y}px`, '--r': `${r}deg`, animationDelay: `${delay + i * 0.035}s` }}
        >
          {children}
        </span>
      ))}
    </span>
  )
}
