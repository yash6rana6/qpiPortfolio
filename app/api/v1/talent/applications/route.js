import crypto from 'crypto'
import { requireUser } from '../../../../../lib/auth'
import { connectDB } from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import TalentApplication from '../../../../../models/TalentApplication'
import { ROOT_FOLDER, deleteFile, getFile } from '../../../../../lib/imagekit'
import { MAX_REEL_SECONDS, MEDIA_SLOTS, SEASON, parseDetails } from '../../../../../lib/talent'
import { razorpay } from '../../../../../lib/razorpay'
import { getSiteContent } from '../../../../../lib/siteContentServer'
import { rateLimit } from '../../../../../lib/redis'
import { ok, fail, readJson, ApiError } from '../../../../../lib/api'

export const dynamic = 'force-dynamic'

const DETAIL_KEYS = ['fullName', 'stageName', 'dob', 'gender', 'phone', 'city', 'state', 'category', 'about', 'instagram', 'emergencyName', 'emergencyPhone']

function publicView(app) {
  if (!app) return null
  return {
    code: app.code,
    status: app.status,
    review: app.review,
    amount: app.amount,
    paidAt: app.paidAt,
    details: Object.fromEntries(DETAIL_KEYS.map((k) => [k, app[k] || ''])),
    uploaded: MEDIA_SLOTS.filter((s) => app.media?.[s.key]?.fileId).map((s) => s.key)
  }
}

/** My application for this season (or null). */
export async function GET() {
  try {
    const session = await requireUser()
    await connectDB()
    const app = await TalentApplication.findOne({ user: session.sub, season: SEASON }).lean()
    return ok({ application: publicView(app) })
  } catch (err) {
    return fail(err)
  }
}

/** Never trust the browser about an upload: ask ImageKit what actually arrived. */
async function checkUpload(slot, fileId, userId) {
  const file = await getFile(fileId)
  const prefix = `/${ROOT_FOLDER}/talent/${SEASON}/${userId}/${slot.key}`
  const reject = (why) => {
    throw new ApiError(400, `${slot.label}: ${why}. Please upload it again.`, { code: 'BAD_UPLOAD', slot: slot.key })
  }
  if (!file) reject('upload not found')
  // the character after the slot name is "." or "_" (ImageKit's unique suffix)
  if (!file.filePath?.startsWith(prefix) || !/^[._]/.test(file.filePath.slice(prefix.length))) reject('this file does not belong here')
  if (!file.isPrivateFile) reject('the file was not stored privately')
  if (!slot.types.includes(file.mime)) reject('this file type is not supported')
  if (!file.size || file.size > slot.maxBytes) reject('the file is too large')
  if (slot.kind === 'video' && file.duration > MAX_REEL_SECONDS + 2) reject(`the video is longer than ${MAX_REEL_SECONDS} seconds`)
  return { fileId: file.fileId, filePath: file.filePath, mime: file.mime, size: file.size }
}

/**
 * Saves (or updates) the unpaid application and returns the Razorpay order for the entry fee.
 * The fee always comes from the server. Calling this again reuses the same order.
 */
export async function POST(request) {
  try {
    const session = await requireUser()
    await rateLimit(`talent-apply:${session.sub}`, 15, 3600, ApiError)

    const { talent } = await getSiteContent()
    if (!talent.enabled || !talent.applicationsOpen) throw new ApiError(403, 'Applications are closed right now')
    const fee = talent.fee
    if (!(fee >= 1)) throw new ApiError(503, 'The entry fee is not set up yet')

    await connectDB()
    const account = await User.findById(session.sub).select('email emailVerified').lean()
    if (!account) throw new ApiError(401, 'Login required')
    if (!account.emailVerified) throw new ApiError(403, 'Verify your email before applying', { code: 'EMAIL_NOT_VERIFIED' })

    const body = await readJson(request)
    if (body.consent !== true) throw new ApiError(400, 'Please accept the terms to apply')
    const { data, error, field } = parseDetails(body.details)
    if (error) throw new ApiError(400, error, { field })

    const existing = await TalentApplication.findOne({ user: session.sub, season: SEASON }).lean()
    if (existing?.status === 'paid') throw new ApiError(409, 'You have already applied')

    const media = {}
    const replaced = []
    for (const slot of MEDIA_SLOTS) {
      const incoming = body.media?.[slot.key]
      const saved = existing?.media?.[slot.key]
      if (incoming && incoming !== saved?.fileId) {
        media[slot.key] = await checkUpload(slot, incoming, session.sub)
        if (saved?.fileId) replaced.push(saved.fileId)
      } else if (saved?.fileId) {
        media[slot.key] = saved
      } else {
        throw new ApiError(400, `${slot.label} is missing`, { slot: slot.key })
      }
    }

    const code = existing?.code || `QTH${crypto.randomBytes(5).toString('hex').toUpperCase()}`
    let order = existing?.orders?.find((o) => o.amount === fee)
    let newOrder = null
    if (!order) {
      const created = await razorpay().orders.create({
        amount: fee * 100,
        currency: 'INR',
        receipt: code,
        notes: { type: 'talent_hunt', season: SEASON, user: session.sub }
      })
      order = newOrder = { orderId: created.id, amount: fee }
    }

    const fields = { ...data, media, email: account.email, consentAt: new Date() }
    if (existing) {
      const res = await TalentApplication.updateOne(
        { _id: existing._id, status: 'payment_pending' },
        { $set: fields, ...(newOrder ? { $push: { orders: newOrder } } : {}) }
      )
      if (!res.matchedCount) throw new ApiError(409, 'You have already applied')
    } else {
      try {
        await TalentApplication.create({ ...fields, user: session.sub, season: SEASON, code, orders: [order] })
      } catch (err) {
        if (err?.code === 11000) throw new ApiError(409, 'Your application is already being saved. Try again in a moment.')
        throw err
      }
    }
    await Promise.all(replaced.map(deleteFile))

    return ok({ orderId: order.orderId, amount: fee * 100, currency: 'INR', keyId: process.env.RAZORPAY_KEY_ID, code }, 201)
  } catch (err) {
    return fail(err)
  }
}
