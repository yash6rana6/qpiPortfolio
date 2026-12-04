'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../components/AuthProvider.jsx'
import Suggestions from '../../components/Suggestions.jsx'
import { useSiteContent } from '../../components/SiteContentProvider.jsx'
import PageShell from '../../components/ui/PageShell.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'

const STATUS_STYLE = {
  paid: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 shadow-sm',
  created: 'border-amber-500/30 bg-amber-500/10 text-amber-700 shadow-sm',
  processing: 'border-sky-500/30 bg-sky-500/10 text-sky-700 shadow-sm',
  refunded: 'border-line/30 bg-fg/10 text-fg/70 shadow-sm',
  refunding: 'border-sky-500/30 bg-sky-500/10 text-sky-700 shadow-sm',
  failed: 'border-coral/40 bg-coral/10 text-coral-deep shadow-sm'
}

const STATUS_LABEL = {
  paid: 'CONFIRMED',
  created: 'PAYMENT PENDING',
  processing: 'PROCESSING',
  refunded: 'REFUNDED',
  refunding: 'REFUNDING',
  failed: 'PAYMENT FAILED'
}

const PAGE_SIZE = 10

/** One page of my bookings (newest first) plus how many I have in total. */
async function fetchPage(page) {
  const res = await fetch(`/api/v1/bookings?limit=${PAGE_SIZE}&page=${page}`, { cache: 'no-store' })
  if (!res.ok) throw new Error('Could not load your tickets. Try again.')
  const data = await res.json()
  return { items: Array.isArray(data) ? data : [], total: Number(res.headers.get('X-Total-Count')) || 0 }
}

export default function BookingsPage() {
  const { user, loading: authLoading } = useAuth()
  const { bookingpages: bp } = useSiteContent()
  const router = useRouter()

  const [bookings, setBookings] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [cancelling, setCancelling] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.replace('/login?next=/bookings')
      return
    }

    fetchPage(1)
      .then(({ items, total: count }) => {
        setBookings(items)
        setTotal(count)
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [user, authLoading, router])

  async function loadMore() {
    setLoadingMore(true)
    try {
      const next = page + 1
      const { items, total: count } = await fetchPage(next)
      // A booking made meanwhile shifts the pages by one, so skip anything already on screen.
      setBookings((list) => {
        const seen = new Set(list.map((b) => b._id))
        return [...list, ...items.filter((b) => !seen.has(b._id))]
      })
      setTotal(count)
      setPage(next)
    } catch (err) {
      setNotice(err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  if (authLoading || !user) {
    return <main className="min-h-screen bg-page" />
  }

  async function cancelBooking(booking) {
    setNotice('')
    setCancelling(booking._id)
    try {
      const prev = await fetch(`/api/v1/bookings/${booking._id}/cancel`, { cache: 'no-store' })
      const quote = await prev.json()
      if (!prev.ok) throw new Error(quote.error || 'Could not check this booking')
      if (!quote.allowed) {
        setNotice(`${quote.reason} Refund policy: ${quote.policy}`)
        return
      }
      const sure = window.confirm(
        `Cancel this booking and get ₹${quote.refundAmount} back (${quote.percent}% refund)?\n\nRefund policy: ${quote.policy}\n\nThis cannot be undone.`
      )
      if (!sure) return

      const res = await fetch(`/api/v1/bookings/${booking._id}/cancel`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Cancellation failed')

      setBookings((list) =>
        list.map((b) => (b._id === booking._id ? { ...b, status: 'refunded', refundAmount: data.refundAmount, cancelledBy: 'user' } : b))
      )
      setNotice(`Booking cancelled. ₹${data.refundAmount} is being refunded to your original payment method (usually 5–7 working days).`)
    } catch (err) {
      setNotice(err.message)
    } finally {
      setCancelling(null)
    }
  }

  const lastPaid = bookings.find((b) => b.status === 'paid')

  return (
    <PageShell tone="solid">
      <div className="mx-auto max-w-4xl px-6 pb-20 md:px-8">
        <PageHeader
          title="My tickets"
          subtitle={<>Passes registered to <span className="font-semibold text-fg">{user.email}</span></>}
          right={
            <span className="rounded-full border border-coral-deep/30 bg-coral/10 px-3 py-1 font-mono text-xs font-bold tracking-widest text-coral-deep">
              QPIE TICKET PASS
            </span>
          }
        />

        {notice && (
          <p role="status" className="mt-6 border border-sky-500/30 bg-sky-500/10 p-3 text-sm font-semibold text-sky-700">
            {notice}
          </p>
        )}

        <div className="mt-10 space-y-8">
          {loading && (
            <p className="text-sm font-medium tracking-wide text-fg/60">{bp.ticketsLoadingText}</p>
          )}

          {!loading && bookings.length === 0 && (
            <div className="border-2 border-dashed border-line/15 bg-white/60 p-12 text-center backdrop-blur-xl shadow-lg shadow-fg/10">
              <p className="text-sm font-medium text-fg/60">{bp.ticketsEmptyText}</p>
              <Link
                href="/events"
                className="mt-6 inline-block bg-coral-deep px-8 py-3 text-xs font-black uppercase tracking-widest text-white shadow-md shadow-fg/10 transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {bp.ticketsEmptyButton}
              </Link>
            </div>
          )}

          {bookings.map((booking) => (
            <article
              key={booking._id}
              className="group relative border border-white/80 bg-white/70 shadow-[0_12px_40px_-15px_rgba(15,23,42,0.08)] backdrop-blur-2xl transition-all duration-200 hover:shadow-[0_20px_50px_-15px_rgba(15,23,42,0.14)] hover:bg-white/85"
            >
              {/* Colorful vibrant gradient bar at very top edge */}
              <div className="h-1.5 w-full bg-coral" />

              <div className="p-7 md:p-8">
                {/* Main Event Info */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-xl">
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-plum">
                      Admit Pass
                    </span>
                    <h2 className="mt-1 text-2xl font-black uppercase tracking-tight text-fg group-hover:text-coral-deep transition-colors">
                      {booking.event?.title || 'Event removed'}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-fg/60">
                      📍 {booking.event?.venue}
                    </p>
                  </div>

                  <span
                    className={`border px-3 py-1 text-[11px] font-black tracking-widest uppercase backdrop-blur-md ${
                      STATUS_STYLE[booking.status] || STATUS_STYLE.created
                    }`}
                  >
                    {STATUS_LABEL[booking.status] || booking.status}
                  </span>
                </div>

                {/* Perforated Ticket Stub Divider */}
                <div className="relative my-6 -mx-7 md:-mx-8 border-t-2 border-dashed border-line/15">
                  {/* Left Ticket Notch */}
                  <div className="absolute -left-3.5 -top-3.5 h-7 w-7 bg-page border-r border-line/15" />
                  {/* Right Ticket Notch */}
                  <div className="absolute -right-3.5 -top-3.5 h-7 w-7 bg-page border-l border-line/15" />
                </div>

                {/* Bottom Stub / Meta details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-fg/45">
                      Seats
                    </span>
                    <span className="text-sm font-extrabold uppercase text-fg">
                      {booking.seatNumbers?.length
                        ? booking.seatNumbers.join(', ')
                        : `${booking.seats} SEAT${booking.seats > 1 ? 'S' : ''}`}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-fg/45">
                      Amount Paid
                    </span>
                    <span className="text-sm font-extrabold text-emerald-600 font-mono">
                      ₹{booking.amount}
                    </span>
                  </div>

                  <div className="col-span-2 md:text-right">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-fg/45">
                      Ticket Code
                    </span>
                    <span className="font-mono text-xl font-black tracking-[0.25em] text-coral-deep drop-shadow-sm">
                      {booking.bookingCode || 'N/A'}
                    </span>
                  </div>
                </div>

                {booking.status === 'paid' && booking.bookingCode && (
                  <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-line/15 pt-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/v1/bookings/${booking._id}/ticket?format=png`}
                      alt={`QR code for ticket ${booking.bookingCode}`}
                      width={120}
                      height={120}
                      loading="lazy"
                      decoding="async"
                      className="h-[120px] w-[120px] border border-line/15 bg-white p-1"
                    />
                    <div className="flex flex-col items-start gap-2">
                      {booking.checkedIn ? (
                        <span className="border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-emerald-700">
                          Entry used
                        </span>
                      ) : (
                        <p className="text-xs font-medium text-fg/60">{bp.qrNote}</p>
                      )}
                      <a
                        href={`/api/v1/bookings/${booking._id}/ticket`}
                        className="text-xs font-black uppercase tracking-widest text-plum hover:text-sky-700"
                      >
                        Download PDF ticket
                      </a>
                      {!booking.checkedIn && (
                        <button
                          onClick={() => cancelBooking(booking)}
                          disabled={cancelling === booking._id}
                          className="text-xs font-black uppercase tracking-widest text-coral-deep hover:text-coral-deep disabled:opacity-40"
                        >
                          {cancelling === booking._id ? 'Checking…' : 'Cancel & refund'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {booking.status === 'refunded' && booking.refundAmount !== undefined && (
                  <p className="mt-5 border border-line/15 bg-fg/[0.03] p-3 text-xs font-semibold text-fg/70">
                    Refunded ₹{booking.refundAmount}
                    {booking.refundAmount < booking.amount ? ` of ₹${booking.amount} (per refund policy)` : ''}.
                  </p>
                )}

                {booking.status === 'failed' && booking.failureReason && (
                  <p className="mt-5 border border-coral/40 bg-coral/10 p-3 text-xs font-semibold text-coral-deep">
                    ⚠ {booking.failureReason}
                  </p>
                )}
              </div>
            </article>
          ))}

          {!loading && bookings.length < total && (
            <div className="text-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="border-2 border-line/10 bg-white px-8 py-3 text-xs font-black uppercase tracking-widest text-fg/80 transition-colors hover:border-coral/40 hover:text-coral-deep disabled:opacity-50"
              >
                {loadingMore ? 'Loading…' : `Load more tickets · ${total - bookings.length} left`}
              </button>
            </div>
          )}
        </div>

        {!loading && (
          <div className="mt-16 border-t-2 border-line/10 pt-10">
            <Suggestions
              title={lastPaid ? 'Recommended for you' : 'Popular right now'}
              eventId={lastPaid?.event?._id}
              city={lastPaid?.event?.city}
              layout="grid"
            />
          </div>
        )}
      </div>
    </PageShell>
  )
}
