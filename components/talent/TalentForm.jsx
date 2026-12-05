'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import MediaSlot from './MediaSlot.jsx'
import ShatterCanvas from './ShatterCanvas.jsx'
import { useAuth } from '../AuthProvider.jsx'
import { useSiteContent } from '../SiteContentProvider.jsx'
import { CATEGORIES, GENDERS, MAX_REEL_SECONDS, MEDIA_SLOTS, MIN_AGE, parseDetails } from '../../lib/talent.js'
import { loadRazorpayScript } from '../../lib/checkout.js'
import { formatPrice } from '../../lib/utils.js'

const EMPTY = { fullName: '', stageName: '', dob: '', gender: '', phone: '', city: '', state: '', category: '', about: '', instagram: '', emergencyName: '', emergencyPhone: '' }

const REVIEW_TEXT = {
  new: 'Your application is in. Our team is going through every reel.',
  shortlisted: 'You are shortlisted. Our team will contact you with the resort details.',
  selected: 'You have been selected. Our team will be in touch about the web series.',
  rejected: 'Thank you for showing up. You were not shortlisted this season.'
}

async function api(url, payload) {
  const res = await fetch(url, payload ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) } : { cache: 'no-store' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong'), data, { status: res.status })
  return data
}

function videoSeconds(file) {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    const url = URL.createObjectURL(file)
    const done = (v) => {
      URL.revokeObjectURL(url)
      resolve(v)
    }
    video.preload = 'metadata'
    video.onloadedmetadata = () => done(video.duration)
    video.onerror = () => done(null) // codec the browser cannot read: the server still checks it
    video.src = url
  })
}

/** Browser -> ImageKit directly, using a one-time signature from our server. */
async function uploadFile(slot, file, onProgress) {
  const auth = await api('/api/v1/talent/upload-auth', { slot: slot.key, type: file.type, size: file.size })
  const form = new FormData()
  form.append('file', file)
  for (const key of ['fileName', 'folder', 'publicKey', 'signature', 'token']) form.append(key, auth[key])
  form.append('expire', String(auth.expire))
  form.append('useUniqueFileName', 'true')
  form.append('isPrivateFile', 'true')

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', auth.uploadUrl)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onerror = () => reject(new Error(`${slot.label}: upload failed. Check your connection and try again.`))
    xhr.onload = () => {
      let body = {}
      try {
        body = JSON.parse(xhr.responseText)
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && body.fileId) resolve(body.fileId)
      else reject(new Error(`${slot.label}: ${body.message || 'upload failed'}`))
    }
    xhr.send(form)
  })
}

function Field({ id, label, error, wide, children }) {
  return (
    <div className={wide ? 'md:col-span-2' : ''}>
      <label htmlFor={`talent-${id}`} className="cine-mono shatter-label">{label}</label>
      {children}
      {error && <p role="alert" className="shatter-error">{error}</p>}
    </div>
  )
}

function Gate({ title, text, href, cta }) {
  return (
    <div className="shatter-pane text-center">
      <h3 className="cine-h text-4xl">{title}</h3>
      <p className="mx-auto mt-4 max-w-[40ch] text-xl opacity-70">{text}</p>
      {href && <Link href={href} className="cine-btn mt-8">{cta} ↗</Link>}
    </div>
  )
}

export default function TalentForm() {
  const { user, loading: authLoading } = useAuth()
  const { talent: t } = useSiteContent()
  const [application, setApplication] = useState(undefined) // undefined = loading
  const [loadError, setLoadError] = useState('')
  const [values, setValues] = useState(EMPTY)
  const [files, setFiles] = useState({})
  const [progress, setProgress] = useState({})
  const [errors, setErrors] = useState({})
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState('') // text on the button while working
  const [message, setMessage] = useState('')
  const [justPaid, setJustPaid] = useState(false)
  const uploaded = useRef(new Map()) // File -> ImageKit fileId, so a retry never uploads twice

  const userId = user?.id

  const load = useCallback(async () => {
    setLoadError('')
    try {
      const { application: app } = await api('/api/v1/talent/applications')
      setApplication(app)
      return app
    } catch (err) {
      setLoadError(err.message)
      return null
    }
  }, [])

  useEffect(() => {
    if (!userId) return
    load().then((app) => {
      setValues(app ? { ...EMPTY, ...app.details } : { ...EMPTY, fullName: user.name || '', phone: user.phone || '' })
    })
    // user fields only seed the form once per account
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, load])

  // leaving mid-upload would lose the files
  useEffect(() => {
    if (!busy) return
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [busy])

  const paid = application?.status === 'paid'

  if (paid) {
    return (
      <div className="shatter-pane shatter-done">
        {justPaid && <ShatterCanvas />}
        <p className="cine-mono shatter-accent">Application received · {formatPrice(application.amount)} paid</p>
        <h3 className="cine-h mt-4 text-5xl md:text-6xl">You are in</h3>
        <p className="shatter-code">{application.code}</p>
        <p className="mx-auto max-w-[44ch] text-xl opacity-75">{REVIEW_TEXT[application.review] || REVIEW_TEXT.new}</p>
        <p className="cine-mono mt-6 opacity-50">Keep this code safe</p>
      </div>
    )
  }

  if (!t.applicationsOpen) return null
  if (authLoading) return <Gate title="Loading…" />
  if (!user) return <Gate title="Sign in to apply" text="Create a free account or sign in. It keeps your application and payment safe." href="/login?next=/talent%23apply" cta="Sign in" />
  if (!user.emailVerified) return <Gate title="Verify your email" text="One quick code to your inbox, then the form opens." href="/login?verify=1&next=/talent%23apply" cta="Verify email" />
  if (loadError) {
    return (
      <div className="shatter-pane text-center">
        <p role="alert" className="shatter-error">{loadError}</p>
        <button type="button" className="cine-btn mt-6" onClick={load}>Try again</button>
      </div>
    )
  }
  if (application === undefined) return <Gate title="Loading…" />

  const saved = new Set(application?.uploaded || [])

  function set(key, value) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: '' }))
  }

  async function pick(slot, file) {
    const fail = (why) => setErrors((e) => ({ ...e, [slot.key]: why }))
    if (!slot.types.includes(file.type)) return fail(slot.kind === 'image' ? 'Use a JPG, PNG or WEBP photo' : 'Use an MP4, MOV or WEBM video')
    if (file.size > slot.maxBytes) return fail(`File must be under ${slot.maxBytes / 1024 / 1024} MB`)
    if (slot.kind === 'video') {
      const seconds = await videoSeconds(file)
      if (seconds > MAX_REEL_SECONDS + 1) return fail(`Reel must be ${MAX_REEL_SECONDS} seconds or shorter`)
    }
    fail('')
    setFiles((f) => ({ ...f, [slot.key]: file }))
    setProgress((p) => ({ ...p, [slot.key]: null }))
  }

  function focusOn(key) {
    const el = document.getElementById(`talent-${key}`)
    const target = el?.type === 'file' ? el.previousElementSibling : el
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (el?.type !== 'file') el?.focus({ preventScroll: true })
  }

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setMessage('')

    const next = {}
    const checked = parseDetails(values)
    if (checked.error) next[checked.field] = checked.error
    const missing = MEDIA_SLOTS.find((s) => !files[s.key] && !saved.has(s.key))
    if (missing) next[missing.key] = `Add your ${missing.label.toLowerCase()}`
    if (!consent) next.consent = 'Please accept the terms'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      setMessage(next[first])
      return focusOn(first)
    }

    try {
      const media = {}
      const chosen = MEDIA_SLOTS.filter((s) => files[s.key])
      for (const [i, slot] of chosen.entries()) {
        const file = files[slot.key]
        setBusy(`Uploading ${i + 1} of ${chosen.length}…`)
        let fileId = uploaded.current.get(file)
        if (!fileId) {
          fileId = await uploadFile(slot, file, (pct) => setProgress((p) => ({ ...p, [slot.key]: pct })))
          uploaded.current.set(file, fileId)
        }
        setProgress((p) => ({ ...p, [slot.key]: 100 }))
        media[slot.key] = fileId
      }

      setBusy('Saving your application…')
      if (!(await loadRazorpayScript())) throw new Error('The payment window could not load. Check your connection and try again.')
      const order = await api('/api/v1/talent/applications', { details: values, media, consent: true })

      setBusy('Waiting for payment…')
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'QPIE',
        description: `Talent Hunt entry · ${order.code}`,
        prefill: { name: values.fullName, email: user.email, contact: values.phone },
        theme: { color: '#050505' },
        handler: async (response) => {
          setBusy('Confirming payment…')
          try {
            await api('/api/v1/talent/verify', response)
            setJustPaid(true)
            await load()
            document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' })
          } catch (err) {
            setMessage(`${err.message}. If money was deducted, do not pay again: refresh this page in a few minutes.`)
          } finally {
            setBusy('')
          }
        },
        modal: {
          ondismiss: async () => {
            setBusy('')
            const app = await load() // the webhook may already have confirmed it
            if (app?.status !== 'paid') {
              setFiles({})
              setProgress({})
              setMessage('Payment not completed. Your details and files are saved: tick the terms and pay when ready.')
              setConsent(false)
            }
          }
        }
      })
      checkout.on('payment.failed', (r) => setMessage(r?.error?.description || 'The payment did not go through.'))
      checkout.open()
    } catch (err) {
      if (err.slot) {
        uploaded.current.delete(files[err.slot])
        setErrors((x) => ({ ...x, [err.slot]: err.message }))
      }
      if (err.field) setErrors((x) => ({ ...x, [err.field]: err.message }))
      setMessage(err.message)
      setBusy('')
    }
  }

  const input = (key, props = {}) => (
    <input
      id={`talent-${key}`}
      className="shatter-input"
      value={values[key]}
      onChange={(e) => set(key, e.target.value)}
      aria-invalid={!!errors[key]}
      {...props}
    />
  )
  const select = (key, options) => (
    <select id={`talent-${key}`} className="shatter-input" value={values[key]} onChange={(e) => set(key, e.target.value)} aria-invalid={!!errors[key]}>
      <option value="">Choose…</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  )

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      {application && <p className="shatter-notice">Your application {application.code} is saved but not paid yet. It counts only after payment.</p>}

      <fieldset className="shatter-pane" disabled={!!busy}>
        <legend className="shatter-legend">A · About you</legend>
        <div className="grid gap-6 md:grid-cols-2">
          <Field id="fullName" label="Full name *" error={errors.fullName}>{input('fullName', { autoComplete: 'name', maxLength: 80 })}</Field>
          <Field id="stageName" label="Stage name" error={errors.stageName}>{input('stageName', { maxLength: 60 })}</Field>
          <Field id="dob" label={`Date of birth * (${MIN_AGE}+)`} error={errors.dob}>{input('dob', { type: 'date', autoComplete: 'bday' })}</Field>
          <Field id="gender" label="Gender *" error={errors.gender}>{select('gender', GENDERS)}</Field>
          <Field id="phone" label="Mobile number *" error={errors.phone}>{input('phone', { type: 'tel', inputMode: 'numeric', autoComplete: 'tel', maxLength: 16 })}</Field>
          <Field id="instagram" label="Instagram username" error={errors.instagram}>{input('instagram', { maxLength: 31, placeholder: 'yourhandle' })}</Field>
          <Field id="city" label="City *" error={errors.city}>{input('city', { autoComplete: 'address-level2', maxLength: 60 })}</Field>
          <Field id="state" label="State *" error={errors.state}>{input('state', { autoComplete: 'address-level1', maxLength: 60 })}</Field>
          <Field id="category" label="Your talent *" error={errors.category} wide>{select('category', CATEGORIES)}</Field>
          <Field id="about" label="About you and your experience *" error={errors.about} wide>
            <textarea id="talent-about" className="shatter-input" rows={4} maxLength={800} value={values.about} onChange={(e) => set('about', e.target.value)} aria-invalid={!!errors.about} />
          </Field>
          <Field id="emergencyName" label="Emergency contact name *" error={errors.emergencyName}>{input('emergencyName', { maxLength: 80 })}</Field>
          <Field id="emergencyPhone" label="Emergency contact number *" error={errors.emergencyPhone}>{input('emergencyPhone', { type: 'tel', inputMode: 'numeric', maxLength: 16 })}</Field>
        </div>
      </fieldset>

      <fieldset className="shatter-pane" disabled={!!busy}>
        <legend className="shatter-legend">B · Every side of you</legend>
        <p className="mb-6 text-lg opacity-70">Good light, plain background, no filters, no sunglasses. JPG, PNG or WEBP up to 10 MB. Reel: MP4, MOV or WEBM up to 100 MB.</p>
        <div className="shatter-slots">
          {MEDIA_SLOTS.map((slot) => (
            <MediaSlot
              key={slot.key}
              slot={slot}
              file={files[slot.key]}
              saved={saved.has(slot.key)}
              progress={progress[slot.key]}
              error={errors[slot.key]}
              disabled={!!busy}
              onPick={(file) => pick(slot, file)}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="shatter-pane" disabled={!!busy}>
        <legend className="shatter-legend">C · Read before you pay</legend>
        <ul className="shatter-terms">
          {t.terms.map((term) => <li key={term}>{term}</li>)}
        </ul>
        <label className="mt-6 flex cursor-pointer items-start gap-3 text-lg">
          <input id="talent-consent" type="checkbox" className="shatter-check" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors((x) => ({ ...x, consent: '' })) }} />
          <span>I am {MIN_AGE} or older, the details and media are mine, and I accept these terms.</span>
        </label>
        {errors.consent && <p role="alert" className="shatter-error">{errors.consent}</p>}
      </fieldset>

      <div className="flex flex-col items-center gap-4">
        <button type="submit" disabled={!!busy} className="shatter-pay">
          {busy || `Pay ${formatPrice(t.fee)} & submit`}
        </button>
        <p aria-live="polite" className="shatter-error text-center">{message}</p>
        <p className="cine-mono opacity-50">Secure payment by Razorpay · Do not close this page while uploading</p>
      </div>
    </form>
  )
}
