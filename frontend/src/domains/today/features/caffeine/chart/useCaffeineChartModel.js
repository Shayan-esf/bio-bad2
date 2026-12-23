import { useMemo } from 'react'
import {
  caffeineRemaining,
  calcBedtime,
  calcCaffeineCutoff,
  SLEEP_THRESHOLD_MG,
  formatTime24,
} from '../../../../nutrition/lib/caffeine/caffeine.js'

export function useCaffeineChartModel({ entries, settings, dayDate, now, isFa }) {
  const d = dayDate instanceof Date ? dayDate : new Date(dayDate)
  const bed = useMemo(() => calcBedtime(d, settings), [d, settings])
  const cutoff = useMemo(() => calcCaffeineCutoff(d, settings), [d, settings])

  // Window starts at 06:00 by default, or earlier (00:00) if now or any logged entry is before 06:00
  const start = useMemo(() => {
    const defaultStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 6, 0, 0)
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0)
    const earliestEntryMs = entries.reduce((min, e) => {
      const t = new Date(e?.at).getTime()
      return Number.isFinite(t) && t >= dayStart.getTime() && t < min ? t : min
    }, defaultStart.getTime())
    const isSameDayAsNow =
      now.getFullYear() === d.getFullYear() &&
      now.getMonth() === d.getMonth() &&
      now.getDate() === d.getDate()
    const targetMs = Math.min(
      defaultStart.getTime(),
      earliestEntryMs,
      isSameDayAsNow ? now.getTime() : defaultStart.getTime(),
    )
    if (targetMs < defaultStart.getTime()) {
      return dayStart
    }
    return defaultStart
  }, [d, entries, now])
  const end = useMemo(() => new Date(bed.getTime() + 60 * 60 * 1000), [bed])
  const totalMinutes = Math.max(60, (end.getTime() - start.getTime()) / (1000 * 60))

  const nowMs = now.getTime()
  const nowFraction = Math.max(0, Math.min(1, (nowMs - start.getTime()) / (totalMinutes * 60 * 1000)))
  const cutoffFrac = Math.max(0, Math.min(1, (cutoff.getTime() - start.getTime()) / (totalMinutes * 60 * 1000)))
  const bedFrac = Math.max(0, Math.min(1, (bed.getTime() - start.getTime()) / (totalMinutes * 60 * 1000)))

  // Sample points along the curve, including exact step-up points at every logged entry time
  const SAMPLES = 80
  const points = useMemo(() => {
    const startMs = start.getTime()
    const spanMs = totalMinutes * 60 * 1000
    const halfLife = settings.halfLifeHours || 5.5
    const timestamps = []
    for (let i = 0; i <= SAMPLES; i++) {
      timestamps.push(startMs + (i / SAMPLES) * spanMs)
    }
    for (const e of entries) {
      const et = new Date(e?.at).getTime()
      if (!Number.isFinite(et) || et < startMs || et > startMs + spanMs) continue
      if (et > startMs) timestamps.push(et - 1000)
      timestamps.push(et)
    }
    timestamps.sort((a, b) => a - b)
    const list = []
    for (const ms of timestamps) {
      if (list.length && Math.abs(list[list.length - 1].ms - ms) < 500) continue
      const frac = Math.max(0, Math.min(1, (ms - startMs) / spanMs))
      const t = new Date(ms)
      const val = caffeineRemaining(entries, t, halfLife)
      list.push({ ms, frac, val, time: t })
    }
    return list
  }, [entries, settings, start, totalMinutes])

  const workoutTargetMg = settings.preWorkoutTarget || 200

  const maxVal = useMemo(() => {
    const highest = points.reduce((m, p) => Math.max(m, p.val), 0)
    return Math.max(80, Math.max(highest, workoutTargetMg, SLEEP_THRESHOLD_MG) * 1.25)
  }, [points, workoutTargetMg])

  // Chart dimensions inside SVG (taller for crisp mobile readability)
  const width = 360
  const height = 195
  const padTop = 28
  const padBottom = 28
  const padLeft = 42
  const padRight = 16
  const plotWidth = width - padLeft - padRight
  const plotHeight = height - padTop - padBottom

  const getX = frac => padLeft + frac * plotWidth
  const getY = val => padTop + (1 - val / maxVal) * plotHeight
  const thresholdY = getY(SLEEP_THRESHOLD_MG)
  const workoutTargetY = getY(workoutTargetMg)

  // Path generator
  const areaPath = useMemo(() => {
    if (points.length < 2) return ''
    let p = `M ${getX(0)} ${getY(0)}`
    for (const pt of points) {
      p += ` L ${getX(pt.frac).toFixed(1)} ${getY(pt.val).toFixed(1)}`
    }
    p += ` L ${getX(1)} ${padTop + plotHeight} L ${getX(0)} ${padTop + plotHeight} Z`
    return p
  }, [points, maxVal])

  const pastPath = useMemo(() => {
    if (points.length < 2) return ''
    const pastPts = points.filter(p => p.frac <= nowFraction)
    if (pastPts.length === 0) return ''
    let p = `M ${getX(pastPts[0].frac).toFixed(1)} ${getY(pastPts[0].val).toFixed(1)}`
    for (let i = 1; i < pastPts.length; i++) {
      p += ` L ${getX(pastPts[i].frac).toFixed(1)} ${getY(pastPts[i].val).toFixed(1)}`
    }
    const nowVal = caffeineRemaining(entries, now, settings.halfLifeHours)
    p += ` L ${getX(nowFraction).toFixed(1)} ${getY(nowVal).toFixed(1)}`
    return p
  }, [points, nowFraction, entries, now, settings, maxVal])

  const futurePath = useMemo(() => {
    if (points.length < 2) return ''
    const nowVal = caffeineRemaining(entries, now, settings.halfLifeHours)
    let p = `M ${getX(nowFraction).toFixed(1)} ${getY(nowVal).toFixed(1)}`
    const futurePts = points.filter(p => p.frac > nowFraction)
    for (const pt of futurePts) {
      p += ` L ${getX(pt.frac).toFixed(1)} ${getY(pt.val).toFixed(1)}`
    }
    return p
  }, [points, nowFraction, entries, now, settings, maxVal])

  // Calculation 1: When does caffeine effect end? (sub-perceptual threshold <= 20mg)
  const currentMg = useMemo(() => {
    return Math.round(caffeineRemaining(entries, now, settings.halfLifeHours))
  }, [entries, now, settings.halfLifeHours])

  const clearedTime = useMemo(() => {
    if (!entries.length || currentMg <= 20) return null
    const halfLife = settings.halfLifeHours || 5.5
    // currentMg * 0.5^(dt/halfLife) = 20 => dt = halfLife * log2(currentMg/20)
    const hoursToClear = halfLife * Math.log2(currentMg / 20)
    return new Date(now.getTime() + hoursToClear * 3600 * 1000)
  }, [entries.length, currentMg, now, settings.halfLifeHours])

  const clearedFrac = useMemo(() => {
    if (!clearedTime) return null
    const frac = (clearedTime.getTime() - start.getTime()) / (totalMinutes * 60 * 1000)
    if (frac < 0 || frac > 1) return null
    return frac
  }, [clearedTime, start, totalMinutes])

  // Markers for consumed drinks
  const drinkMarkers = useMemo(() => {
    return entries.map(e => {
      const entryTime = new Date(e.at).getTime()
      const frac = (entryTime - start.getTime()) / (totalMinutes * 60 * 1000)
      if (frac < 0 || frac > 1) return null
      const val = caffeineRemaining(entries, new Date(entryTime), settings.halfLifeHours)
      return {
        id: e.id,
        name: e.name,
        mg: e.mg,
        frac,
        x: getX(frac),
        y: getY(val),
      }
    }).filter(Boolean)
  }, [entries, start, totalMinutes, settings, maxVal])

  // Clean round-hour ticks along the X-axis (no weird 06:56 / 13:52 minutes)
  const timeTicks = useMemo(() => {
    const startMs = start.getTime()
    const spanMs = totalMinutes * 60 * 1000
    const spanHours = spanMs / 3600000
    const stepHours = spanHours > 20 ? 6 : spanHours > 12 ? 4 : 3
    const firstHour = new Date(startMs)
    const remainder = firstHour.getHours() % stepHours
    const aligned = new Date(startMs)
    aligned.setMinutes(0, 0, 0)
    if (remainder !== 0 || firstHour.getMinutes() > 0) {
      aligned.setHours(aligned.getHours() + (stepHours - remainder))
    }
    const ticks = []
    for (let ms = aligned.getTime(); ms <= startMs + spanMs; ms += stepHours * 3600000) {
      const frac = (ms - startMs) / spanMs
      if (frac < 0.02 || frac > 0.98) continue
      const dt = new Date(ms)
      ticks.push({ frac, x: getX(frac), label: formatTime24(dt, isFa) })
    }
    if (!ticks.length) {
      return [0, 0.5, 1].map(frac => ({
        frac,
        x: getX(frac),
        label: formatTime24(new Date(startMs + frac * spanMs), isFa),
      }))
    }
    return ticks
  }, [start, totalMinutes, isFa, plotWidth])

  const isNowInDangerZone = now.getTime() >= cutoff.getTime()
  const cutoffStr = formatTime24(cutoff, isFa)
  const clearedStr = clearedTime ? formatTime24(clearedTime, isFa) : null

  return {
    d, bed, cutoff, start, totalMinutes,
    nowFraction, cutoffFrac, bedFrac,
    points, workoutTargetMg, maxVal,
    width, height, padTop, padBottom, padLeft, padRight, plotWidth, plotHeight,
    getX, getY, thresholdY, workoutTargetY,
    areaPath, pastPath, futurePath,
    currentMg, clearedTime, clearedFrac,
    drinkMarkers, timeTicks,
    isNowInDangerZone, cutoffStr, clearedStr,
  }
}