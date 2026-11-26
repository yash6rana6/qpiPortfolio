import { getSiteContent } from '../../../../lib/siteContentServer.js'
import { ok, fail } from '../../../../lib/api'

export const dynamic = 'force-dynamic'

/** Public: the effective site content (defaults + dashboard edits). */
export async function GET() {
  try {
    return ok(await getSiteContent())
  } catch (err) {
    return fail(err)
  }
}
