'use client'

import { Fragment, useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../../components/AuthProvider.jsx'
import MediaField from '../../../components/admin/MediaField.jsx'
import { SCHEMA, DEFAULTS, blankItem } from '../../../lib/siteContent.js'

const input =
  'w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-800 placeholder-zinc-400 outline-none transition-all focus:border-[#FF6B5B] focus:bg-white focus:ring-2 focus:ring-[#FF6B5B]/20'
const labelCls = 'text-xs font-semibold text-zinc-500'
const smallBtn =
  'rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-bold text-zinc-600 hover:bg-zinc-100 disabled:opacity-30'

const clone = (v) => JSON.parse(JSON.stringify(v))

function move(arr, i, dir) {
  const j = i + dir
  if (j < 0 || j >= arr.length) return arr
  const next = [...arr]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

/** One schema field. Lists recurse into <Fields/> for each item. */
function FieldEditor({ field, value, onChange, id }) {
  const { type, label } = field

  if (type === 'bool') {
    return (
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#FF6B5B]" />
        <span className="text-sm font-semibold text-zinc-700">{label}</span>
      </label>
    )
  }

  if (type === 'color') {
    return (
      <div className="space-y-1">
        <label htmlFor={id} className={labelCls}>{label}</label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'}
            onChange={(e) => onChange(e.target.value)}
            className="h-11 w-14 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1"
            aria-label={label}
          />
          <input id={id} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="#RRGGBB" className={input} maxLength={7} />
        </div>
      </div>
    )
  }

  if (type === 'image' || type === 'video') {
    return <MediaField id={id} label={label} kind={type} value={value} onChange={onChange} />
  }

  if (type === 'textarea') {
    return (
      <div className="space-y-1">
        <label htmlFor={id} className={labelCls}>{label}</label>
        <textarea id={id} rows={3} value={value || ''} maxLength={field.max} onChange={(e) => onChange(e.target.value)} className={`${input} resize-y`} />
      </div>
    )
  }

  if (type === 'strings') {
    const items = Array.isArray(value) ? value : []
    return (
      <div className="space-y-2">
        <span className={labelCls}>{label}</span>
        {items.map((s, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={s}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
              className={input}
              aria-label={`${label} ${i + 1}`}
            />
            <button type="button" className={smallBtn} disabled={i === 0} onClick={() => onChange(move(items, i, -1))} aria-label="Move up">↑</button>
            <button type="button" className={smallBtn} disabled={i === items.length - 1} onClick={() => onChange(move(items, i, 1))} aria-label="Move down">↓</button>
            <button type="button" className={smallBtn} onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove">✕</button>
          </div>
        ))}
        {items.length < (field.max || 20) && (
          <button type="button" className={smallBtn} onClick={() => onChange([...items, ''])}>
            + Add
          </button>
        )}
      </div>
    )
  }

  if (type === 'list') {
    const items = Array.isArray(value) ? value : []
    return (
      <div className="space-y-3">
        <span className={labelCls}>{label}</span>
        {items.map((item, i) => (
          <div key={i} className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                {String(i + 1).padStart(2, '0')} · {item[field.itemTitle] || 'Untitled'}
              </span>
              <div className="flex gap-2">
                <button type="button" className={smallBtn} disabled={i === 0} onClick={() => onChange(move(items, i, -1))} aria-label="Move up">↑</button>
                <button type="button" className={smallBtn} disabled={i === items.length - 1} onClick={() => onChange(move(items, i, 1))} aria-label="Move down">↓</button>
                <button type="button" className={smallBtn} onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</button>
              </div>
            </div>
            <Fields
              fields={field.fields}
              value={item}
              idPrefix={`${id}-${i}`}
              onChange={(next) => onChange(items.map((x, j) => (j === i ? next : x)))}
            />
          </div>
        ))}
        {items.length < (field.max || 20) && (
          <button type="button" className={smallBtn} onClick={() => onChange([...items, blankItem(field)])}>
            + Add item
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-1">
      <label htmlFor={id} className={labelCls}>{label}</label>
      <input
        id={id}
        type={type === 'number' ? 'number' : 'text'}
        min={type === 'number' ? 0 : undefined}
        value={value ?? ''}
        maxLength={field.max}
        onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
        placeholder={type === 'link' ? '/events  ·  https://…  ·  mailto:…  ·  tel:…' : undefined}
        className={input}
      />
    </div>
  )
}

function Fields({ fields, value, onChange, idPrefix }) {
  return (
    <div className="space-y-4">
      {fields.map((f) => (
        <FieldEditor
          key={f.k}
          field={f}
          id={`${idPrefix}-${f.k}`}
          value={value?.[f.k]}
          onChange={(v) => onChange({ ...value, [f.k]: v })}
        />
      ))}
    </div>
  )
}

export default function SiteContentAdminPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()

  const [content, setContent] = useState(null) // effective content from the server
  const [customised, setCustomised] = useState([])
  const [active, setActive] = useState(SCHEMA[0].key)
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null) // { kind: 'ok' | 'error', text }
  const [loadError, setLoadError] = useState('')

  const section = useMemo(() => SCHEMA.find((s) => s.key === active), [active])
  const dirty = !!draft && !!content && JSON.stringify(draft) !== JSON.stringify(content[active])

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/admin/site', { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not load site content')
      setContent(data.content)
      setCustomised(data.customised || [])
      return data.content
    } catch (err) {
      setLoadError(err.message)
      return null
    }
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.replace('/login?next=/admin/site')
      return
    }
    if (user.role !== 'admin') return
    load().then((c) => c && setDraft(clone(c[SCHEMA[0].key])))
  }, [user, authLoading, router, load])

  // Warn before closing the tab with unsaved edits
  useEffect(() => {
    if (!dirty) return
    const handler = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  function switchSection(key) {
    if (key === active) return
    if (dirty && !window.confirm('You have unsaved changes in this section. Discard them?')) return
    setActive(key)
    setDraft(clone(content[key]))
    setNotice(null)
  }

  async function save(reset = false) {
    if (reset && !window.confirm('Reset this section to the built-in default text? Your edits to it will be lost.')) return
    setSaving(true)
    setNotice(null)
    try {
      const res = await fetch('/api/v1/admin/site', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reset ? { section: active, reset: true } : { section: active, data: draft })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Save failed')
      const fresh = await load()
      if (fresh) setDraft(clone(fresh[active]))
      setNotice({ kind: 'ok', text: reset ? 'Reset to default. Live now.' : 'Saved. Live on the site now.' })
    } catch (err) {
      setNotice({ kind: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  if (authLoading || !user) return <main className="min-h-screen bg-[#FFFDF9]" />

  if (user.role !== 'admin') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFDF9] px-6 text-zinc-800">
        <p className="font-display text-2xl font-black">This area is for organisers</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#FFFDF9] px-4 py-24 text-zinc-800 md:px-10">
      <div className="mx-auto max-w-7xl">
        <Link href="/admin" className="text-sm font-semibold text-zinc-500 hover:text-zinc-900">
          ← Event dashboard
        </Link>
        <h1 className="mt-2 font-display text-4xl font-black text-zinc-900 md:text-5xl">Site content</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-500">
          Change text, photos, colours, links and which sections show, across the whole website. Each section saves on its
          own and goes live straight away.
        </p>

        {loadError && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600">{loadError}</p>}

        <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* section list */}
          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="Site sections">
            {SCHEMA.map((s, idx) => (
              <Fragment key={s.key}>
                {(idx === 0 || SCHEMA[idx - 1].group !== s.group) && (
                  <p className="hidden px-1 pt-3 text-[11px] font-black uppercase tracking-widest text-zinc-400 first:pt-0 lg:block">{s.group}</p>
                )}
              <button
                type="button"
                onClick={() => switchSection(s.key)}
                className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition-colors ${
                  active === s.key ? 'bg-zinc-900 text-white' : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <span>{s.label}</span>
                {customised.includes(s.key) && (
                  <span className="h-2 w-2 rounded-full bg-[#FF6B5B]" title="Customised from the dashboard" />
                )}
              </button>
              </Fragment>
            ))}
          </nav>

          {/* editor */}
          <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm md:p-8">
            {!draft ? (
              <p className="text-sm text-zinc-500">Loading…</p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-black text-zinc-900">{section.label}</h2>
                    <p className="mt-1 text-sm text-zinc-500">{section.hint}</p>
                  </div>
                  <a
                    href={section.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-100"
                  >
                    View page ↗
                  </a>
                </div>

                <div className="mt-6">
                  <Fields fields={section.fields} value={draft} onChange={setDraft} idPrefix={`f-${active}`} />
                </div>

                <div className="sticky bottom-0 -mx-5 mt-8 flex flex-wrap items-center gap-3 border-t border-zinc-100 bg-white/95 px-5 py-4 backdrop-blur md:-mx-8 md:px-8">
                  <button
                    type="button"
                    disabled={saving || !dirty}
                    onClick={() => save(false)}
                    className="rounded-xl bg-[#FF6B5B] px-6 py-3 text-sm font-bold text-white transition-opacity disabled:opacity-40"
                  >
                    {saving ? 'Saving…' : 'Save section'}
                  </button>
                  <button
                    type="button"
                    disabled={saving || !dirty}
                    onClick={() => setDraft(clone(content[active]))}
                    className="rounded-xl border border-zinc-300 px-5 py-3 text-sm font-bold text-zinc-700 disabled:opacity-40"
                  >
                    Discard edits
                  </button>
                  <button
                    type="button"
                    disabled={saving || !customised.includes(active)}
                    onClick={() => save(true)}
                    className="ml-auto rounded-xl px-4 py-3 text-xs font-bold text-zinc-500 hover:text-red-600 disabled:opacity-40"
                  >
                    Reset to default
                  </button>
                  {dirty && <span className="text-xs font-semibold text-amber-600">Unsaved changes</span>}
                  {notice && (
                    <span role="status" className={`text-sm font-semibold ${notice.kind === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {notice.text}
                    </span>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
