import mongoose from 'mongoose'
import { connectDB } from '../../../../../lib/mongodb'
import Booking from '../../../../../models/Booking'
import { requireAdmin } from '../../../../../lib/auth'
import { ok, fail, readJson, requireFields } from '../../../../../lib/api'

export const dynamic = 'force-dynamic'

// Entries used so far. Bookings checked in before per-seat counting existed have checkedIn=true but
// no counter: treat those as fully used.
const USED = { $ifNull: ['$checkedInCount', { $cond: ['$checkedIn', '$seats', 0] }] }
const usedOf = (b) => b.checkedInCount ?? (b.checkedIn ? b.seats : 0)

const view = (b) => ({
  bookingCode: b.bookingCode,
  eventTitle: b.event?.title,
  holder: b.user?.name,
  seats: b.seatNumbers?.length ? b.seatNumbers.join(', ') : `${b.seats} ticket${b.seats > 1 ? 's' : ''}`,
  entriesUsed: usedOf(b),
  entriesTotal: b.seats,
  checkedInAt: b.checkedInAt
})

/**
 * Check-in. Body: { code, eventId? }.  Always answers 200 with a `result` the scanner can show:
 *   ok | already | wrong_event | not_valid | invalid
 * Each scan admits ONE person: a booking for 4 seats can be scanned 4 times (friends arriving
 * separately). The counter is bumped by ONE atomic update that only matches while entries are left,
 * so two gates scanning the last entry at the same moment can never both get "ok".
 */
export async function POST(request) {
  try {
    const admin = await requireAdmin()
    await connectDB()

    const body = await readJson(request)
    requireFields(body, ['code'])
    const code = String(body.code).trim().toUpperCase().slice(0, 32)
    const eventId = mongoose.isValidObjectId(body.eventId) ? String(body.eventId) : null

    const match = { bookingCode: code, status: 'paid', $expr: { $lt: [USED, '$seats'] } }
    if (eventId) match.event = eventId

    const hit = await Booking.findOneAndUpdate(
      match,
      // Pipeline update so a legacy booking (no counter yet) starts from its real value.
      [
        {
          $set: {
            checkedInCount: { $add: [USED, 1] },
            checkedIn: true,
            checkedInAt: '$$NOW',
            checkedInBy: new mongoose.Types.ObjectId(admin.sub)
          }
        }
      ],
      { new: true }
    )
      .populate('event', 'title')
      .populate('user', 'name')
      .lean()

    if (hit) {
      if (!hit.event?._id) return ok({ result: 'ok', ...view(hit), stats: null }) // event was deleted: nothing to count
      const [inside, total] = await Promise.all([
        Booking.aggregate([
          { $match: { event: hit.event._id, status: 'paid', checkedIn: true } },
          { $group: { _id: null, n: { $sum: USED } } }
        ]),
        Booking.aggregate([
          { $match: { event: hit.event._id, status: 'paid' } },
          { $group: { _id: null, n: { $sum: '$seats' } } }
        ])
      ])
      return ok({ result: 'ok', ...view(hit), stats: { checkedIn: inside[0]?.n || 0, total: total[0]?.n || 0 } })
    }

    // Not admitted: work out why, so the gate staff see a useful message.
    const b = await Booking.findOne({ bookingCode: code }).populate('event', 'title').populate('user', 'name').lean()
    if (!b) return ok({ result: 'invalid', bookingCode: code })
    if (b.status !== 'paid') return ok({ result: 'not_valid', status: b.status, ...view(b) })
    if (eventId && String(b.event?._id) !== eventId) return ok({ result: 'wrong_event', ...view(b) })
    return ok({ result: 'already', ...view(b) })
  } catch (err) {
    return fail(err)
  }
}
