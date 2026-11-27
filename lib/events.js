// A show never counts as "live" for longer than this after it starts, even if its end date is set
// further out by mistake (e.g. a wrong month typed in the admin form). Long enough for a multi-day festival.
export const MAX_LIVE_DAYS = 7
const MAX_LIVE_MS = MAX_LIVE_DAYS * 24 * 60 * 60 * 1000

/** 'live' | 'upcoming' | 'past' — live = started and not yet ended (endDate, else end of that day; never > MAX_LIVE_DAYS). */
export function eventPhase(event, now = Date.now()) {
  if (!event?.date) return 'upcoming'
  const start = new Date(event.date).getTime()
  if (Number.isNaN(start)) return 'upcoming'
  if (start > now) return 'upcoming'

  let end
  if (event.endDate) {
    end = new Date(event.endDate).getTime()
    if (Number.isNaN(end)) end = start
    end = Math.min(end, start + MAX_LIVE_MS)
  } else {
    const d = new Date(start)
    d.setHours(23, 59, 59, 999)
    end = d.getTime()
  }
  return now <= end ? 'live' : 'past'
}

export const normalizeCity = (c) => String(c || '').trim().toLowerCase()

/** Unique city names (display casing of first occurrence), sorted. */
export function citiesOf(events) {
  const seen = new Map()
  for (const e of events) {
    const key = normalizeCity(e.city)
    if (key && !seen.has(key)) seen.set(key, String(e.city).trim())
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b))
}

export function matchesSearch(event, query) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [event.title, event.venue, event.city, event.category].some((v) => String(v || '').toLowerCase().includes(q))
}
