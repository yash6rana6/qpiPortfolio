import mongoose from 'mongoose'
import User from '../models/User'

const STATUSES = ['created', 'processing', 'paid', 'expired', 'failed', 'refunding', 'refunded']
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Query-string filters shared by the bookings list and the CSV export. */
export async function bookingFilterFrom(searchParams) {
  const filter = {}

  const event = searchParams.get('event')
  if (event && mongoose.isValidObjectId(event)) filter.event = event

  const status = searchParams.get('status')
  if (status === 'active') filter.status = { $in: ['paid', 'refunded', 'failed', 'refunding'] } // hides abandoned checkouts
  else if (STATUSES.includes(status)) filter.status = status

  const checked = searchParams.get('checkedIn')
  if (checked === 'yes') filter.checkedIn = true
  if (checked === 'no') filter.checkedIn = { $ne: true }

  // The date pickers send India dates (YYYY-MM-DD). Read them as whole days in IST, not UTC
  // (otherwise bookings made between midnight and 5:30 AM land on the wrong day).
  const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null)
  const from = day(searchParams.get('from'))
  const to = day(searchParams.get('to'))
  if (from || to) {
    filter.createdAt = {}
    if (from) filter.createdAt.$gte = new Date(`${from}T00:00:00.000+05:30`)
    if (to) filter.createdAt.$lte = new Date(`${to}T23:59:59.999+05:30`)
  }

  const q = (searchParams.get('q') || '').trim().slice(0, 60)
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i')
    const users = await User.find({ $or: [{ name: rx }, { email: rx }] }).select('_id').limit(200).lean()
    filter.$or = [{ bookingCode: rx }, { user: { $in: users.map((u) => u._id) } }]
  }

  return filter
}
