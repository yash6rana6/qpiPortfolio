'use client'

import { useState } from 'react'
import GlassGate from './GlassGate.jsx'
import ShardText from './ShardText.jsx'
import TalentForm from './TalentForm.jsx'
import CineMarquee from '../cine/CineMarquee.jsx'
import Reveal from '../ui/Reveal.jsx'
import { useSiteContent } from '../SiteContentProvider.jsx'
import { formatPrice } from '../../lib/utils.js'

export default function TalentExperience() {
  const { talent: t } = useSiteContent()
  const open = t.applicationsOpen
  const [broken, setBroken] = useState(false) // true from the moment the entry glass starts falling

  return (
    <>
      <GlassGate onBreak={() => setBroken(true)} />
      <section className="shatter-hero cine-wrap" data-locked={!broken}>
        <div className="shatter-beam" aria-hidden="true" />
        <div className="cine-bracket tl" /><div className="cine-bracket tr" />
        <div className="cine-bracket bl" /><div className="cine-bracket br" />

        <div className="shatter-hero-copy">
          <p className="cine-mono shatter-accent"><span className="cine-rec-dot" />{t.eyebrow}</p>
          <h1 className="cine-h shatter-title">
            <ShardText delay={0.35}>{t.titleA}</ShardText>
            <ShardText delay={0.55} className="shatter-title-big">{t.titleB}</ShardText>
          </h1>
          <p className="shatter-lead">{t.heroText}</p>
          <div className="flex flex-wrap items-center gap-5">
            {open && <a href="#apply" className="cine-btn">{t.ctaLabel} ↘</a>}
            <span className="cine-mono opacity-70">Entry fee {formatPrice(t.fee)} · 18+ only</span>
          </div>
        </div>
      </section>

      {t.marquee.length > 0 && <CineMarquee items={t.marquee} />}

      <section className="cine-paper cine-wrap py-20 md:py-28">
        <p className="cine-mono mb-4 opacity-60">01 · The journey</p>
        <h2 className="cine-h mb-12 text-5xl md:text-7xl">From one reel<br />to the series</h2>
        <Reveal as="ol" stagger={0.1} className="shatter-steps">
          {t.steps.map((s, i) => (
            <li key={`${i}-${s.title}`} className="shatter-step">
              <span className="cine-mono shatter-accent">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </section>

      <section id="apply" className="shatter-apply cine-wrap py-20 md:py-28">
        <div className="mx-auto max-w-4xl">
          <p className="cine-mono mb-4 opacity-60">02 · Application</p>
          <h2 className="cine-h mb-4 text-5xl md:text-7xl">{open ? 'Step through' : t.closedTitle}</h2>
          <p className="mb-12 max-w-[48ch] text-xl opacity-70">
            {open ? 'Your details, four sides of your face, one reel. That is the whole audition to get in the room.' : t.closedText}
          </p>
          <TalentForm />
        </div>
      </section>
    </>
  )
}
