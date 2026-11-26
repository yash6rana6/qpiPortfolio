import { revalidatePath } from 'next/cache'
import { connectDB } from '../../../../../lib/mongodb'
import SiteContent from '../../../../../models/SiteContent'
import { requireAdmin } from '../../../../../lib/auth'
import { getStoredSections } from '../../../../../lib/siteContentServer.js'
import { DEFAULTS, mergeContent, sanitizeSection, getSection } from '../../../../../lib/siteContent.js'
import { ok, fail, readJson, ApiError } from '../../../../../lib/api'

export const dynamic = 'force-dynamic'

/** Admin: effective content + which sections have been customised. */
export async function GET() {
  try {
    await requireAdmin()
    const stored = await getStoredSections()
    return ok({ content: mergeContent(stored), customised: Object.keys(stored) })
  } catch (err) {
    return fail(err)
  }
}

/** Admin: save one section  { section, data }  or reset it to the built-in default  { section, reset: true }. */
export async function PUT(request) {
  try {
    const admin = await requireAdmin()
    const body = await readJson(request)
    const key = body?.section
    if (!getSection(key) || !(key in DEFAULTS)) throw new ApiError(400, 'Unknown section')

    await connectDB()
    let saved
    if (body.reset) {
      await SiteContent.updateOne({ _id: 'main' }, { $unset: { [`sections.${key}`]: '' }, $set: { updatedBy: admin.sub } }, { upsert: true })
      saved = DEFAULTS[key]
    } else {
      saved = sanitizeSection(key, body.data)
      await SiteContent.updateOne({ _id: 'main' }, { $set: { [`sections.${key}`]: saved, updatedBy: admin.sub } }, { upsert: true })
    }

    // Pages are cached for up to a minute — push the change out right now.
    revalidatePath('/', 'layout')
    return ok({ section: key, data: saved })
  } catch (err) {
    return fail(err)
  }
}
