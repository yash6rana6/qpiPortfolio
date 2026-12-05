import mongoose from 'mongoose'
import { requireAdmin } from '../../../../../../lib/auth'
import { connectDB } from '../../../../../../lib/mongodb'
import TalentApplication from '../../../../../../models/TalentApplication'
import { signedUrl } from '../../../../../../lib/imagekit'
import { MEDIA_SLOTS, REVIEW_STATES } from '../../../../../../lib/talent'
import { ok, fail, readJson, ApiError } from '../../../../../../lib/api'

export const dynamic = 'force-dynamic'

async function find(id) {
  await connectDB()
  const app = mongoose.isValidObjectId(id) ? await TalentApplication.findById(id).lean() : null
  if (!app) throw new ApiError(404, 'Application not found')
  return app
}

/** Full application, with 1-hour links to the private photos and reel. */
export async function GET(_request, { params }) {
  try {
    await requireAdmin()
    const app = await find(params.id)
    const files = MEDIA_SLOTS.filter((s) => app.media?.[s.key]?.filePath).map((s) => ({
      key: s.key,
      label: s.label,
      kind: s.kind,
      url: signedUrl(app.media[s.key].filePath)
    }))
    return ok({ application: app, files })
  } catch (err) {
    return fail(err)
  }
}

export async function PUT(request, { params }) {
  try {
    await requireAdmin()
    const app = await find(params.id)
    const body = await readJson(request)
    const set = {}
    if (body.review !== undefined) {
      if (!REVIEW_STATES.includes(body.review)) throw new ApiError(400, 'Unknown review state')
      if (app.status !== 'paid') throw new ApiError(400, 'Only paid applications can be reviewed')
      set.review = body.review
    }
    if (body.adminNote !== undefined) set.adminNote = String(body.adminNote).slice(0, 1000)
    await TalentApplication.updateOne({ _id: app._id }, { $set: set })
    return ok({ ok: true })
  } catch (err) {
    return fail(err)
  }
}
