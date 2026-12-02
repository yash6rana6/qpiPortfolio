'use client'

import { useEffect } from 'react'
import { prefersReducedMotion } from '../../lib/motion.js'

/**
 * Gently auto-scrolls a horizontal rail back and forth.
 * Pauses on hover / touch / focus / drag and while the rail is off-screen,
 * and never runs for people who prefer reduced motion.
 */
export default function useAutoScroll(ref, enabled, dep) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled || prefersReducedMotion()) return

    const SPEED = 0.035 // px per ms (~35px/s)
    const EDGE_PAUSE = 1200
    let raf = 0
    let last = 0
    let pos = el.scrollLeft
    let dir = 1
    let hold = 0 // ms to wait (edges / after user interaction)
    let hovering = false
    let visible = true

    const prevSnap = el.style.scrollSnapType
    el.style.scrollSnapType = 'none' // snapping fights sub-pixel scrolling

    const pause = (ms) => { hold = Math.max(hold, ms) }
    const onEnter = () => { hovering = true }
    const onLeave = () => { hovering = false; pause(1500) }
    const onTouch = () => { hovering = true }
    const onTouchEnd = () => { hovering = false; pause(2500) }
    const onWheel = () => pause(2500)

    const step = (t) => {
      const dt = last ? Math.min(t - last, 64) : 0
      last = t
      const max = el.scrollWidth - el.clientWidth
      const dragging = el.dataset.dragging === 'true'

      // the user scrolled it themselves → follow them instead of snapping back
      if (Math.abs(el.scrollLeft - pos) > 2) { pos = el.scrollLeft; pause(2500) }

      if (hold > 0) {
        hold -= dt
      } else if (visible && !hovering && !dragging && max > 4) {
        pos += dir * SPEED * dt
        if (pos >= max) { pos = max; dir = -1; hold = EDGE_PAUSE }
        else if (pos <= 0) { pos = 0; dir = 1; hold = EDGE_PAUSE }
        el.scrollLeft = pos
      }
      raf = requestAnimationFrame(step)
    }

    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0.15 })
      : null
    io?.observe(el)

    el.addEventListener('mouseenter', onEnter)
    el.addEventListener('mouseleave', onLeave)
    el.addEventListener('focusin', onEnter)
    el.addEventListener('focusout', onLeave)
    el.addEventListener('touchstart', onTouch, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('wheel', onWheel, { passive: true })
    raf = requestAnimationFrame(step)

    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      el.style.scrollSnapType = prevSnap
      el.removeEventListener('mouseenter', onEnter)
      el.removeEventListener('mouseleave', onLeave)
      el.removeEventListener('focusin', onEnter)
      el.removeEventListener('focusout', onLeave)
      el.removeEventListener('touchstart', onTouch)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('wheel', onWheel)
    }
  }, [ref, enabled, dep])
}
