'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../lib/motion.js'
import { buildPane, drawCracks, path } from './glass.js'

const CRACK_MS = 260
const FALL_MS = 1700

/** A burst of glass over the parent box: cracks, falls apart once, leaves faint cracks. */
export default function ShatterCanvas({ originX = 0.5, originY = 0.5 }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const still = prefersReducedMotion()
    let pane = null
    let raf = 0
    let w = 0
    let h = 0

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function rest() {
      ctx.clearRect(0, 0, w, h)
      if (pane) drawCracks(ctx, pane, 1, 0.2)
    }

    function smash(x, y) {
      cancelAnimationFrame(raf)
      pane = buildPane(w, h, x, y)
      if (still) return rest()
      const start = performance.now()

      function frame(now) {
        const ms = Math.max(0, now - start) // the first frame can be stamped before `start`
        ctx.clearRect(0, 0, w, h)
        if (ms < CRACK_MS) {
          drawCracks(ctx, pane, ms / CRACK_MS, 0.95)
        } else {
          const t = (ms - CRACK_MS) / 1000
          drawCracks(ctx, pane, 1, Math.max(0.2, 0.95 - t))
          for (const s of pane.shards) {
            const age = Math.max(0, t - s.delay)
            const fade = Math.max(0, 1 - age / (FALL_MS / 1000 - 0.35))
            if (!fade) continue
            ctx.save()
            ctx.translate(s.cx + s.vx * age, s.cy + s.vy * age + 900 * age * age)
            ctx.rotate(s.spin * age)
            ctx.scale(1, Math.cos(s.spin * age * 1.4)) // tumbling
            path(ctx, s.pts)
            const g = ctx.createLinearGradient(-60, -60, 60, 60)
            g.addColorStop(0, `rgba(255,255,255,${(0.04 + s.tint * 0.22) * fade})`)
            g.addColorStop(0.5, `rgba(190,215,235,${0.05 * fade})`)
            g.addColorStop(1, `rgba(255,255,255,${(0.02 + (1 - s.tint) * 0.12) * fade})`)
            ctx.fillStyle = g
            ctx.fill()
            ctx.strokeStyle = `rgba(255,255,255,${0.65 * fade})`
            ctx.stroke()
            ctx.restore()
          }
        }
        if (ms < CRACK_MS + FALL_MS) raf = requestAnimationFrame(frame)
        else rest()
      }
      raf = requestAnimationFrame(frame)
    }

    resize()
    smash(w * originX, h * originY)

    const onResize = () => {
      if (canvas.clientWidth === w && canvas.clientHeight === h) return
      cancelAnimationFrame(raf)
      const sx = canvas.clientWidth / (w || 1)
      const sy = canvas.clientHeight / (h || 1)
      const at = pane ? [pane.ix * sx, pane.iy * sy] : null
      resize()
      if (at) pane = buildPane(w, h, ...at)
      rest()
    }
    const observer = new ResizeObserver(onResize)
    observer.observe(canvas)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [originX, originY])

  return <canvas ref={ref} className="shatter-canvas" aria-hidden="true" />
}
