import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { weekStartOf, todayISO } from '@shared/lib/i18n/format.js'
import { getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { weeklyWeights } from '../../../workout/lib/history/bodyweight.js'
import WeightCardHeader from './WeightCardHeader.jsx'
import WeightSparklineChart from './WeightSparklineChart.jsx'
import WeightBiometricsGrid from './WeightBiometricsGrid.jsx'
import WeightEmptyState from './WeightEmptyState.jsx'

function coordsToSmoothPath(coords) {
  if (!coords || coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0].x},${coords[0].y}`
  if (coords.length === 2) {
    return `M ${coords[0].x},${coords[0].y} L ${coords[1].x},${coords[1].y}`
  }
  let d = `M ${coords[0].x},${coords[0].y}`
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i === 0 ? 0 : i - 1]
    const p1 = coords[i]
    const p2 = coords[i + 1]
    const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
  }
  return d
}

export default function TodayWeightCard({ S, nav }) {
  const [activePointIdx, setActivePointIdx] = useState(null)
  const isFa = baseLang(getLang()) === 'fa'
  const list = S?.bodyweight || []
  const hasData = list.length > 0
  const unit = S?.unit || 'kg'
  const targetW = S?.targetW ? Number(S.targetW) : null
  const today = todayISO()

  const showWeightCard = S?.showWeightCard !== false
  const plotRef = useRef(null)
  const [plotWidth, setPlotWidth] = useState(360)

  useLayoutEffect(() => {
    const plot = plotRef.current
    if (!plot) return

    const resize = () => {
      if (plot.clientWidth > 0) setPlotWidth(plot.clientWidth)
    }
    resize()
    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(resize)
    observer.observe(plot)
    return () => observer.disconnect()
  }, [hasData, showWeightCard])


  // Latest and Previous entries
  const latest = hasData ? list[list.length - 1] : null
  const prev = list.length > 1 ? list[list.length - 2] : null
  const delta = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null

  // Is weight logged today?
  const isLoggedToday = latest?.d === today

  // Distance to goal
  const goalDelta = targetW && latest ? Math.round((latest.w - targetW) * 10) / 10 : null

  // Total delta from starting weight
  const first = hasData ? list[0] : null
  const totalDelta = latest && first && list.length > 1 ? Math.round((latest.w - first.w) * 10) / 10 : null

  // Weekly moving averages
  const ws = weekStartOf(S)
  const weeks = useMemo(() => weeklyWeights(list, ws), [list, ws])
  const latestWeekAvg = weeks.length > 0 ? Math.round(weeks[0].avg * 10) / 10 : null
  const prevWeekAvg = weeks.length > 1 ? Math.round(weeks[1].avg * 10) / 10 : null
  const weekDelta = latestWeekAvg != null && prevWeekAvg != null ? Math.round((latestWeekAvg - prevWeekAvg) * 10) / 10 : null

  // Dynamic Smooth Fluctuation Trend Chart Model
  const chart = useMemo(() => {
    if (!list.length) return null

    const width = Math.max(100, plotWidth)
    const height = 124
    const pad = { top: 20, bottom: 18, left: 34, right: 10 }
    const plotW = width - pad.left - pad.right
    const plotH = height - pad.top - pad.bottom

    const pts = list.slice(-14).map((b, i) => ({
      d: b.d,
      w: Number(b.w),
      idx: i,
    }))

    // Scale vertical range strictly with actual weigh-in data for distinct waves
    const weights = pts.map(p => p.w)
    const minW = Math.min(...weights)
    const maxW = Math.max(...weights)

    const span = Math.max(maxW - minW, 0.4)
    const padMin = minW - span * 0.12
    const padMax = maxW + span * 0.15
    const range = padMax - padMin

    // Goal reference line only rendered when within or near current scale window
    let targetY = null
    const targetInScale = targetW != null && targetW >= padMin && targetW <= padMax
    if (targetInScale) {
      targetY = Math.round((pad.top + (1 - (targetW - padMin) / range) * plotH) * 10) / 10
    }

    const windowDelta = pts.length > 1 ? Math.round((pts[pts.length - 1].w - pts[0].w) * 10) / 10 : null

    if (pts.length === 1) {
      const p = pts[0]
      const y = Math.round((pad.top + plotH * 0.5) * 10) / 10
      const x = Math.round((pad.left + plotW * 0.5) * 10) / 10
      return {
        isSingle: true,
        coords: [{ x, y, w: p.w, d: p.d, diffPrev: null, idx: 0 }],
        width,
        height,
        minW,
        maxW,
        pad,
        targetY,
        windowDelta: null,
        pts,
      }
    }

    const coords = pts.map((p, i) => {
      const x = pad.left + (i / (pts.length - 1)) * plotW
      const y = pad.top + (1 - (p.w - padMin) / range) * plotH
      const diffPrev = i > 0 ? Math.round((p.w - pts[i - 1].w) * 10) / 10 : null
      return {
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        w: p.w,
        d: p.d,
        diffPrev,
        idx: i,
      }
    })

    const smoothPath = coordsToSmoothPath(coords)
    const area = `${smoothPath} L ${coords[coords.length - 1].x},${height - pad.bottom} L ${coords[0].x},${height - pad.bottom} Z`

    const yTop = Math.round((pad.top + (1 - (maxW - padMin) / range) * plotH) * 10) / 10
    const yBottom = Math.round((pad.top + (1 - (minW - padMin) / range) * plotH) * 10) / 10

    return {
      isSingle: false,
      coords,
      smoothPath,
      area,
      width,
      height,
      minW,
      maxW,
      yTop,
      yBottom,
      pad,
      targetY,
      windowDelta,
      pts,
    }
  }, [list, targetW, plotWidth])

  if (!showWeightCard) return null

  if (!hasData) {
    return (
      <WeightEmptyState
        isFa={isFa}
        targetW={targetW}
        unit={unit}
        nav={nav}
      />
    )
  }

  return (
    <section className="card card-energy rounded-3xl bg-[var(--surface)] border border-amber-500/20 dark:border-amber-400/15 !p-3.5 sm:!p-4 flex flex-col gap-3 transition-all shadow-sm overflow-hidden relative">
      {/* 1. Header Module: CardIcon, Hero Metric, Subtitle & Action Controls */}
      <WeightCardHeader
        nav={nav}
        isFa={isFa}
        isLoggedToday={isLoggedToday}
        latest={latest}
        unit={unit}
        delta={delta}
        targetW={targetW}
        goalDelta={goalDelta}
        hasData={hasData}
      />

      {/* 2. Weight Fluctuation Sparkline Chart Module */}
      {chart ? (
        <WeightSparklineChart
          chart={chart}
          plotRef={plotRef}
          isFa={isFa}
          unit={unit}
          targetW={targetW}
          activePointIdx={activePointIdx}
          setActivePointIdx={setActivePointIdx}
        />
      ) : (
        <div className="py-2.5 px-3 rounded-2xl bg-[var(--surface-2)]/60 text-[11.5px] text-[var(--label-3)] flex items-center justify-between gap-2 border border-dashed border-[var(--sep)]">
          <span>{isFa ? 'هنوز وزنی ثبت نشده است؛ وزن ناشتای خود را ثبت کنید.' : 'No weigh-ins yet. Log your weight to start tracking.'}</span>
        </div>
      )}

      {/* 3. Bottom Biometrics Metrics Grid Module */}
      <WeightBiometricsGrid
        hasData={hasData}
        isFa={isFa}
        unit={unit}
        latest={latest}
        latestWeekAvg={latestWeekAvg}
        weekDelta={weekDelta}
        targetW={targetW}
        goalDelta={goalDelta}
        totalDelta={totalDelta}
      />
    </section>
  )
}
