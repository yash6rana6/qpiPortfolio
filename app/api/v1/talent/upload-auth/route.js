import { requireUser } from '../../../../../lib/auth'
import { connectDB } from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import TalentApplication from '../../../../../models/TalentApplication'
import { ROOT_FOLDER, UPLOAD_URL, uploadAuth } from '../../../../../lib/imagekit'
import { EXTENSIONS, SEASON, getSlot } from '../../../../../lib/talent'
import { getSiteContent } from '../../../../../lib/siteContentServer'
import { rateLimit } from '../../../../../lib/redis'
import { ok, fail, readJson, requireFields, ApiError } from '../../../../../lib/api'

export const dynamic = 'force-dynamic'

/** Signature for ONE upload to ImageKit. Signed-in, verified applicants only. */
export async function POST(request) {
  try {
    const session = await requireUser()
    await rateLimit(`talent-upload:${session.sub}`, 30, 3600, ApiError)

    const { talent } = await getSiteContent()
    if (!talent.enabled || !talent.applicationsOpen) throw new ApiError(403, 'Applications are closed right now')

    const body = await readJson(request)
    requireFields(body, ['slot', 'type', 'size'])
    const slot = getSlot(body.slot)
    if (!slot) throw new ApiError(400, 'Unknown upload slot')
    if (!slot.types.includes(body.type)) throw new ApiError(400, `${slot.label}: this file type is not supported`)
    if (!(Number(body.size) > 0) || Number(body.size) > slot.maxBytes) {
      throw new ApiError(400, `${slot.label}: file must be under ${slot.maxBytes / 1024 / 1024} MB`)
    }

    await connectDB()
    const account = await User.findById(session.sub).select('emailVerified').lean()
    if (!account?.emailVerified) throw new ApiError(403, 'Verify your email before applying', { code: 'EMAIL_NOT_VERIFIED' })
    if (await TalentApplication.exists({ user: session.sub, season: SEASON, status: 'paid' })) {
      throw new ApiError(409, 'You have already applied')
    }

    return ok({
      uploadUrl: UPLOAD_URL,
      ...uploadAuth(),
      folder: `/${ROOT_FOLDER}/talent/${SEASON}/${session.sub}`,
      fileName: `${slot.key}.${EXTENSIONS[body.type]}`
    })
  } catch (err) {
    return fail(err)
  }
}
