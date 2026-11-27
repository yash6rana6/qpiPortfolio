import { connectDB } from './mongodb'
import Booking from '../models/Booking'
import BookedSeat from '../models/BookedSeat'
import Event from '../models/Event'
import { ApiError } from './api'
import { razorpay } from './razorpay'
import { enqueue } from './queue'
import { bustCache } from './redis'
import { unmarkSeatsBooked } from './seatStore'
import { refundQuote, toPaise } from './refundPolicy'

const RETRY = { attempts: 6, backoff: { type: 'exponential', delay: 5000 } }

async function loadForRefund(bookingId, by, userId) {
  const filter = { _id: bookingId }
  if (by === 'user') filter.user = userId // a customer can only ever touch their own booking
  const booking = await Booking.findOne(filter)
  if (!booking) throw new ApiError(404, 'Booking not found')
  const event = await Event.findById(booking.event).select('date totalSeats title').lean()
  return { booking, event }
}

/** What would a cancellation refund right now? (customer policy, or 100% for an admin) */
export async function quoteFor({ bookingId, by, userId }) {
  await connectDB()
  const { booking, event } = await loadForRefund(bookingId, by, userId)
  if (by === 'admin') {
    const ok = booking.status === 'paid'
    return {
      allowed: ok,
      percent: ok ? 100 : 0,
      refundAmount: ok ? booking.amount : 0,
      reason: ok ? undefined : 'Only confirmed (paid) bookings can be refunded.',
      hoursLeft: null
    }
  }
  return refundQuote(booking, event)
}


export async function cancelAndRefund({ bookingId, by, userId }) {
  await connectDB()
  const { booking, event } = await loadForRefund(bookingId, by, userId)

  const quote =
    by === 'admin'
      ? { allowed: booking.status === 'paid', percent: 100, refundAmount: booking.amount, reason: 'Only confirmed (paid) bookings can be refunded.' }
      : refundQuote(booking, event)
  if (!quote.allowed) throw new ApiError(409, quote.reason || 'This booking cannot be cancelled', { code: 'NOT_REFUNDABLE' })
  if (!booking.razorpayPaymentId) throw new ApiError(409, 'No payment is recorded for this booking')

  // The amount + who cancelled are stored with the claim, so a later reconcile job can finish the
  // refund exactly as it was started (see reconcileRefund).
  const claimFilter = { _id: booking._id, status: 'paid' }
  if (by === 'user') claimFilter.checkedIn = { $ne: true }
  const claimed = await Booking.findOneAndUpdate(
    claimFilter,
    { $set: { status: 'refunding', refundAmount: quote.refundAmount, cancelledBy: by } },
    { new: true }
  )
  if (!claimed) throw new ApiError(409, 'This booking was just changed (already cancelled or used). Refresh and check again.')

  let refundId
  try {
    // Never refund twice: if an earlier attempt already reached Razorpay (e.g. it timed out on our
    // side after Razorpay processed it), reuse that refund instead of creating another one.
    const existing = await findExistingRefund(claimed)
    if (existing) {
      refundId = existing.id
    } else {
      const r = await razorpay().payments.refund(claimed.razorpayPaymentId, {
        amount: toPaise(quote.refundAmount),
        receipt: refundReceipt(claimed),
        notes: { reason: `${by}_cancel`, bookingId: String(claimed._id), percent: String(quote.percent) }
      })
      refundId = r.id
    }
  } catch (err) {
    const msg = err?.error?.description || err?.message || ''
    if (!/fully refunded/i.test(msg)) {
      console.error('[refund] razorpay call failed', String(claimed._id), msg)
      return handleUncertainRefund(claimed)
    }
    // Razorpay says it is already fully refunded (e.g. done from their dashboard): finish our side.
  }

  const done = await finishRefund(claimed, refundId)
  return {
    status: done.status,
    bookingId: done._id,
    refundAmount: done.refundAmount,
    refundId: done.refundId || null,
    percent: quote.percent
  }
}

const refundReceipt = (booking) => `rf_${booking._id}`

/** A refund on this payment that WE created for this booking (matched by receipt or notes). */
async function findExistingRefund(booking) {
  const res = await razorpay().payments.fetchMultipleRefund(booking.razorpayPaymentId, { count: 100 })
  const id = String(booking._id)
  return (res?.items || []).find(
    (r) => r.status !== 'failed' && (r.receipt === refundReceipt(booking) || r.notes?.bookingId === id)
  )
}

/**
 * The refund call failed and we can't tell whether Razorpay processed it (a timeout can still have
 * gone through). Ask Razorpay: refund found -> finish; definitely none -> back to paid so the user can
 * retry; can't tell (Razorpay unreachable) -> stay "refunding" and let the worker decide later.
 */
async function handleUncertainRefund(claimed) {
  let existing
  try {
    existing = await findExistingRefund(claimed)
  } catch (err) {
    console.error('[refund] could not check existing refunds', String(claimed._id), err?.message)
    await enqueue('reconcile-refund', { bookingId: String(claimed._id) }, { jobId: `reconcile-refund-${claimed._id}`, delay: 60_000, ...RETRY })
    throw new ApiError(
      502,
      'Your cancellation is being processed. We could not confirm the refund just now; it will be completed automatically — check back in a few minutes.'
    )
  }

  if (existing) {
    const done = await finishRefund(claimed, existing.id)
    return { status: done.status, bookingId: done._id, refundAmount: done.refundAmount, refundId: done.refundId || null }
  }

  await Booking.updateOne(
    { _id: claimed._id, status: 'refunding' },
    { $set: { status: 'paid' }, $unset: { refundAmount: '', cancelledBy: '' } }
  )
  throw new ApiError(502, 'The refund could not be processed right now. Nothing was changed — please try again shortly.')
}

/** Marks the booking refunded, puts the seats back on sale and emails the customer. */
async function finishRefund(booking, refundId) {
  const done = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'refunding' },
    { $set: { status: 'refunded', refundId, cancelledAt: new Date() } },
    { new: true }
  )
  if (!done) return Booking.findById(booking._id) // someone else (the reconcile job) finished it

  await releaseSoldSeats(done)
  await enqueue('refund-email', { bookingId: String(done._id) }, { jobId: `refund-email-${done._id}`, ...RETRY })
  return done
}

/**
 * Worker job for a booking left in "refunding" (see handleUncertainRefund). Throws while Razorpay is
 * unreachable so the queue retries with backoff.
 */
export async function reconcileRefund({ bookingId }) {
  await connectDB()
  const booking = await Booking.findOne({ _id: bookingId, status: 'refunding' })
  if (!booking) return 'nothing-to-do'

  const existing = await findExistingRefund(booking)
  if (existing) {
    await finishRefund(booking, existing.id)
    return 'finished'
  }
  await Booking.updateOne(
    { _id: booking._id, status: 'refunding' },
    { $set: { status: 'paid' }, $unset: { refundAmount: '', cancelledBy: '' } }
  )
  return 'reverted'
}

/** Seats of a cancelled booking go back on sale: MongoDB (truth), the counter, then the Redis mirror. */
async function releaseSoldSeats(booking) {
  const named = booking.seatNumbers?.length > 0
  const count = named ? booking.seatNumbers.length : booking.seats

  if (named) await BookedSeat.deleteMany({ booking: booking._id })

  const shouldRestore = named
    ? (await Booking.updateOne({ _id: booking._id, seatsCounted: true }, { $set: { seatsCounted: false } })).modifiedCount > 0
    : true
  if (shouldRestore) {
    await Event.updateOne({ _id: booking.event }, [
      { $set: { availableSeats: { $min: ['$totalSeats', { $add: ['$availableSeats', count] }] } } }
    ])
    await bustCache()
  }

  if (named) {
    try {
      await unmarkSeatsBooked(String(booking.event), booking.seatNumbers)
    } catch {
      await enqueue(
        'sync-unbooked',
        { eventId: String(booking.event), seatIds: booking.seatNumbers },
        { attempts: 10, backoff: { type: 'exponential', delay: 2000 } }
      )
    }
  }
}
