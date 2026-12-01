'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/motion.js'

const POSTER =
  'https://images.pexels.com/videos/12525562/pexels-photo-12525562.jpeg?auto=compress&cs=tinysrgb&w=1600'

const VIDEO_SOURCES = [
  'https://videos.pexels.com/video-files/12525562/12525562-uhd_2560_1440_60fps.mp4',
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
]

export default function CineHero({ ready = true }) {
  const root = useRef(null)
  const bg = useRef(null)
  const tc = useRef(null)
  const video = useRef(null)
  const [src, setSrc] = useState(0)
  const [failed, setFailed] = useState(false)

  // Data Saver / slow connection: skip the big video and keep the poster
  useEffect(() => {
    const c = navigator.connection
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) setFailed(true)
  }, [])

  // play while the hero is on screen, pause when scrolled away
  useEffect(() => {
    const v = video.current
    if (!v || failed) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {})
      else v.pause()
    })
    io.observe(v)
    return () => io.disconnect()
  }, [failed, src])

  const onVideoError = () => (src < VIDEO_SOURCES.length - 1 ? setSrc(src + 1) : setFailed(true))

  // running timecode HH:MM:SS:FF @ 25fps (written straight to the DOM, no re-render)
  useEffect(() => {
    const start = performance.now()
    let id
    const tick = () => {
      const t = performance.now() - start
      const f = Math.floor((t / 40) % 25)
      const s = Math.floor(t / 1000) % 60
      const m = Math.floor(t / 60000) % 60
      const p = (x) => String(x).padStart(2, '0')
      if (tc.current) tc.current.textContent = `00:${p(m)}:${p(s)}:${p(f)}`
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])

  useEffect(() => {
    if (!ready || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.cine-hero-line > span', { yPercent: 110, duration: 1.2, ease: 'power4.out', stagger: 0.12, delay: 0.1 })
      gsap.from('.cine-hero-fade', { opacity: 0, y: 20, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.5 })
      gsap.to(bg.current, {
        yPercent: 12, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      })
    }, root)
    return () => ctx.revert()
  }, [ready])

  return (
    <section ref={root} className="cine-hero cine-grain">
      <div ref={bg} className="cine-hero-bg" style={{ backgroundImage: `url("${POSTER}")` }}>
        {!failed && (
          <video
            ref={video}
            key={VIDEO_SOURCES[src]}
            className="cine-hero-video"
            src={VIDEO_SOURCES[src]}
            poster={POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onError={onVideoError}
          />
        )}
      </div>
      <div className="cine-hero-shade" />
      <i className="cine-bracket tl" /><i className="cine-bracket tr" /><i className="cine-bracket bl" /><i className="cine-bracket br" />
      <i className="cine-cross" />

      <div className="cine-rec cine-mono cine-hero-fade">
        <span><i className="cine-rec-dot" />REC</span>
        <span ref={tc}>00:00:00:00</span>
      </div>

      <div className="cine-wrap relative z-10 pb-20 pt-40">
        <h1 className="cine-h" style={{ fontSize: 'clamp(54px, 13vw, 190px)' }}>
          <span className="cine-line cine-hero-line"><span>QPIE</span></span>
          <span className="cine-line cine-hero-line"><span style={{ opacity: 0.55 }}>Digital</span></span>
        </h1>
        <p className="cine-hero-fade mt-6 max-w-[34ch] text-[19px] leading-snug text-white/85 md:text-[24px]">
          Lights. Stage. Seats. Live shows across the city — pick your seat, pay securely, and walk in with a booking code.
        </p>
        <a href="#cine-work" className="cine-btn cine-hero-fade mt-9">Scroll ↓</a>
      </div>
    </section>
  )
}
