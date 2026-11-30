import { useState, useMemo, useRef, useCallback, useEffect, useLayoutEffect } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'

/**
 * Generates smooth SVG cubic bezier path without wild overshoot
 */
function toSmoothPath(coords) {
  if (!coords || coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`
  if (coords.length === 2) {
    return `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)} L ${coords[1].x.toFixed(1)},${coords[1].y.toFixed(1)}`
  }
  let d = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`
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

/**
 * BiometricTimelineChart - Standardized continuous time-series curve chart
 * Built for 24h vitals (Heart Rate, SpO2, Skin Temp, HRV, Fat Burn) with reference baselines,
 * Y-axis guidelines, alert threshold highlights, highlight bands (sleep/exercise),
 * magnetic scrubbing, non-clipped floating tooltips, and dynamic responsive container measurement.
 */
export default function BiometricTimelineChart({
  data = [],
  minVal = 40,
  maxVal = 120,
  guidelines = [],           // [{ value: 120, label: '۱۲۰', dashed: false }, ...]
  baseline = null,           // { value: 80, label: '۸۰', color: '#BDBDBD', dashed: true }
  alertThreshold = null,     // Values beyond this threshold rendered with alert styling
  alertDirection = 'below',  // 'below' | 'above'
  lineColor = '#41B0F1',
  alertColor = '#E02523',
  gradientId = 'biometricGradient',
  showArea = true,
  areaBaseline = null,       // Value (e.g. 0) where area fill baseline cuts off
  highlightBands = [],       // [{ startPct, endPct, color, opacity }]
  pulseLastPoint = false,
  xTicks = ['۰۰:۰۰', '۰۱:۰۰', '۰۲:۰۰', '۰۳:۰۰', '۰۴:۰۰', '۰۵:۰۰', '۰۶:۰۰'],
  xDomain = null,             // { start, end }: place points by their `hour` instead of spreading data edge-to-edge
  selectedPoint = null,
  onPointSelect = null,
  height = 145,
  unit = '',
  xTickFontSize = 8,
  tooltipFontSize = 10,
  emptyText = '',
  strokeWidth = '2.2',
  showDots = null,
  className = '',
  children = null,
  scrollable = null,         // true | false | null (auto-enabled when dense/timeline series)
  minWidth = 560,            // Minimum width for scrollable canvas
  initialScroll = 'end',     // 'end' | 'start' | 'none'
  scrollRatio = null,        // 0..1 to smoothly position scroll viewport
  focusRange = null,         // { startPct, endPct } interval to bring into view
  gapThresholdHours = null,  // Draw a dashed connector instead of a solid line across larger time gaps
  reverseXAxis = false       // Keep category order but place the first item on the right for RTL ranges
}) {
  const scrollWrapperRef = useRef(null)
  const containerRef = useRef(null)
  const [internalHover, setInternalHover] = useState(null)
  const [wrapperWidth, setWrapperWidth] = useState(360)

  // Measure container width dynamically to fill cards responsively
  const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect
  useIsomorphicLayoutEffect(() => {
    if (!scrollWrapperRef.current) return
    const updateSize = () => {
      if (scrollWrapperRef.current) {
        const clientW = scrollWrapperRef.current.clientWidth
        if (clientW > 0) {
          setWrapperWidth(clientW)
        }
      }
    }
    updateSize()
    const ro = new ResizeObserver(updateSize)
    ro.observe(scrollWrapperRef.current)
    return () => ro.disconnect()
  }, [])

  // Auto-enable horizontal scroll for 24h timelines or dense datasets
  const isScrollable = scrollable === true || (scrollable !== false && (data.length >= 16 || xTicks.length >= 5))
  const width = isScrollable ? Math.max(wrapperWidth, minWidth || 560) : wrapperWidth

  // Auto-scroll to end (last 6 hours) on initial mount
  const hasInitialScrolled = useRef(false)
  useIsomorphicLayoutEffect(() => {
    if (!scrollWrapperRef.current || !isScrollable || initialScroll === 'none') return
    if (hasInitialScrolled.current) return
    const el = scrollWrapperRef.current
    const frame = requestAnimationFrame(() => {
      if (el && el.scrollWidth > el.clientWidth) {
        if (initialScroll === 'end') {
          el.scrollLeft = el.scrollWidth - el.clientWidth
        }
        hasInitialScrolled.current = true
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [isScrollable, width, initialScroll])

  // Programmatic scroll alignment when scrollRatio changes
  useEffect(() => {
    if (!scrollWrapperRef.current || !isScrollable || scrollRatio == null) return
    const el = scrollWrapperRef.current
    if (el.scrollWidth > el.clientWidth) {
      el.scrollTo({
        left: (el.scrollWidth - el.clientWidth) * Math.max(0, Math.min(1, scrollRatio)),
        behavior: 'smooth'
      })
    }
  }, [scrollRatio, isScrollable])

  // Scroll the viewport so a selected interval (event card tap) is centered
  const focusStartPct = focusRange?.startPct
  const focusEndPct = focusRange?.endPct
  useEffect(() => {
    if (focusStartPct == null || !scrollWrapperRef.current || !isScrollable) return
    const el = scrollWrapperRef.current
    if (el.scrollWidth <= el.clientWidth) return
    const viewFrac = el.clientWidth / el.scrollWidth
    const midPct = (focusStartPct + (focusEndPct ?? focusStartPct)) / 2
    const ratio = Math.max(0, Math.min(1, (midPct / 100 - viewFrac / 2) / (1 - viewFrac)))
    el.scrollTo({
      left: (el.scrollWidth - el.clientWidth) * ratio,
      behavior: 'smooth'
    })
  }, [focusStartPct, focusEndPct, isScrollable, width])
  const H = height || 145
  const hasYLabels = guidelines.length > 0 || (baseline && baseline.label)
  const plotLeft = hasYLabels ? 38 : 14
  const plotRight = Math.max(plotLeft + 40, width - 14)
  const plotTop = 18
  const plotBottom = H - 24
  const plotWidth = Math.max(10, plotRight - plotLeft)
  const plotHeight = Math.max(10, plotBottom - plotTop)

  const scaleRange = Math.max(0.001, maxVal - minVal)
  const valToY = (val) => plotBottom - Math.max(0, Math.min(1, (val - minVal) / scaleRange)) * plotHeight
  const valToX = (pct) => plotLeft + (plotWidth * pct) / 100
  const tickToX = (tick, index) => {
    if (typeof tick === 'object' && tick != null && hasXDomain && Number.isFinite(tick.hour)) {
      const pct = ((tick.hour - xDomain.start) / (xDomain.end - xDomain.start)) * 100
      return valToX(Math.max(0, Math.min(100, reverseXAxis ? 100 - pct : pct)))
    }
    return xTicks.length <= 1 ? (plotLeft + plotRight) / 2 : plotLeft + (plotWidth * (reverseXAxis ? xTicks.length - 1 - index : index)) / (xTicks.length - 1)
  }

  // Map data to plot coordinates
  const hasXDomain = Boolean(
    xDomain && Number.isFinite(xDomain.start) && Number.isFinite(xDomain.end) && xDomain.end > xDomain.start
  )
  const coords = useMemo(() => {
    if (!data || !data.length) return []
    return data.map((d, i) => {
      const dataObj = typeof d === 'object' ? d : { value: d }
      let x
      if (hasXDomain && Number.isFinite(dataObj.hour)) {
        const rawNormX = (dataObj.hour - xDomain.start) / (xDomain.end - xDomain.start)
        const normX = reverseXAxis ? 1 - rawNormX : rawNormX
        x = plotLeft + plotWidth * Math.max(0, Math.min(1, normX))
      } else {
        const pointIndex = reverseXAxis ? data.length - 1 - i : i
        x = data.length <= 1
          ? (plotLeft + plotRight) / 2
          : plotLeft + (plotWidth * pointIndex) / (data.length - 1)
      }
      const val = typeof d === 'number'
        ? d
        : (d.value ?? d.delta ?? d.bpm ?? d.averageBpm ?? d.hrvMs ?? d.spo2 ?? 0)
      const normY = Math.max(0, Math.min(1, (val - minVal) / scaleRange))
      const y = plotBottom - normY * plotHeight
      return { x, y, data: dataObj, index: i, val }
    })
  }, [data, minVal, scaleRange, plotLeft, plotRight, plotWidth, plotBottom, plotHeight, hasXDomain, xDomain, reverseXAxis])

  const pathD = useMemo(() => toSmoothPath(coords), [coords])

  const segmentedLine = useMemo(() => {
    if (gapThresholdHours == null || coords.length < 2) return null
    const paths = []
    const gaps = []
    let run = [coords[0]]
    for (let index = 1; index < coords.length; index++) {
      const previous = coords[index - 1]
      const current = coords[index]
      const gapHours = Number(current.data.hour) - Number(previous.data.hour)
      if (Number.isFinite(gapHours) && gapHours > gapThresholdHours) {
        if (run.length) paths.push(toSmoothPath(run))
        gaps.push({ from: previous, to: current })
        run = [current]
      } else {
        run.push(current)
      }
    }
    if (run.length) paths.push(toSmoothPath(run))
    return { paths, gaps }
  }, [coords, gapThresholdHours])

  const baselineY = useMemo(() => {
    if (baseline && baseline.value != null) {
      const normY = Math.max(0, Math.min(1, (baseline.value - minVal) / scaleRange))
      return plotBottom - normY * plotHeight
    }
    return plotBottom
  }, [baseline, minVal, scaleRange, plotBottom, plotHeight])

  const areaD = useMemo(() => {
    if (!coords.length) return ''
    const firstX = coords[0].x.toFixed(1)
    const lastX = coords[coords.length - 1].x.toFixed(1)
    const baseY = areaBaseline != null
      ? Math.max(plotTop, Math.min(plotBottom, valToY(areaBaseline)))
      : plotBottom
    return `${pathD} L ${lastX},${baseY.toFixed(1)} L ${firstX},${baseY.toFixed(1)} Z`
  }, [coords, pathD, areaBaseline, valToY, plotTop, plotBottom])

  // Computed guideline lines
  const computedGuidelines = useMemo(() => {
    if (guidelines && guidelines.length > 0) {
      return guidelines.map(g => {
        const normY = Math.max(0, Math.min(1, (g.value - minVal) / scaleRange))
        const y = plotBottom - normY * plotHeight
        return { ...g, y }
      })
    }
    if (baseline && baseline.value != null) {
      return [{ ...baseline, y: baselineY, isBaseline: true }]
    }
    return []
  }, [guidelines, baseline, baselineY, minVal, scaleRange, plotBottom, plotHeight])

  // Scrubbing handler using direct clientX
  const handlePointer = useCallback((e) => {
    if (!containerRef.current || !coords.length) return
    const rect = containerRef.current.getBoundingClientRect()
    const clientX = e.clientX ?? (e.touches && e.touches[0]?.clientX)
    if (clientX == null) return

    const relX = clientX - rect.left
    const clampedX = Math.max(plotLeft, Math.min(plotRight, relX))

    let closest = coords[0]
    let minDiff = Math.abs(coords[0].x - clampedX)
    for (let i = 1; i < coords.length; i++) {
      const diff = Math.abs(coords[i].x - clampedX)
      if (diff < minDiff) {
        minDiff = diff
        closest = coords[i]
      }
    }

    setInternalHover(closest)
    if (onPointSelect) {
      onPointSelect(closest.data, closest.index)
    }
  }, [coords, onPointSelect, plotLeft, plotRight])

  const touchStartPos = useRef({ x: 0, y: 0, time: 0 })
  const isTouchScrolling = useRef(false)

  const handleTouchStart = (e) => {
    const t = e.touches[0]
    touchStartPos.current = { x: t.clientX, y: t.clientY, time: Date.now() }
    isTouchScrolling.current = false
  }

  const handleTouchMove = (e) => {
    if (!touchStartPos.current) return
    const t = e.touches[0]
    const dx = Math.abs(t.clientX - touchStartPos.current.x)
    const dy = Math.abs(t.clientY - touchStartPos.current.y)
    if (dx > 7 || dy > 7) {
      isTouchScrolling.current = true
    }
  }

  const handleTouchEnd = (e) => {
    if (!isTouchScrolling.current && Date.now() - touchStartPos.current.time < 350) {
      const touch = e.changedTouches ? e.changedTouches[0] : null
      if (touch) {
        handlePointer(touch)
      }
    }
  }

  const handlePointerLeave = useCallback(() => {
    setInternalHover(null)
  }, [])

  // Safely resolve active point without undefined matching bug
  const activePoint = internalHover || (selectedPoint
    ? coords.find(c => {
        if (c.data === selectedPoint) return true
        if (selectedPoint.id != null && c.data.id != null) return c.data.id === selectedPoint.id
        if (selectedPoint.time != null && c.data.time != null) return c.data.time === selectedPoint.time
        if (selectedPoint.label != null && c.data.label != null) return c.data.label === selectedPoint.label
        return false
      })
    : null)

  const lastPt = coords.length > 0 ? coords[coords.length - 1] : null

  // Check alert condition (supports single threshold, directional, or { high, low })
  const isAlertVal = (val) => {
    if (val == null) return false
    if (typeof alertThreshold === 'object' && alertThreshold !== null) {
      if (alertThreshold.high != null && val > alertThreshold.high) return true
      if (alertThreshold.low != null && val < alertThreshold.low) return true
      return false
    }
    if (alertThreshold == null) return false
    if (alertDirection === 'both') return Math.abs(val) > alertThreshold
    return alertDirection === 'above' ? val > alertThreshold : val < alertThreshold
  }

  // Active tooltip position calculation in exact pixels clamped
  const hoverTarget = internalHover
  const tooltipLeftPx = hoverTarget
    ? Math.max(45, Math.min(width - 45, hoverTarget.x))
    : width / 2

  const isAbovePoint = hoverTarget ? hoverTarget.y > 36 : true
  const tooltipTopPx = hoverTarget
    ? (isAbovePoint ? Math.max(2, hoverTarget.y - 30) : Math.min(H - 32, hoverTarget.y + 10))
    : 2

  const activeVal = hoverTarget ? hoverTarget.val : (activePoint ? activePoint.val : null)
  const activeIsAlert = activeVal != null && isAlertVal(activeVal)
  const showAllDots = showDots != null ? showDots : coords.length <= 14

  const displayActiveVal = typeof activeVal === 'number'
    ? (Number.isInteger(activeVal) ? activeVal : Number(activeVal.toFixed(2)))
    : activeVal

  return (
    <div
      ref={scrollWrapperRef}
      dir="ltr"
      className={`w-full relative ${isScrollable ? 'overflow-x-auto no-scrollbar overscroll-x-contain touch-pan-x' : ''} ${className}`}
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div
        ref={containerRef}
        onPointerDown={handlePointer}
        onPointerMove={(e) => {
          if (e.buttons === 1) handlePointer(e)
          else setInternalHover(null)
        }}
        onPointerLeave={handlePointerLeave}
        onMouseMove={handlePointer}
        onClick={handlePointer}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        dir="ltr"
        className="relative select-none cursor-crosshair touch-pan-x"
        style={{
          width: isScrollable ? `${width}px` : '100%',
          minWidth: isScrollable ? `${width}px` : undefined,
          height: `${H}px`
        }}
      >
        {/* Sticky Y-Axis Labels Column for Horizontal Scrolling */}
        {isScrollable && hasYLabels && (
          <div
            className="sticky left-0 top-0 z-20 pointer-events-none select-none"
            style={{
              width: `${plotLeft}px`,
              height: `${H}px`,
              marginBottom: `-${H}px`
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent dark:from-slate-900 dark:via-slate-900/80 dark:to-transparent" />
            {computedGuidelines.map((guide, idx) => {
              if (!guide.label) return null
              return (
                <span
                  key={`sticky-guide-${idx}`}
                  className="absolute text-[8px] font-bold text-slate-400 dark:text-slate-500 font-mono text-end"
                  style={{
                    top: `${guide.y - 5}px`,
                    right: '6px',
                    fontFamily: 'IRANYekanXFaNum, system-ui, sans-serif'
                  }}
                >
                  {toPersianDigits(guide.label)}
                </span>
              )
            })}
          </div>
        )}

        {/* 1. Floating Tooltip (Shown on Active Scrubbing/Hover, Pinned to Point) */}
        {hoverTarget && activeVal != null && (
          <div
            className="absolute -translate-x-1/2 px-2.5 py-1 rounded-lg text-white font-bold shadow-md z-30 pointer-events-none flex items-center gap-1 font-mono whitespace-nowrap transition-all duration-75"
            style={{
              left: `${tooltipLeftPx}px`,
              top: `${tooltipTopPx}px`,
              backgroundColor: activeIsAlert ? alertColor : lineColor,
              fontSize: `${tooltipFontSize}px`
            }}
          >
            <span>{activeVal > 0 && unit.includes('°C') ? '+' : ''}{toPersianDigits(displayActiveVal)}{unit}</span>
            {(hoverTarget.data.time || hoverTarget.data.label) && (
              <span className="text-white/80">
                ({toPersianDigits(hoverTarget.data.persianTime || hoverTarget.data.time || hoverTarget.data.label)})
              </span>
            )}
            <div
              className={`absolute -translate-x-1/2 border-4 border-transparent ${
                isAbovePoint ? 'top-full' : 'bottom-full'
              }`}
              style={{
                left: `calc(50% + ${Math.max(-24, Math.min(24, hoverTarget.x - tooltipLeftPx))}px)`,
                ...(isAbovePoint
                  ? { borderTopColor: activeIsAlert ? alertColor : lineColor }
                  : { borderBottomColor: activeIsAlert ? alertColor : lineColor }),
              }}
            />
          </div>
        )}

        {/* 2. SVG Vector Plot Canvas - 1 SVG unit = 1 pixel, no distortion */}
        <svg
          viewBox={`0 0 ${width} ${H}`}
          style={{ width: `${width}px`, height: `${H}px` }}
          className="overflow-visible block"
          aria-hidden="true"
        >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0.22" />
            <stop offset="85%" stopColor={lineColor} stopOpacity="0.03" />
            <stop offset="100%" stopColor={lineColor} stopOpacity="0.0" />
          </linearGradient>
          {alertThreshold != null && typeof alertThreshold === 'number' && (
            <linearGradient
              id={`${gradientId}-threshold`}
              x1="0"
              y1={plotTop}
              x2="0"
              y2={plotBottom}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={alertDirection === 'above' ? alertColor : lineColor} />
              <stop
                offset={`${Math.max(0, Math.min(100, ((valToY(alertThreshold) - plotTop) / plotHeight) * 100)).toFixed(1)}%`}
                stopColor={alertDirection === 'above' ? alertColor : lineColor}
              />
              <stop
                offset={`${Math.max(0, Math.min(100, ((valToY(alertThreshold) - plotTop) / plotHeight) * 100)).toFixed(1)}%`}
                stopColor={alertDirection === 'above' ? lineColor : alertColor}
              />
              <stop offset="100%" stopColor={alertDirection === 'above' ? lineColor : alertColor} />
            </linearGradient>
          )}
        </defs>

        {/* Empty State Overlay */}
        {coords.length === 0 && (
          <g>
            <rect
              x={plotLeft + 4}
              y={plotTop + 4}
              width={plotWidth - 8}
              height={plotHeight - 8}
              fill="currentColor"
              className="text-slate-500/5 dark:text-white/5"
              rx="8"
            />
            <text
              x={(plotLeft + plotRight) / 2}
              y={(plotTop + plotBottom) / 2}
              textAnchor="middle"
              fontSize="9"
              fontWeight="bold"
              fill="#94A3B8"
              fontFamily="IRANYekanXFaNum, system-ui, sans-serif"
            >
              {emptyText || 'داده‌ای برای این بازه ثبت نشده است'}
            </text>
          </g>
        )}

        {/* Highlight Bands (Sleep, Workout, Stress) */}
        {coords.length > 0 && highlightBands.map((band, idx) => {
          const bandX = plotLeft + (plotWidth * (band.startPct || 0)) / 100
          const bandW = Math.max(2, (plotWidth * ((band.endPct || 100) - (band.startPct || 0))) / 100)
          return (
            <rect
              key={idx}
              x={bandX}
              y={plotTop}
              width={bandW}
              height={plotHeight}
              fill={band.color || 'rgba(6, 182, 212, 0.15)'}
              opacity={band.opacity ?? 0.8}
              rx="4"
            />
          )
        })}

        {/* Subtle Vertical 1-Hour Dividers & 30-Min Minor Ticks */}
        {xTicks.map((tick, i) => {
          const x = tickToX(tick, i)
          const nextX = i < xTicks.length - 1 ? tickToX(xTicks[i + 1], i + 1) : null
          const midX = nextX != null ? (x + nextX) / 2 : null

          return (
            <g key={`x-v-div-${i}`}>
              <line
                x1={x}
                y1={plotTop}
                x2={x}
                y2={plotBottom}
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeDasharray="2 3"
                strokeWidth="0.8"
              />
              {midX != null && (
                <line
                  x1={midX}
                  y1={plotBottom - 4}
                  x2={midX}
                  y2={plotBottom}
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeWidth="0.75"
                />
              )}
            </g>
          )
        })}

        {/* Y-Axis Guidelines & Baseline */}
        {computedGuidelines.map((guide, idx) => (
          <g key={idx}>
            <line
              x1={plotLeft}
              y1={guide.y}
              x2={plotRight}
              y2={guide.y}
              stroke={guide.color || 'currentColor'}
              strokeOpacity={guide.color ? 0.9 : 0.1}
              strokeWidth={guide.isBaseline ? '1.2' : '0.8'}
              strokeDasharray={guide.dashed || guide.isBaseline ? '4 4' : undefined}
            />
            {!isScrollable && guide.label && (
              <text
                x={plotLeft - 5}
                y={guide.y + 3}
                fontSize="8"
                fill="#94A3B8"
                textAnchor="end"
                fontFamily="IRANYekanXFaNum, system-ui, sans-serif"
              >
                {toPersianDigits(guide.label)}
              </text>
            )}
          </g>
        ))}

        {/* Gradient Area Fill */}
        {showArea && areaD && !segmentedLine && (
          <path d={areaD} fill={`url(#${gradientId})`} />
        )}

        {/* Main Cubic Spline Line */}
        {segmentedLine ? segmentedLine.paths.map((segmentPath, index) => (
          <path
            key={`line-segment-${index}`}
            d={segmentPath}
            fill="none"
            stroke={alertThreshold != null && typeof alertThreshold === 'number' ? `url(#${gradientId}-threshold)` : lineColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        )) : pathD && (
          <path
            d={pathD}
            fill="none"
            stroke={alertThreshold != null && typeof alertThreshold === 'number' ? `url(#${gradientId}-threshold)` : lineColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        )}

        {segmentedLine?.gaps.map((gap, index) => (
          <line
            key={`missing-data-gap-${index}`}
            x1={gap.from.x}
            y1={gap.from.y}
            x2={gap.to.x}
            y2={gap.to.y}
            stroke={lineColor}
            strokeWidth={strokeWidth}
            strokeDasharray="4 4"
            strokeLinecap="round"
            opacity="0.75"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {/* Custom Child Elements (Event markers, bands, pillars) */}
        {coords.length > 0 && (typeof children === 'function'
          ? children({
              coords,
              plotLeft,
              plotRight,
              plotTop,
              plotBottom,
              plotWidth,
              plotHeight,
              valToY,
              valToX,
              activePoint,
              isAlertVal
            })
          : children)}

        {/* Active Crosshair Line (Only during hover/scrubbing) */}
        {hoverTarget && (
          <line
            x1={hoverTarget.x}
            y1={plotTop}
            x2={hoverTarget.x}
            y2={plotBottom}
            stroke={lineColor}
            strokeWidth="1.2"
            strokeDasharray="3 3"
            strokeOpacity="0.7"
          />
        )}

        {/* Data Points */}
        {coords.map((p, idx) => {
          const isSelected = activePoint?.index === idx
          const isAlert = isAlertVal(p.val)
          if (!showAllDots && !isSelected && !isAlert) return null

          return (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r={isSelected ? 3.8 : (isAlert ? 2.6 : 2.2)}
              fill={isAlert ? alertColor : lineColor}
              stroke="#FFFFFF"
              strokeWidth={isSelected ? '1.5' : '0.8'}
            />
          )
        })}

        {/* Pulse Marker for Most Recent Point */}
        {pulseLastPoint && lastPt && (
          <g>
            <circle
              cx={lastPt.x}
              cy={lastPt.y}
              r="4.5"
              fill={lineColor}
              opacity="0.3"
              className="animate-ping"
            />
            <circle
              cx={lastPt.x}
              cy={lastPt.y}
              r="2.8"
              fill={lineColor}
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* Bottom X-Axis Ticks */}
        {xTicks.map((tick, i) => {
          const x = tickToX(tick, i)
          const label = typeof tick === 'object' && tick != null ? tick.label : tick
          return (
            <text
              key={i}
              x={x}
              y={plotBottom + 15}
              fontSize={xTickFontSize}
              fill="#94A3B8"
              textAnchor="middle"
              fontFamily="IRANYekanXFaNum, system-ui, sans-serif"
            >
              {toPersianDigits(label)}
            </text>
          )
        })}
      </svg>
      </div>
    </div>
  )
}
