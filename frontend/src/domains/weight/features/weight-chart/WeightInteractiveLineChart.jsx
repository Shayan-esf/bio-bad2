import { t } from '@shared/lib/i18n/i18n.js'
import { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { CHART_PAD, enrichWeightPoints, yDomain, buildScales, xDateTicks, toCoords } from './lib/chart-scale.js'
import { coordsToSpline, areaPathFor } from './lib/spline.js'
import { useChartViewport, useChartScrubber, useTooltipPlacement } from './hooks/useChartInteraction.js'
import { ChartSkeletonLoader } from './components/ChartSkeletonLoader.jsx'
import { ChartAxes } from './components/ChartAxes.jsx'
import { ChartGoalLine } from './components/ChartGoalLine.jsx'
import { ChartCurves } from './components/ChartCurves.jsx'
import { ChartCrosshair } from './components/ChartCrosshair.jsx'
import { ChartTooltip } from './components/ChartTooltip.jsx'

export { ChartSkeletonLoader }

/**
 * Interactive Dual-Series Weight Line Chart with 7-Day Moving Average
 */
export default function WeightInteractiveLineChart({
  points = [],
  targetW = null,
  displayUnit = 'kg',
  isFa = true,
  h = 260,
  showMa7 = true,
  showGoal = true,
  isLoading = false,
  color = '#2563EB', // Brand Accent Blue
  maColor = '#8B5CF6', // Purple for 7-day MA
}) {
  const enrichedPoints = useMemo(
    () => enrichWeightPoints(points, targetW),
    [points, targetW]
  )

  const { wrapRef, tipRef, wrapWidth } = useChartViewport()

  // Dimensions & Padding
  const W = Math.max(320, wrapWidth)
  const H = h
  const P = CHART_PAD

  const { ymin, ymax, yTicks } = useMemo(
    () => yDomain({ enrichedPoints, showMa7, showGoal, targetW }),
    [enrichedPoints, showMa7, showGoal, targetW]
  )

  const { t0, t1, getX, getY } = useMemo(
    () => buildScales({ enrichedPoints, W, H, ymin, ymax }),
    [enrichedPoints, W, H, ymin, ymax]
  )

  const xTicks = useMemo(
    () => xDateTicks({ enrichedPoints, t0, t1, W, isFa, getX }),
    [enrichedPoints, t0, t1, W, isFa, getX]
  )

  // Coordinate arrays for curves
  const weightCoords = useMemo(
    () => toCoords(enrichedPoints, getX, getY, p => p.y),
    [enrichedPoints, getX, getY]
  )

  const maCoords = useMemo(
    () => toCoords(enrichedPoints, getX, getY, p => p.ma7),
    [enrichedPoints, getX, getY]
  )

  const { hoverIndex, setHoverIndex, activeCoord, handlePointer } =
    useChartScrubber({ points, enrichedPoints, weightCoords, wrapRef })
  useTooltipPlacement({ tipRef, wrapRef, activeCoord })

  const weightSpline = useMemo(() => coordsToSpline(weightCoords), [weightCoords])
  const maSpline = useMemo(() => coordsToSpline(maCoords), [maCoords])

  const areaPath = useMemo(
    () => areaPathFor(weightSpline, weightCoords, H, P),
    [weightSpline, weightCoords, H]
  )

  // Active hover point
  const activePoint = hoverIndex != null ? enrichedPoints[hoverIndex] : null
  const activeMaCoord = hoverIndex != null && showMa7 ? maCoords[hoverIndex] : null
  const hovered = activePoint && activeCoord ? activePoint : null

  if (isLoading) {
    return <ChartSkeletonLoader h={h} isFa={isFa} />
  }

  if (!enrichedPoints.length) {
    return (
      <div
        className="w-full flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-[var(--sep)] text-center bg-black/[0.01] dark:bg-white/[0.01]"
        style={{ height: h }}
      >
        <div className="w-12 h-12 rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center mb-2.5">
          <Icon name="scale" size={26} />
        </div>
        <p className="text-sm font-black text-[var(--label)] m-0">
          {t("No weight data in this range")}
        </p>
        <p className="text-xs text-[var(--label-3)] mt-1 max-w-xs m-0">
          {isFa
            ? 'برای شکل‌گیری منحنی نوسانات، وزن روزانه خود را در روزهای متوالی ثبت نمایید.'
            : 'Log your weigh-ins consistently to visualize your bodyweight trajectory.'}
        </p>
      </div>
    )
  }

  const gid = 'grad_weight_' + Math.round(t0 % 1e5)
  const lastCoord = weightCoords[weightCoords.length - 1]

  return (
    <div
      ref={wrapRef}
      className="w-full relative select-none touch-pan-y"
      style={{ height: h }}
      onMouseMove={handlePointer}
      onMouseDown={handlePointer}
      onMouseLeave={() => setHoverIndex(null)}
      onTouchStart={handlePointer}
      onTouchMove={handlePointer}
      onTouchEnd={() => setHoverIndex(null)}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full overflow-visible pointer-events-none"
      >
        <ChartAxes yTicks={yTicks} xTicks={xTicks} W={W} H={H} P={P} getY={getY} isFa={isFa} />

        {/* Target Goal Line */}
        {showGoal && targetW != null && isFinite(targetW) && (
          <ChartGoalLine targetW={targetW} W={W} P={P} getY={getY} isFa={isFa} />
        )}

        <ChartCurves
          gid={gid}
          color={color}
          maColor={maColor}
          areaPath={areaPath}
          weightSpline={weightSpline}
          maSpline={maSpline}
          weightCoords={weightCoords}
          lastCoord={lastCoord}
          showMa7={showMa7}
          pointCount={enrichedPoints.length}
        />

        {/* Hover Crosshair & Pointer Marker */}
        {hovered && (
          <ChartCrosshair
            activeCoord={activeCoord}
            activeMaCoord={activeMaCoord}
            color={color}
            maColor={maColor}
            showMa7={showMa7}
            H={H}
            P={P}
          />
        )}
      </svg>

      <ChartTooltip
        tipRef={tipRef}
        activePoint={hovered}
        showMa7={showMa7}
        targetW={targetW}
        displayUnit={displayUnit}
        isFa={isFa}
      />
    </div>
  )
}
