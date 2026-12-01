import Link from 'next/link'
import { formatDate } from '../../lib/utils.js'
import { optimizedImage } from '../../lib/media.js'

/** Taped (or pegged) polaroid for one event. `ev.placeholder` renders a blank "next story" frame. */
export default function Polaroid({ ev, rotate = 0, w = 220, hang = false, delay = 0 }) {
  const photo = ev.posterImage ? { backgroundImage: `url("${optimizedImage(ev.posterImage, 600)}")` } : undefined
  const body = (
    <>
      {hang ? <i className="scrap-peg" /> : <i className="scrap-tape" style={{ '--tr': `${rotate > 0 ? -4 : 4}deg` }} />}
      <div className={`scrap-pol-photo ${photo ? '' : 'empty'}`} style={photo}>
        {!photo && <span>{ev.placeholder ? 'Next story' : 'No photo'}</span>}
      </div>
      <p className="scrap-script scrap-pol-cap">{ev.title}</p>
      <p className="scrap-pol-meta">
        {[ev.date ? formatDate(ev.date, { day: 'numeric', month: 'short', year: 'numeric' }) : '', ev.city].filter(Boolean).join(' · ') || 'Coming soon'}
      </p>
    </>
  )
  const props = {
    className: `scrap-pol ${hang ? 'hang' : ''}`,
    style: { '--r': `${rotate}deg`, '--w': `${w}px`, '--d': `${delay}s` }
  }
  return ev.placeholder ? <div {...props}>{body}</div> : <Link href={`/events/${ev._id}`} draggable={false} {...props}>{body}</Link>
}

export const PLACEHOLDERS = [
  { _id: 'ph1', placeholder: true, title: 'Your next story' },
  { _id: 'ph2', placeholder: true, title: 'Lights, camera…' },
  { _id: 'ph3', placeholder: true, title: 'Save the date' }
]
