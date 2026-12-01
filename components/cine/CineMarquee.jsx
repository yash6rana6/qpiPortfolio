export default function CineMarquee({ items = [] }) {
  const base = items.length ? items : ['Live shows', 'Real-time seats', 'Secure payments', 'Instant booking codes']
  const track = [...base, ...base, ...base, ...base]
  return (
    <div className="cine-marquee" aria-hidden="true">
      <div className="cine-marquee-track">
        {track.map((t, i) => (
          <span key={i} className="flex items-center gap-9">
            <span className={i % 3 === 1 ? '' : 'dim'}>{t}</span>
            <span className="star">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
