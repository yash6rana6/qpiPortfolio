const FALLBACK = ['Scene 22', 'Take 11', 'Frame 08', 'Roll 04', 'Cut 17', 'Scene 09']

export default function CineStrip({ events = [] }) {
  const labels = events.length
    ? events.slice(0, 8).map((e, i) => `Scene ${String(i + 1).padStart(2, '0')} · ${e.title}`)
    : FALLBACK
  const track = [...labels, ...labels, ...labels]
  return (
    <div className="cine-strip" aria-hidden="true">
      <div className="cine-strip-track">
        {track.map((t, i) => (
          <div key={i} className={`cine-frame ${i % 2 ? 'shade' : ''}`}>
            {i % 3 === 1 && <i />}
            <span className="truncate">{t}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
