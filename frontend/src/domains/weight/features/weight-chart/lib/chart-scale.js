import { formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'

export const DAY_MS = 86400000
// Chart padding: left room for the y labels, bottom room for the date ticks.
export const CHART_PAD = { l: 40, r: 24, t: 28, b: 34 }

// Rolling 7-day average plus the deltas the tooltip reads, on a time-sorted copy of the points.
export function enrichWeightPoints(points, targetW) {
  if (!points || points.length === 0) return []
  const sorted = [...points].sort((a, b) => a.t - b.t)

  return sorted.map((pt, idx) => {
    const windowStart = pt.t - 7 * DAY_MS
    const windowPts = sorted.filter(p => p.t >= windowStart && p.t <= pt.t)
    const sum = windowPts.reduce((acc, p) => acc + Number(p.y), 0)
    const ma7 = windowPts.length > 0 ? Math.round((sum / windowPts.length) * 10) / 10 : pt.y

    const prev = idx > 0 ? sorted[idx - 1] : null
    const deltaPrev = prev ? Math.round((pt.y - prev.y) * 10) / 10 : null
    const deltaGoal = targetW != null ? Math.round((pt.y - targetW) * 10) / 10 : null

    return { ...pt, idx, ma7, deltaPrev, deltaGoal }
  })
}

// A flat series would draw a vertical cliff, so the domain never spans less than 3.5 kg.
function paddedDomain(min, max) {
  const MIN_SPAN = 3.5
  if (max - min < MIN_SPAN) {
    const mid = (min + max) / 2
    return [mid - MIN_SPAN / 2, mid + MIN_SPAN / 2]
  }
  const pad = Math.max(0.8, (max - min) * 0.14)
  return [min - pad, max + pad]
}

function niceTicks(min, max) {
  const rawStep = (max - min) / 4
  const pow = Math.pow(10, Math.floor(Math.log10(rawStep)))
  let step = 5 * pow
  for (const m of [0.5, 1, 2, 2.5, 5, 10]) {
    if (rawStep <= m * pow) {
      step = m * pow
      break
    }
  }
  const ticks = []
  const startTick = Math.ceil(min / step) * step
  for (let v = startTick; v <= max + 1e-6; v += step) {
    ticks.push(Math.round(v * 10) / 10)
  }
  return ticks
}

export function yDomain({ enrichedPoints, showMa7, showGoal, targetW }) {
  if (enrichedPoints.length === 0) {
    return { ymin: 60, ymax: 90, yTicks: [60, 70, 80, 90] }
  }
  let allY = enrichedPoints.map(p => p.y)
  if (showMa7 && enrichedPoints.length >= 4) {
    allY = allY.concat(enrichedPoints.map(p => p.ma7))
  }
  if (showGoal && targetW != null && isFinite(targetW)) {
    allY.push(targetW)
  }

  const [ymin, ymax] = paddedDomain(Math.min(...allY), Math.max(...allY))
  return { ymin, ymax, yTicks: niceTicks(ymin, ymax) }
}

export function buildScales({ enrichedPoints, W, H, ymin, ymax }) {
  const t0 = enrichedPoints[0]?.t || 0
  const t1 = enrichedPoints[enrichedPoints.length - 1]?.t || t0 + 1
  const getX = t => {
    if (t1 === t0) return (CHART_PAD.l + W - CHART_PAD.r) / 2
    return CHART_PAD.l + ((t - t0) / (t1 - t0)) * (W - CHART_PAD.l - CHART_PAD.r)
  }
  const getY = y => {
    const f = (y - ymin) / (ymax - ymin)
    return CHART_PAD.t + (1 - f) * (H - CHART_PAD.t - CHART_PAD.b)
  }
  return { t0, t1, getX, getY }
}

// 3 to 5 evenly spaced date labels, snapped to the nearest recorded day.
export function xDateTicks({ enrichedPoints, t0, t1, W, isFa, getX }) {
  if (enrichedPoints.length <= 1) return []
  const count = W < 420 ? 3 : 5
  const ticks = []
  for (let i = 0; i < count; i++) {
    const t = t0 + ((t1 - t0) * i) / (count - 1)
    const closest = enrichedPoints.reduce((best, p) =>
      Math.abs(p.t - t) < Math.abs(best.t - t) ? p : best
    )
    const x = getX(closest.t)
    const dateStr = isFa
      ? formatPersianDateShort(closest.d || closest.t)
      : new Date(closest.t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ticks.push({ x, text: dateStr, anchor: i === 0 ? 'start' : i === count - 1 ? 'end' : 'middle' })
  }
  return ticks
}

export function toCoords(enrichedPoints, getX, getY, valueOf) {
  return enrichedPoints.map(p => ({ x: Number(getX(p.t).toFixed(1)), y: Number(getY(valueOf(p)).toFixed(1)) }))
}
