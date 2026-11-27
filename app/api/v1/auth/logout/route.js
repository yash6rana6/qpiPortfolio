import { cookies, headers } from 'next/headers'
import { TOKEN_COOKIE, sessionCookieOptions, getSessionUser, revokeToken, revokeAllSessions } from '../../../../../lib/auth'
import { ok, fail } from '../../../../../lib/api'

export const dynamic = 'force-dynamic'

/**
 * Logs out this device: the token itself is revoked (not just the cookie cleared), so a copied
 * token or a mobile Bearer token stops working too.
 * POST /api/v1/auth/logout?all=1 -> log out of every device.
 */
export async function POST(request) {
  try {
    const cookieToken = cookies().get(TOKEN_COOKIE)?.value
    const authHeader = headers().get('authorization') || ''
    const token = cookieToken || (authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null)

    if (new URL(request.url).searchParams.get('all') === '1') {
      const session = await getSessionUser()
      if (session) await revokeAllSessions(session.sub)
    }
    await revokeToken(token)

    cookies().set(TOKEN_COOKIE, '', { ...sessionCookieOptions(0), maxAge: 0 })
    return ok({ ok: true })
  } catch (err) {
    return fail(err)
  }
}
