// The artwork painted on the entry glass: a movie camera, spinning reels, running film and a clapper.
// Pure canvas drawing, so the very same pixels can be cut into shards when the glass breaks.

const TAU = Math.PI * 2
const line = (a) => `rgba(244,244,242,${a})`

function box(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function circle(ctx, x, y, r) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
}

function paint(ctx, fill, stroke, width = 2) {
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}

function reel(ctx, x, y, r, angle, accent) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  circle(ctx, 0, 0, r)
  paint(ctx, '#101216', line(0.9))
  circle(ctx, 0, 0, r * 0.86)
  paint(ctx, null, line(0.25), 1)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU
    circle(ctx, Math.cos(a) * r * 0.53, Math.sin(a) * r * 0.53, r * 0.23)
    paint(ctx, '#050505', line(0.7), 1.5)
  }
  circle(ctx, 0, 0, r * 0.16)
  paint(ctx, accent, null)
  ctx.restore()
}

function filmStrip(ctx, y, tilt, width, t, speed, alpha) {
  const frame = 96
  ctx.save()
  ctx.translate(width / 2, y)
  ctx.rotate(tilt)
  ctx.globalAlpha = alpha
  const half = width * 0.8
  ctx.fillStyle = '#15171c'
  ctx.fillRect(-half, -38, half * 2, 76)
  const shift = (((t * speed) % frame) + frame) % frame
  for (let x = -half - frame + shift; x < half; x += frame) {
    ctx.strokeStyle = line(0.45)
    ctx.lineWidth = 1
    ctx.strokeRect(x + 7, -22, frame - 14, 44)
    ctx.fillStyle = line(0.75)
    for (let k = 0; k < 4; k++) {
      ctx.fillRect(x + 8 + k * 23, -33, 10, 6)
      ctx.fillRect(x + 8 + k * 23, 27, 10, 6)
    }
  }
  ctx.restore()
}

function clapper(ctx, x, y, s, t, accent) {
  const snap = Math.max(0, Math.sin(t * 1.7)) * 0.32
  ctx.save()
  ctx.translate(x, y + Math.sin(t * 1.1) * 6)
  ctx.scale(s, s)
  ctx.rotate(-0.14)
  box(ctx, -58, -12, 116, 72, 5)
  paint(ctx, '#101216', line(0.85))
  ctx.fillStyle = line(0.35)
  ctx.fillRect(-44, 12, 88, 2)
  ctx.fillRect(-44, 32, 54, 2)
  const stick = (angle) => {
    ctx.save()
    ctx.translate(-58, -14)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.rect(0, -18, 116, 18)
    paint(ctx, '#f4f4f2', null)
    ctx.clip()
    ctx.fillStyle = '#0b0b0b'
    for (let i = 0; i < 6; i++) {
      ctx.beginPath()
      ctx.moveTo(i * 24, -18)
      ctx.lineTo(i * 24 + 12, -18)
      ctx.lineTo(i * 24, 0)
      ctx.lineTo(i * 24 - 12, 0)
      ctx.fill()
    }
    ctx.restore()
  }
  stick(-snap)
  circle(ctx, -51, -14, 4)
  paint(ctx, accent, null)
  ctx.restore()
}

function movieCamera(ctx, t, accent) {
  // tripod
  ctx.lineCap = 'round'
  for (const [x, y] of [[-105, 235], [0, 250], [105, 235]]) {
    ctx.beginPath()
    ctx.moveTo(0, 100)
    ctx.lineTo(x, y)
    ctx.strokeStyle = line(0.7)
    ctx.lineWidth = 5
    ctx.stroke()
  }
  box(ctx, -28, 80, 56, 24, 4)
  paint(ctx, '#15171c', line(0.8))

  // reels sit behind the body
  reel(ctx, -76, -112, 70, t * 1.6, accent)
  reel(ctx, 62, -98, 55, t * 2.1, accent)

  // viewfinder
  ctx.beginPath()
  ctx.moveTo(-140, -22)
  ctx.lineTo(-192, -40)
  ctx.lineTo(-192, 30)
  ctx.lineTo(-140, 14)
  ctx.closePath()
  paint(ctx, '#15171c', line(0.8))

  // lens hood
  ctx.beginPath()
  ctx.moveTo(128, -18)
  ctx.lineTo(206, -52)
  ctx.lineTo(206, 76)
  ctx.lineTo(128, 42)
  ctx.closePath()
  paint(ctx, '#15171c', line(0.9))
  ctx.beginPath()
  ctx.ellipse(206, 12, 11, 64, 0, 0, TAU)
  paint(ctx, '#050505', line(0.9))

  // body
  const body = ctx.createLinearGradient(-140, -50, 130, 100)
  body.addColorStop(0, '#23272e')
  body.addColorStop(1, '#0b0c0f')
  box(ctx, -142, -50, 272, 132, 16)
  paint(ctx, body, line(0.9))

  // aperture with turning blades and a play mark
  ctx.save()
  ctx.translate(-30, 16)
  circle(ctx, 0, 0, 50)
  paint(ctx, '#050505', line(0.9))
  ctx.rotate(-t * 0.5)
  for (let i = 0; i < 8; i++) {
    ctx.rotate(TAU / 8)
    ctx.beginPath()
    ctx.moveTo(24, 0)
    ctx.lineTo(44, 22)
    paint(ctx, null, line(0.45), 1.5)
  }
  ctx.restore()
  const beat = 1 + Math.sin(t * 3) * 0.1
  ctx.beginPath()
  ctx.moveTo(-30 - 10 * beat, 16 - 16 * beat)
  ctx.lineTo(-30 + 18 * beat, 16)
  ctx.lineTo(-30 - 10 * beat, 16 + 16 * beat)
  ctx.closePath()
  paint(ctx, accent, null)

  // record lamp and vents
  circle(ctx, 98, -26, 7)
  paint(ctx, Math.floor(t * 1.6) % 2 ? '#ff4d4d' : '#5a1c1c', null)
  ctx.fillStyle = line(0.35)
  for (let i = 0; i < 4; i++) ctx.fillRect(48, 22 + i * 11, 60, 3)
}

/** Paints one frame. t is in seconds. */
export function drawScene(ctx, w, h, t, accent) {
  const bg = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.75)
  bg.addColorStop(0, '#1b2027')
  bg.addColorStop(0.55, '#0a0b0e')
  bg.addColorStop(1, '#040404')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  filmStrip(ctx, h * 0.19, -0.16, w, t, 46, 0.5)
  filmStrip(ctx, h * 0.8, 0.12, w, t, -62, 0.4)

  const s = Math.min(w / 470, h / 640, 1.45)
  const cx = w / 2 - 6 * s
  const cy = h * 0.5 - 12 * s

  // projector light thrown from the lens
  const beam = ctx.createLinearGradient(cx + 206 * s, 0, w, 0)
  beam.addColorStop(0, `rgba(215,232,245,${0.17 + Math.sin(t * 23) * 0.015})`)
  beam.addColorStop(1, 'rgba(215,232,245,0)')
  ctx.beginPath()
  ctx.moveTo(cx + 208 * s, cy - 48 * s)
  ctx.lineTo(w, cy - h * 0.28)
  ctx.lineTo(w, cy + h * 0.32)
  ctx.lineTo(cx + 208 * s, cy + 72 * s)
  paint(ctx, beam, null)

  ctx.save()
  ctx.translate(cx, cy + Math.sin(t * 1.4) * 5)
  ctx.scale(s, s)
  movieCamera(ctx, t, accent)
  ctx.restore()

  clapper(ctx, w * 0.17, h * (w < 700 ? 0.12 : 0.7), Math.min(s, 1.1) * 0.85, t, accent)
  reel(ctx, w * 0.86, h * (w < 700 ? 0.86 : 0.23) + Math.cos(t) * 8, 46 * Math.min(s, 1.1), -t * 0.9, accent)

  // reflections that tell you it is glass
  const sweep = ((t * 0.16) % 1.6) * (w + h) - h * 0.4
  for (const [offset, width, alpha] of [[0, 90, 0.07], [150, 28, 0.05]]) {
    ctx.beginPath()
    ctx.moveTo(sweep + offset, 0)
    ctx.lineTo(sweep + offset + width, 0)
    ctx.lineTo(sweep + offset + width - h * 0.45, h)
    ctx.lineTo(sweep + offset - h * 0.45, h)
    paint(ctx, `rgba(255,255,255,${alpha})`, null)
  }
}
