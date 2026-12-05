// Browser-safe constants and validation for the Talent Hunt (used by the form AND the API).

export const SEASON = 's1' // change to 's2' for the next hunt: everyone can apply again
export const MIN_AGE = 18 // applicants may be invited to stay at a resort, so adults only
export const MAX_AGE = 70
export const MAX_REEL_SECONDS = 90

const MB = 1024 * 1024
const PHOTO = { kind: 'image', maxBytes: 10 * MB, types: ['image/jpeg', 'image/png', 'image/webp'], accept: 'image/jpeg,image/png,image/webp' }

export const MEDIA_SLOTS = [
  { key: 'front', label: 'Front face', hint: 'Look straight into the camera', ...PHOTO },
  { key: 'left', label: 'Left profile', hint: 'Show the left side of your face', ...PHOTO },
  { key: 'right', label: 'Right profile', hint: 'Show the right side of your face', ...PHOTO },
  { key: 'back', label: 'Back of head', hint: 'Turn fully away from the camera', ...PHOTO },
  {
    key: 'reel',
    label: 'Your reel',
    hint: `One vertical video, up to ${MAX_REEL_SECONDS} seconds`,
    kind: 'video',
    maxBytes: 100 * MB,
    types: ['video/mp4', 'video/quicktime', 'video/webm'],
    accept: 'video/mp4,video/quicktime,video/webm'
  }
]

export const getSlot = (key) => MEDIA_SLOTS.find((s) => s.key === key)

export const EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm'
}

export const CATEGORIES = ['Acting', 'Dance', 'Singing', 'Comedy', 'Anchoring', 'Modelling', 'Content creation', 'Other']
export const GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say']
export const REVIEW_STATES = ['new', 'shortlisted', 'selected', 'rejected']

export function ageOn(dob, now = new Date()) {
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return null
  let age = now.getUTCFullYear() - d.getUTCFullYear()
  const m = now.getUTCMonth() - d.getUTCMonth()
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) age -= 1
  return age
}

const clean = (v, max) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max)
export const cleanPhone = (v) => String(v ?? '').replace(/[\s\-()]/g, '').replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, '')

/** Returns { data } or { error, field }. */
export function parseDetails(input = {}) {
  const data = {
    fullName: clean(input.fullName, 80),
    stageName: clean(input.stageName, 60),
    dob: clean(input.dob, 10),
    gender: clean(input.gender, 30),
    phone: cleanPhone(input.phone).slice(0, 15),
    city: clean(input.city, 60),
    state: clean(input.state, 60),
    category: clean(input.category, 40),
    about: clean(input.about, 800),
    instagram: clean(input.instagram, 60).replace(/^@/, ''),
    emergencyName: clean(input.emergencyName, 80),
    emergencyPhone: cleanPhone(input.emergencyPhone).slice(0, 15)
  }
  const bad = (field, error) => ({ field, error })

  if (data.fullName.length < 2) return bad('fullName', 'Enter your full name')
  const age = /^\d{4}-\d{2}-\d{2}$/.test(data.dob) ? ageOn(data.dob) : null
  if (age === null) return bad('dob', 'Enter your date of birth')
  if (age < MIN_AGE) return bad('dob', `You must be ${MIN_AGE} or older to apply`)
  if (age > MAX_AGE) return bad('dob', 'Check your date of birth')
  if (!GENDERS.includes(data.gender)) return bad('gender', 'Choose a gender option')
  if (!/^[6-9]\d{9}$/.test(data.phone)) return bad('phone', 'Enter a 10 digit mobile number')
  if (!data.city) return bad('city', 'Enter your city')
  if (!data.state) return bad('state', 'Enter your state')
  if (!CATEGORIES.includes(data.category)) return bad('category', 'Choose your talent')
  if (data.about.length < 20) return bad('about', 'Tell us a little more about yourself (20 characters or more)')
  if (data.instagram && !/^[A-Za-z0-9._]{1,30}$/.test(data.instagram)) return bad('instagram', 'Enter only your Instagram username')
  if (data.emergencyName.length < 2) return bad('emergencyName', 'Enter an emergency contact name')
  if (!/^[6-9]\d{9}$/.test(data.emergencyPhone)) return bad('emergencyPhone', 'Enter a 10 digit emergency number')
  if (data.emergencyPhone === data.phone) return bad('emergencyPhone', 'Emergency number must be different from yours')
  return { data }
}
