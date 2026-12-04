import Link from 'next/link'

/** Same page title block everywhere (eyebrow, title, subtitle, optional right-side slot). */
export default function PageHeader({ eyebrow, title, subtitle, backHref, backLabel = 'Back', right }) {
  return (
    <header className="mb-8 border-b border-line/10 pb-6">
      {backHref && (
        <Link
          href={backHref}
          className="mb-4 inline-flex items-center text-xs font-semibold uppercase tracking-widest text-fg/60 transition-colors hover:text-fg"
        >
          ← {backLabel}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          {eyebrow && <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">{eyebrow}</p>}
          <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-fg/60">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}
