'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from '../../lib/motion.js'
import { useSiteContent } from '../SiteContentProvider.jsx'

export default function CinePreloader({ onComplete }) {
  const { homepage: hp } = useSiteContent()
  const [n, setN] = useState(0)
  const root = useRef(null)
  const done = useRef(false)

  useEffect(() => {
    const counter = { v: 0 }
    const tween = gsap.to(counter, {
      v: 100,
      duration: 1.1,
      ease: 'power2.inOut',
      onUpdate: () => setN(Math.round(counter.v)),
      onComplete: () => {
        if (done.current) return
        done.current = true
        gsap.to(root.current, { yPercent: -100, duration: 0.7, ease: 'power4.inOut', delay: 0.05, onComplete })
      }
    })
    return () => tween.kill()
  }, [onComplete])

  return (
    <div ref={root} className="cine-pre cine-root" role="status" aria-label="Loading">
      <div className="cine-mono flex justify-between"><span>{hp.preloaderLeft}</span><span>{hp.preloaderRight}</span></div>
      <div className="cine-pre-num">{String(n).padStart(3, '0')}</div>
      <div className="cine-mono flex justify-between"><span>{hp.preloaderBottomLeft}</span><span>{hp.preloaderBottomRight}</span></div>
    </div>
  )
}
