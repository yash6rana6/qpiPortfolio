import crypto from 'crypto'
import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import { cookies, headers } from 'next/headers'
import { ApiError } from './api'
import { connectDB } from './mongodb'
import User from '../models/User'
import { redis } from './redis'

export const TOKEN_COOKIE = 'qpie_token'
const TOKEN_TTL = '7d'

function secretKey() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET is missing or too short — set a long random string in .env.local')
  }
  return new TextEncoder().encode(secret)
}

export async function hashPassword(plain) {
  return bcrypt.hash(plain, 10)
}

export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash)
}

/**
 * Session token for a user document. `tv` (token version) ties the token to the user's current
 * tokenVersion: bumping that number (password reset, Google takeover fix, "log out everywhere")
 * instantly kills every token issued before. `jti` lets a single token be revoked on logout.
 */
export async function signUserToken(user) {
  return signToken({
    sub: user._id.toString(),
    role: user.role,
    name: user.name,
    tv: user.tokenVersion || 0
  })
}

export async function signToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setJti(crypto.randomUUID())
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(secretKey())
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secretKey())
    return payload
  } catch {
    return null
  }
}

/**
 * Reads the session from an httpOnly cookie (web) or an
 * `Authorization: Bearer <token>` header (mobile app / any API client).
 */
export async function getSessionUser() {
  const cookieToken = cookies().get(TOKEN_COOKIE)?.value
  const authHeader = headers().get('authorization') || ''
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null

  const token = cookieToken || bearerToken
  if (!token) return null

  const payload = await verifyToken(token)
  if (!payload?.sub) return null

  // Logged out on this device (see revokeToken). Redis down -> skip; tokenVersion below still applies.
  if (payload.jti) {
    try {
      if (await redis().exists(`revoked:${payload.jti}`)) return null
    } catch {}
  }

  // A signature alone is not enough: the token must match the account's current tokenVersion,
  // so a password reset / takeover fix / "log out everywhere" ends older sessions immediately.
  await connectDB()
  const account = await User.findById(payload.sub).select('role tokenVersion').lean()
  if (!account) return null
  if ((payload.tv || 0) !== (account.tokenVersion || 0)) return null

  return { ...payload, role: account.role } // role from the database, never a stale token
}

/** Revokes one token (logout) until it would have expired anyway. Best effort. */
export async function revokeToken(token) {
  const payload = token ? await verifyToken(token) : null
  if (!payload?.jti || !payload.exp) return
  const ttl = payload.exp - Math.floor(Date.now() / 1000)
  if (ttl <= 0) return
  try {
    await redis().set(`revoked:${payload.jti}`, '1', 'EX', ttl)
  } catch {}
}

/** Ends every session of this user (all devices). */
export async function revokeAllSessions(userId) {
  await connectDB()
  await User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } })
}

export async function requireUser() {
  const user = await getSessionUser()
  if (!user) throw new ApiError(401, 'Login required')
  return user
}

export async function requireAdmin() {
  // getSessionUser() already re-reads the role from the database (a demoted admin loses access at once).
  const user = await requireUser()
  if (user.role !== 'admin') throw new ApiError(403, 'Admin access only')
  return user
}

export function sessionCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds
  }
}
