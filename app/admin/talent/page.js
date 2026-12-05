'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../../components/AuthProvider.jsx'
import { REVIEW_STATES, ageOn } from '../../../lib/talent.js'

const input = 'rounded-xl border border-line/15 bg-white px-3 py-2 text-sm font-medium text-fg outline-none focus:border-[#FF6B5B]'

async function getJson(url, options) {
  const res = await fetch(url, { cache: 'no-store', ...options })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export default function AdminTalentPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const isAdmin = user?.role === 'admin'

  const [filters, setFilters] = useState({ status: 'paid', review: '', q: '' })
  const [page, setPage] = useState(1)
  const [list, setList] = useState({ items: [], total: 0, pages: 1, paidCount: 0 })
  const [open, setOpen] = useState(null) // { application, files }
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const request = useRef(0)

  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString()

  const load = useCallback(async () => {
    const id = ++request.current
    try {
      const data = await getJson(`/api/v1/admin/talent?${query}&page=${page}`)
      if (id !== request.current) return
      setList(data)
      setError('')
    } catch (err) {
      if (id === request.current) setError(err.message)
    }
  }, [query, page])

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login?next=/admin/talent')
  }, [user, authLoading, router])

  useEffect(() => {
    if (!isAdmin) return
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [isAdmin, load])

  function filter(key, value) {
    setPage(1)
    setFilters((f) => ({ ...f, [key]: value }))
  }

  async function view(id) {
    try {
      const data = await getJson(`/api/v1/admin/talent/${id}`)
      setOpen(data)
      setNote(data.application.adminNote || '')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function save(change) {
    const id = open.application._id
    try {
      await getJson(`/api/v1/admin/talent/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(change) })
      setOpen((o) => ({ ...o, application: { ...o.application, ...change } }))
      setError('')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (authLoading || !user) return <main className="min-h-screen bg-page" />
  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-page px-6 text-center">
        <h1 className="font-display text-3xl font-black text-fg">Organisers only</h1>
      </main>
    )
  }

  const a = open?.application

  return (
    <main className="min-h-screen bg-page px-5 py-10 text-fg md:px-12">
      <Link href="/admin" className="text-xs font-semibold uppercase tracking-widest text-fg/60">← Dashboard</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-black">Talent Hunt</h1>
          <p className="text-sm text-fg/60">{list.paidCount} paid applications · fee, text and open / close are in <Link href="/admin/site" className="underline">Site content</Link></p>
        </div>
        <a href={`/api/v1/admin/talent?${query}&format=csv`} className="rounded-xl bg-fg px-5 py-2.5 text-sm font-bold text-white">Download CSV</a>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <input className={input} placeholder="Name, code, phone, city" aria-label="Search" value={filters.q} onChange={(e) => filter('q', e.target.value)} />
        <select className={input} aria-label="Payment" value={filters.status} onChange={(e) => filter('status', e.target.value)}>
          <option value="paid">Paid</option>
          <option value="payment_pending">Not paid</option>
          <option value="all">All</option>
        </select>
        <select className={input} aria-label="Review" value={filters.review} onChange={(e) => filter('review', e.target.value)}>
          <option value="">Every review state</option>
          {REVIEW_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {error && <p role="alert" className="mt-4 text-sm font-semibold text-coral-deep">{error}</p>}

      {a && (
        <section className="mt-6 rounded-2xl border border-sand-deep bg-white p-5" aria-label="Application">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl font-black">{a.fullName}{a.stageName ? ` (${a.stageName})` : ''}</h2>
              <p className="text-sm text-fg/60">{a.code} · {a.category} · {ageOn(a.dob)} yrs · {a.gender} · {a.city}, {a.state}</p>
              <p className="mt-1 text-sm">{a.phone} · {a.email}{a.instagram ? ` · @${a.instagram}` : ''}</p>
              <p className="text-sm">Emergency: {a.emergencyName}, {a.emergencyPhone}</p>
              <p className="text-sm">{a.status === 'paid' ? `Paid ₹${a.amount} (${a.paymentId})` : 'Not paid'}</p>
              {a.duplicatePayments?.map((d) => (
                <p key={d.paymentId} className="text-sm text-coral-deep">Duplicate payment {d.paymentId}: {d.refundId ? `refunded (${d.refundId})` : 'REFUND PENDING, check Razorpay'}</p>
              ))}
            </div>
            <button type="button" className={input} onClick={() => setOpen(null)}>Close</button>
          </div>
          <p className="mt-3 max-w-3xl whitespace-pre-wrap text-sm">{a.about}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
            {open.files.map((f) => (
              <figure key={f.key}>
                {f.kind === 'image' ? (
                  <a href={f.url} target="_blank" rel="noopener noreferrer"><img src={f.url} alt={f.label} className="aspect-[3/4] w-full rounded-xl object-cover" /></a>
                ) : (
                  <video src={f.url} controls playsInline preload="metadata" className="aspect-[3/4] w-full rounded-xl bg-black object-contain" />
                )}
                <figcaption className="mt-1 text-xs text-fg/60">{f.label}</figcaption>
              </figure>
            ))}
          </div>
          {a.status === 'paid' && (
            <div className="mt-4 flex flex-wrap gap-2">
              {REVIEW_STATES.map((s) => (
                <button key={s} type="button" aria-pressed={a.review === s} onClick={() => save({ review: s })} className={`rounded-xl px-4 py-2 text-sm font-bold capitalize ${a.review === s ? 'bg-fg text-white' : 'border border-line/15'}`}>{s}</button>
              ))}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <input className={`${input} min-w-0 flex-1`} placeholder="Private note (observation, call status)" aria-label="Private note" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
            <button type="button" className="rounded-xl bg-coral-deep px-5 py-2 text-sm font-bold text-white" onClick={() => save({ adminNote: note })}>Save note</button>
          </div>
        </section>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-sand-deep bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-fg/50">
            <tr>{['Applicant', 'Talent', 'City', 'Phone', 'Payment', 'Review', ''].map((h, i) => <th key={i} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {list.items.map((r) => (
              <tr key={r._id} className="border-t border-sand-deep">
                <td className="px-4 py-3"><b>{r.fullName}</b><br /><span className="text-xs text-fg/50">{r.code}</span></td>
                <td className="px-4 py-3">{r.category}</td>
                <td className="px-4 py-3">{r.city}</td>
                <td className="px-4 py-3">{r.phone}</td>
                <td className="px-4 py-3">{r.status === 'paid' ? `₹${r.amount}` : 'Not paid'}</td>
                <td className="px-4 py-3 capitalize">{r.review}</td>
                <td className="px-4 py-3"><button type="button" className="font-bold text-coral-deep" onClick={() => view(r._id)}>View</button></td>
              </tr>
            ))}
            {!list.items.length && <tr><td colSpan={7} className="px-4 py-8 text-center text-fg/50">No applications here yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {list.pages > 1 && (
        <div className="mt-4 flex items-center gap-3 text-sm">
          <button type="button" className={input} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span>Page {page} of {list.pages}</span>
          <button type="button" className={input} disabled={page >= list.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </main>
  )
}
