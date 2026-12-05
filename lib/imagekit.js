import crypto from 'crypto'
import { ApiError } from './api'

/**
 * SERVER-ONLY ImageKit helpers (no SDK needed). The browser uploads straight to ImageKit with a
 * short-lived signature made here, so the private key never leaves the server.
 * ImageKit's upload signature does NOT lock folder / size / type, so every uploaded file is
 * re-checked with getFile() before it is accepted.
 */
export const UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload'
const API = 'https://api.imagekit.io/v1'

export const ROOT_FOLDER = (process.env.IMAGEKIT_ROOT_FOLDER || 'qpie').replace(/^\/+|\/+$/g, '')

export function imagekitConfig() {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY
  const urlEndpoint = (process.env.IMAGEKIT_URL_ENDPOINT || '').replace(/\/+$/, '')
  if (!publicKey || !privateKey || !urlEndpoint) {
    throw new ApiError(503, 'Uploads not configured: set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT')
  }
  return { publicKey, privateKey, urlEndpoint }
}

const hmac = (key, value) => crypto.createHmac('sha1', key).update(value).digest('hex')

/** One-time credentials for one browser upload. */
export function uploadAuth() {
  const { publicKey, privateKey } = imagekitConfig()
  const token = crypto.randomUUID()
  const expire = Math.floor(Date.now() / 1000) + 30 * 60
  return { publicKey, token, expire, signature: hmac(privateKey, token + expire) }
}

function authHeader() {
  const { privateKey } = imagekitConfig()
  return { Authorization: `Basic ${Buffer.from(`${privateKey}:`).toString('base64')}` }
}

const validId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(id)

/** File details from ImageKit, or null if there is no such file. */
export async function getFile(fileId) {
  if (!validId(fileId)) return null
  const res = await fetch(`${API}/files/${fileId}/details`, { headers: authHeader(), cache: 'no-store' })
  if (res.status === 404 || res.status === 400) return null
  if (!res.ok) throw new ApiError(502, 'Could not check your upload with ImageKit. Try again.')
  return res.json()
}

/** Best effort: used when an applicant replaces a file. */
export async function deleteFile(fileId) {
  if (!validId(fileId)) return
  try {
    await fetch(`${API}/files/${fileId}`, { method: 'DELETE', headers: authHeader() })
  } catch (err) {
    console.error('[imagekit] delete failed:', err.message)
  }
}

/** Time-limited link to a private file. */
export function signedUrl(filePath, seconds = 3600) {
  const { privateKey, urlEndpoint } = imagekitConfig()
  const url = new URL(`${urlEndpoint}/${String(filePath).replace(/^\/+/, '')}`).href
  const expires = Math.floor(Date.now() / 1000) + seconds
  const signature = hmac(privateKey, url.replace(`${urlEndpoint}/`, '') + expires)
  return `${url}?ik-t=${expires}&ik-s=${signature}`
}
