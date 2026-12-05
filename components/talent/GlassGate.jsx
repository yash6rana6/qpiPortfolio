'use client'

import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../lib/motion.js'
import { buildPane, drawCracks, path } from './glass.js'
import { drawScene } from './gateScene.js'

const CRACK_S = 0.45
const FALL_S = 1.9

/**
 * Full-screen glass pane with a film camera on it. The page behind stays hidden until the visitor
 * taps: cracks run out from that point, the pane (artwork and all) falls apart and the page shows.
 */
export default function GlassGate({ onBreak }) {
  const [phase, setPhase] = useState('idle') // idle | cracking | falling | fading | gone
  const gateRef = useRef(null)
  const canvasRef = useRef(null)
  const hit = useRef(null)
  const onBreakRef = useRef(onBreak)
  onBreakRef.current = onBreak

  useEffect(() => {
    const gate = gateRef.current
    const canvas = canvasRef.current
    if (!gate || !canvas) return
    const ctx = canvas.getContext('2d')
    const still = prefersReducedMotion()
    const accent = getComputedStyle(gate).getPropertyValue('--cine-accent').trim() || '#f2c230'
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    gate.focus({ preventScroll: true })

    let raf = 0
    let timer = 0
    let w = 0
    let h = 0
    let dpr = 1
    let pane = null
    let snapshot = null
    let brokeAt = 0
    let state = 'idle'
    const born = performance.now()

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function open() {
      root.style.overflow = previousOverflow
      onBreakRef.current?.()
    }

    function finish() {
      setPhase('gone')
      // e.g. coming back from sign in with /talent#apply
      const target = window.location.hash && document.getElementById(window.location.hash.slice(1))
      if (target) target.scrollIntoView({ behavior: 'smooth' })
    }

    function fall(age) {
      ctx.clearRect(0, 0, w, h)
      for (const s of pane.shards) {
        const a = Math.max(0, age - s.delay)
        const fade = Math.max(0, 1 - Math.max(0, a - 0.5) / 0.9)
        if (!fade) continue
        // only copy the part of the picture this piece covers
        const xs = s.pts.map((p) => p[0])
        const ys = s.pts.map((p) => p[1])
        const left = Math.max(Math.min(...xs) + s.cx, 0)
        const top = Math.max(Math.min(...ys) + s.cy, 0)
        const width = Math.min(Math.max(...xs) + s.cx, w) - left
        const height = Math.min(Math.max(...ys) + s.cy, h) - top
        if (width <= 0 || height <= 0) continue

        ctx.save()
        ctx.globalAlpha = fade
        ctx.translate(s.cx + s.vx * a, s.cy + s.vy * a + 1100 * a * a)
        ctx.rotate(s.spin * a)
        ctx.scale(1, Math.cos(s.spin * a * 1.3))
        path(ctx, s.pts)
        ctx.save()
        ctx.clip()
        ctx.drawImage(snapshot, left * dpr, top * dpr, width * dpr, height * dpr, left - s.cx, top - s.cy, width, height)
        ctx.fillStyle = `rgba(210,230,245,${Math.min(a * 2, 1) * s.tint * 0.2})`
        ctx.fill()
        ctx.restore()
        ctx.strokeStyle = `rgba(255,255,255,${a ? 0.7 : 0.35})`
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.restore()
      }
    }

    function frame(now) {
      if (state === 'idle') {
        if (canvas.clientWidth !== w || canvas.clientHeight !== h) resize()
        drawScene(ctx, w, h, still ? 0.8 : (now - born) / 1000, accent)
        if (!still) raf = requestAnimationFrame(frame)
        return
      }
      const age = Math.max(0, (now - brokeAt) / 1000)
      if (state === 'cracking') {
        const k = Math.min(age / CRACK_S, 1)
        const shake = (1 - k) * 7
        ctx.fillStyle = '#050505'
        ctx.fillRect(0, 0, w, h)
        ctx.save()
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake)
        ctx.drawImage(snapshot, 0, 0, w, h)
        drawCracks(ctx, pane, Math.min(k * 1.6, 1), 0.95)
        ctx.restore()
        if (k === 1) {
          state = 'falling'
          brokeAt = now
          setPhase('falling')
          open()
        }
      } else {
        fall(age)
        if (age > FALL_S) return finish()
      }
      raf = requestAnimationFrame(frame)
    }

    hit.current = (x, y) => {
      if (state !== 'idle') return
      cancelAnimationFrame(raf)
      if (still) {
        // reduced motion: no flying pieces, just fade the pane away
        state = 'fading'
        setPhase('fading')
        open()
        timer = setTimeout(finish, 420)
        return
      }
      snapshot = document.createElement('canvas')
      snapshot.width = canvas.width
      snapshot.height = canvas.height
      snapshot.getContext('2d').drawImage(canvas, 0, 0)
      pane = buildPane(w, h, x ?? w / 2, y ?? h / 2)
      brokeAt = performance.now()
      state = 'cracking'
      setPhase('cracking')
      raf = requestAnimationFrame(frame)
    }

    // keyboard users must not tab into the page that is still hidden behind the glass
    const trap = (e) => {
      if (state === 'idle' && e.key === 'Tab') {
        e.preventDefault()
        gate.focus()
      }
    }
    const redraw = () => {
      if (still && state === 'idle') raf = requestAnimationFrame(frame)
    }
    window.addEventListener('keydown', trap)
    window.addEventListener('resize', redraw)
    resize()
    drawScene(ctx, w, h, 0.8, accent)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      window.removeEventListener('keydown', trap)
      window.removeEventListener('resize', redraw)
      root.style.overflow = previousOverflow
    }
  }, [])

  if (phase === 'gone') return null

  return (
    <button
      ref={gateRef}
      type="button"
      className="shatter-gate"
      data-phase={phase}
      aria-label="Tap to enter the Talent Hunt"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        const keyboard = e.detail === 0
        hit.current?.(keyboard ? undefined : e.clientX - r.left, keyboard ? undefined : e.clientY - r.top)
      }}
    >
      <canvas ref={canvasRef} className="shatter-canvas" aria-hidden="true" />
      <span className="cine-mono shatter-gate-hint" aria-hidden="true"><span className="cine-rec-dot" />Tap to enter</span>
    </button>
  )
}
