export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

export function drawBackground(ctx, layout) {
  const { width: w, height: h, theme: t } = layout
  const bg = ctx.createLinearGradient(0, 0, w * 0.4, h)
  bg.addColorStop(0, t.bg[0])
  bg.addColorStop(0.55, t.bg[1])
  bg.addColorStop(1, t.bg[2])
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const aurora = (cx, cy, r, color) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  aurora(w * 0.86, h * 0.08, w * 0.7, t.glow)
  aurora(w * 0.1, h * 0.92, w * 0.65, t.glow2)
  aurora(w * 0.5, h * 0.45, w * 0.5, t.glow2)

  // Deterministic grain: the same seed every render, so the preview never flickers.
  let seed = 42
  const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
  ctx.fillStyle = t.mode === 'dark' ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.025)'
  for (let i = 0; i < 520; i += 1) {
    ctx.fillRect(rand() * w, rand() * h, 1.6, 1.6)
  }

  ctx.strokeStyle = t.grid
  ctx.lineWidth = 1
  for (let gy = 0; gy < h; gy += 96) {
    ctx.beginPath()
    ctx.moveTo(0, gy)
    ctx.lineTo(w, gy)
    ctx.stroke()
  }
}
