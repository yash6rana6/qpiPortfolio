// Deterministic "torn paper" edge as a CSS clip-path (no randomness -> no hydration mismatch).
// side 'top'    : jagged along the top, solid below   (strip that overlaps the section above)
// side 'bottom' : jagged along the bottom, solid above (notes / paper scraps)
export function tornPolygon(seed = 1, steps = 56, amp = 26, side = 'top') {
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const r = Math.abs(Math.sin((i + 1) * 12.9898 * seed + seed) * 43758.5453) % 1
    const x = ((i / steps) * 100).toFixed(2)
    const d = (r * amp).toFixed(1)
    pts.push(side === 'top' ? `${x}% ${d}px` : `${x}% calc(100% - ${d}px)`)
  }
  return side === 'top'
    ? `polygon(0% 100%, ${pts.join(', ')}, 100% 100%)`
    : `polygon(0% 0%, ${pts.join(', ')}, 100% 0%)`
}
