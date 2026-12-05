// Broken-glass geometry shared by the entry gate and the success card.
const SPOKES = 15

// A broken pane around one impact point: jittered spokes x rings -> glass polygons.
export function buildPane(w, h, ix, iy) {
  const reach = Math.hypot(Math.max(ix, w - ix), Math.max(iy, h - iy)) * 1.15
  const radii = [0.045, 0.1, 0.19, 0.34, 0.56, 1].map((r) => r * reach)
  const angles = Array.from({ length: SPOKES }, (_, i) => ((i + Math.random() * 0.7) / SPOKES) * Math.PI * 2)
  const rings = [
    angles.map(() => [ix, iy]),
    ...radii.map((r, k) =>
      angles.map((a) => {
        const j = k === radii.length - 1 ? 1 : 0.78 + Math.random() * 0.44
        return [ix + Math.cos(a) * r * j, iy + Math.sin(a) * r * j]
      })
    )
  ]

  const shards = []
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < SPOKES; i++) {
      const n = (i + 1) % SPOKES
      const pts = k === 0 ? [rings[0][i], rings[1][i], rings[1][n]] : [rings[k][i], rings[k + 1][i], rings[k + 1][n], rings[k][n]]
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length
      const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
      const dist = Math.hypot(cx - ix, cy - iy)
      const push = 40 + Math.random() * 220 * (1 - Math.min(dist / reach, 1))
      const dir = Math.atan2(cy - iy, cx - ix)
      shards.push({
        pts: pts.map(([x, y]) => [x - cx, y - cy]),
        cx,
        cy,
        vx: Math.cos(dir) * push,
        vy: Math.sin(dir) * push - 60,
        spin: (Math.random() - 0.5) * 3,
        delay: (dist / reach) * 0.35,
        tint: Math.random()
      })
    }
  }
  return { shards, rings, reach, ix, iy }
}

export function path(ctx, pts) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
}

// The cracks that stay on the glass after the pieces have fallen.
export function drawCracks(ctx, pane, progress, alpha) {
  const { rings, ix, iy, reach } = pane
  const limit = reach * progress
  ctx.save()
  ctx.beginPath()
  ctx.arc(ix, iy, limit, 0, Math.PI * 2)
  ctx.clip()
  ctx.lineWidth = 1
  for (let i = 0; i < SPOKES; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`
    ctx.beginPath()
    rings.forEach((ring, k) => (k ? ctx.lineTo(...ring[i]) : ctx.moveTo(ix, iy)))
    ctx.stroke()
  }
  for (let k = 1; k <= 3; k++) {
    ctx.strokeStyle = `rgba(255,255,255,${alpha * (1 - k * 0.2)})`
    ctx.beginPath()
    for (let i = 0; i <= SPOKES; i++) {
      if (i % 4 === k) ctx.moveTo(...rings[k][i % SPOKES])
      else if (i === 0) ctx.moveTo(...rings[k][0])
      else ctx.lineTo(...rings[k][i % SPOKES])
    }
    ctx.stroke()
  }
  ctx.restore()
}
