/**
 * Monotone Cubic Spline (Fritsch-Carlson) for smooth, natural weight curves without overshoot
 */
export function coordsToSpline(coords) {
  if (!coords || coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0].x},${coords[0].y}`
  if (coords.length === 2) {
    return `M ${coords[0].x},${coords[0].y} L ${coords[1].x},${coords[1].y}`
  }

  const n = coords.length
  const dxs = []
  const dys = []
  const ms = []
  for (let i = 0; i < n - 1; i++) {
    const dx = coords[i + 1].x - coords[i].x
    const dy = coords[i + 1].y - coords[i].y
    dxs.push(dx)
    dys.push(dy)
    ms.push(dx === 0 ? 0 : dy / dx)
  }

  const tangents = [ms[0]]
  for (let i = 1; i < n - 1; i++) {
    const mPrev = ms[i - 1]
    const mCur = ms[i]
    if (mPrev * mCur <= 0) {
      tangents.push(0)
    } else {
      const dx1 = dxs[i - 1]
      const dx2 = dxs[i]
      tangents.push((3 * (dx1 + dx2)) / ((2 * dx2 + dx1) / mPrev + (dx2 + 2 * dx1) / mCur))
    }
  }
  tangents.push(ms[ms.length - 1])

  let d = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`
  for (let i = 0; i < n - 1; i++) {
    const p1 = coords[i]
    const p2 = coords[i + 1]
    const dx = dxs[i] / 3
    const cp1x = p1.x + dx
    const cp1y = p1.y + tangents[i] * dx
    const cp2x = p2.x - dx
    const cp2y = p2.y - tangents[i + 1] * dx

    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
  }
  return d
}

// Filled area path under main curve
export function areaPathFor(weightSpline, weightCoords, chartH, pad) {
  if (weightCoords.length < 2) return ''
  const lastX = weightCoords[weightCoords.length - 1].x
  const firstX = weightCoords[0].x
  const bottomY = chartH - pad.b
  return `${weightSpline} L ${lastX},${bottomY} L ${firstX},${bottomY} Z`
}
