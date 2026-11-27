import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'
import { connectDB } from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import { comparePassword, signUserToken, TOKEN_COOKIE, sessionCookieOptions } from '../../../../../lib/auth'
import { ok, fail, readJson, requireFields, ApiError } from '../../../../../lib/api'
import { rateLimit, redis } from '../../../../../lib/redis'
import { clientIp } from '../../../../../lib/clientIp'

export const dynamic = 'force-dynamic'

// Compared against when the email doesn't exist, so response time doesn't reveal it.
let dummyHash = null
const getDummyHash = () => (dummyHash ||= bcrypt.hashSync('qpie-timing-guard', 10))

export async function POST(request) {
  try {
    const body = await readJson(request)
    requireFields(body, ['email', 'password'])
    const email = String(body.email).toLowerCase().trim()

    const ip = clientIp(request)
    // Limits are per IP and per (IP + email). A hard per-email limit would let anyone lock a real user
    // out by typing wrong passwords for their address; this way a guesser only blocks themselves.
    // The per-email ceiling is high: it only slows a guesser spread over many IPs.
    await rateLimit(`login-ip:${ip}`, 20, 900, ApiError)
    await rateLimit(`login-ipemail:${ip}:${email}`, 8, 900, ApiError)
    await rateLimit(`login-email:${email}`, 100, 3600, ApiError)

    await connectDB()
    const user = await User.findOne({ email })

    const hash = user?.passwordHash || getDummyHash()
    const matches = await comparePassword(String(body.password), hash)

    if (!user || !user.passwordHash || !matches) {
      if (user && !user.passwordHash) {
        throw new ApiError(401, 'This account uses Google sign-in. Continue with Google, or reset your password to add one.')
      }
      throw new ApiError(401, 'Invalid email or password')
    }

    // Correct password: forget this device's failed attempts.
    try {
      await redis().del(`rl:login-ipemail:${ip}:${email}`)
    } catch {}

    const token = await signUserToken(user)
    cookies().set(TOKEN_COOKIE, token, sessionCookieOptions())

    return ok({ user: user.toPublic(), token })
  } catch (err) {
    return fail(err)
  }
}
