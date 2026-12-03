'use client'

import { useEffect, useRef } from 'react'
import './PondCursor.css'

const MAX_RIPPLES = 14 // hard cap so fast mouse movement never floods the DOM
const STEP = 80 // px of mouse travel between two move-ripples

const INTERACTIVE =
  'a,button,summary,select,label,[role="button"],input[type="checkbox"],input[type="radio"],input[type="range"],.cursor-pointer,.cursor-grab,.cursor-zoom-in'
const TEXT_FIELD = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]),textarea,[contenteditable="true"]'
const NATIVE_ONLY = '.cursor-none,[data-native-cursor],iframe' // these areas draw their own cursor

export default function PondCursor({ accent }) {
  const layerRef = useRef(null)
  const ringRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    // touch / coarse pointers: no custom cursor at all
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const layer = layerRef.current
    const ring = ringRef.current
    const dot = dotRef.current
    if (!layer || !ring || !dot) return

    const pos = { x: -100, y: -100 }
    const lag = { x: -100, y: -100 }
    let travelled = 0
    let last = null
    let raf = 0
    let seen = false
    let hidden = false

    const show = (v) => {
      hidden = !v
      ring.classList.toggle('is-visible', v && seen)
      dot.classList.toggle('is-visible', v && seen)
    }

    const ripple = (x, y, { size = 110, duration = 900, delay = 0 } = {}) => {
      if (reduce || layer.childElementCount > MAX_RIPPLES + 2) return
      const el = document.createElement('span')
      el.className = 'pond-ripple'
      el.style.left = `${x}px`
      el.style.top = `${y}px`
      el.style.setProperty('--s', `${size}px`)
      el.style.setProperty('--d', `${duration}ms`)
      el.style.setProperty('--delay', `${delay}ms`)
      el.addEventListener('animationend', () => el.remove(), { once: true })
      layer.appendChild(el)
    }

    const tick = () => {
      // ring trails the dot a little (water-like drag); reduced motion = no trailing
      const k = reduce ? 1 : 0.18
      lag.x += (pos.x - lag.x) * k
      lag.y += (pos.y - lag.y) * k
      ring.style.transform = `translate3d(${lag.x}px,${lag.y}px,0)`
      if (Math.abs(pos.x - lag.x) > 0.1 || Math.abs(pos.y - lag.y) > 0.1) {
        raf = requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }

    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      pos.x = e.clientX
      pos.y = e.clientY
      dot.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`

      if (!seen) {
        seen = true
        lag.x = pos.x
        lag.y = pos.y
        show(!hidden)
      }

      if (last) travelled += Math.hypot(pos.x - last.x, pos.y - last.y)
      last = { x: pos.x, y: pos.y }
      if (travelled > STEP) {
        travelled = 0
        if (!hidden) ripple(pos.x, pos.y)
      }

      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onOver = (e) => {
      const t = e.target instanceof Element ? e.target : null
      if (!t) return
      const own = !!t.closest(NATIVE_ONLY) || !!t.closest(TEXT_FIELD)
      show(!own)
      ring.classList.toggle('is-hover', !own && !!t.closest(INTERACTIVE))
    }

    const onDown = (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return
      ring.classList.add('is-down')
      if (hidden) return
      ripple(e.clientX, e.clientY, { size: 90, duration: 700 })
      ripple(e.clientX, e.clientY, { size: 170, duration: 1100, delay: 110 })
    }
    const onUp = () => ring.classList.remove('is-down')

    const onLeave = () => show(false)
    const onEnter = () => show(true)

    document.documentElement.classList.add('pond-on')
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    document.documentElement.addEventListener('mouseenter', onEnter)

    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('pond-on')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      document.documentElement.removeEventListener('mouseenter', onEnter)
    }
  }, [])

  const style = /^#[0-9a-fA-F]{6}$/.test(accent || '') ? { '--pond': accent } : undefined

  return (
    <div ref={layerRef} className="pond-layer" style={style} aria-hidden="true">
      <div ref={ringRef} className="pond-ring">
        <div className="pond-ring-i" />
      </div>
      <div ref={dotRef} className="pond-dot">
        <div className="pond-dot-i" />
      </div>
    </div>
  )
}
