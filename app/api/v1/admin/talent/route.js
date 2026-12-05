import { requireAdmin } from '../../../../../lib/auth'
import { connectDB } from '../../../../../lib/mongodb'
import TalentApplication from '../../../../../models/TalentApplication'
import { REVIEW_STATES, SEASON } from '../../../../../lib/talent'
import { ok, fail } from '../../../../../lib/api'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 30
const CSV = ['code', 'status', 'review', 'fullName', 'stageName', 'dob', 'gender', 'phone', 'email', 'city', 'state', 'category', 'instagram', 'emergencyName', 'emergencyPhone', 'amount', 'paymentId', 'paidAt', 'createdAt']

// Quote everything; a leading = + - @ would be run as a formula by Excel/Sheets, so defuse it.
function cell(v) {
  if (v === undefined || v === null) return '""'
  let s = v instanceof Date ? v.toISOString() : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export async function GET(request) {
  try {
    await requireAdmin()
    await connectDB()
    const q = new URL(request.url).searchParams

    const filter = { season: SEASON }
    const status = q.get('status') || 'paid'
    if (status === 'paid' || status === 'payment_pending') filter.status = status
    if (REVIEW_STATES.includes(q.get('review'))) filter.review = q.get('review')
    const search = (q.get('q') || '').trim().slice(0, 60)
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      filter.$or = [{ fullName: rx }, { code: rx }, { phone: rx }, { email: rx }, { city: rx }]
    }

    if (q.get('format') === 'csv') {
      const rows = await TalentApplication.find(filter).sort({ createdAt: -1 }).limit(20000).lean()
      const lines = [CSV, ...rows.map((r) => CSV.map((k) => r[k]))].map((r) => r.map(cell).join(','))
      return new Response('﻿' + lines.join('\r\n'), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="talent-hunt-${SEASON}.csv"`,
          'Cache-Control': 'no-store'
        }
      })
    }

    const page = Math.max(parseInt(q.get('page'), 10) || 1, 1)
    const [items, total, paidCount] = await Promise.all([
      TalentApplication.find(filter)
        .select('code status review fullName city category phone amount createdAt')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      TalentApplication.countDocuments(filter),
      TalentApplication.countDocuments({ season: SEASON, status: 'paid' })
    ])
    return ok({ items, total, paidCount, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) })
  } catch (err) {
    return fail(err)
  }
}
