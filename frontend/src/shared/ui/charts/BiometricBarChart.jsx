import { useState, useMemo, useRef, useEffect } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import ChartTooltip from './ChartTooltip.jsx'

/**
 * BiometricBarChart - Standardized discrete bar/column chart for episodic telemetry
 * Built for Desaturation Drops, Activity Bars, Weekly Variations, and Sleep Awakenings
 * with exact guideline alignment, responsive container tracking, and centered date labels.
 */
export default function BiometricBarChart({
  items = [],             // [{ id, value, label, position, isAlert, color, dateLabel }]
  maxScale = 20,
  minScale = 0,
  guidelines = [
    { value: 20, label: '۲۰' },
    { value: 10, label: '۱۰' },
    { value: 0, label: '۰' }
  ],
  selectedId = null,
  onSelect = null,
  barColor = '#FFA915',   // string or (item) => string
  barWidth = 8,
  unit = '',
  height = 145,
  dateClusters = null,    // [{ label: '۲۳ خرداد', position: 0.17 }]
  dateLabels = [],        // fallback label array
  tooltipRenderer = null, // (activeItem) => ReactNode
  tooltipColor = null,    // override tooltip background color (e.g. '#1F1F1F')
  className = ''
}) {
  const containerRef = useRef(null)
  const [containerWidth, setContainerWidth] = useState(360)

  // Measure container width dynamically to fill cards responsively
  useEffect(() => {
    if (!containerRef.current) return
    const updateSize = () => {
      if (containerRef.current) {
        const clientW = containerRef.current.clientWidth
        if (clientW > 0) {
          setContainerWidth(clientW)
        }
      }
    }
    updateSize()
    const ro = new ResizeObserver(updateSize)
    ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  const [internalSelectedId, setInternalSelectedId] = useState(
    selectedId ?? (items.length > 0 ? items[items.length - 1].id : null)
  )

  const activeId = selectedId ?? internalSelectedId
  const activeItem = items.find(it => it.id === activeId) || items[items.length - 1]

  const handleBarTap = (item) => {
    setInternalSelectedId(item.id)
    if (onSelect) onSelect(item)
  }

  // Exact SVG coordinate system matching guidelines to bars
  const width = containerWidth
  const H = height || 145
  const hasYLabels = guidelines.length > 0
  const plotLeft = hasYLabels ? 38 : 14
  const plotRight = Math.max(plotLeft + 40, width - 16)
  const plotTop = 22
  const plotBottom = H - 24
  const plotWidth = Math.max(10, plotRight - plotLeft)
  const plotHeight = Math.max(10, plotBottom - plotTop)

  const scaleRange = Math.max(0.001, maxScale - minScale)
  const valToY = (val) => plotBottom - Math.max(0, Math.min(1, (val - minScale) / scaleRange)) * plotHeight

  const baselineVal = minScale <= 0 && maxScale >= 0 ? 0 : minScale
  const baselineY = valToY(baselineVal)

  // Compute normalized horizontal position and heights for bars
  const computedItems = useMemo(() => {
    const count = items.length
    const numBarWidth = typeof barWidth === 'number' ? barWidth : parseInt(barWidth, 10) || 8

    return items.map((item, idx) => {
      let x
      if (item.position != null) {
        x = plotLeft + item.position * plotWidth
      } else if (count <= 1) {
        x = (plotLeft + plotRight) / 2
      } else {
        x = plotLeft + (idx / (count - 1)) * plotWidth
      }

      const val = Number(item.value) || 0
      const rawY = valToY(val)
      const topY = Math.min(rawY, baselineY)
      const barH = Math.max(3, Math.abs(rawY - baselineY))
      const resolvedColor = typeof barColor === 'function' ? barColor(item) : (item.color || barColor)
      const isSelected = item.id === activeId

      return {
        ...item,
        x,
        topY,
        barH,
        color: resolvedColor,
        isSelected,
        numBarWidth,
        idx
      }
    })
  }, [items, minScale, maxScale, scaleRange, barColor, barWidth, plotLeft, plotRight, plotWidth, baselineY, activeId])

  const activeComputed = computedItems.find(it => it.id === activeItem?.id) || computedItems[computedItems.length - 1]

  // Tooltip content & color
  const tooltipContent = useMemo(() => {
    if (!activeComputed) return null
    if (typeof tooltipRenderer === 'function') {
      return tooltipRenderer(activeComputed)
    }
    return (
      <span>
        {toPersianDigits(activeComputed.value)} {unit}
      </span>
    )
  }, [activeComputed, tooltipRenderer, unit])

  const resolvedTooltipColor = tooltipColor || activeComputed?.color || '#1F1F1F'
  const tooltipLeftPx = activeComputed
    ? Math.max(45, Math.min(width - 45, activeComputed.x))
    : width / 2
  const tooltipTopPx = activeComputed
    ? Math.max(2, activeComputed.topY - 34)
    : 2

  return (
    <div
      ref={containerRef}
      dir="ltr"
      className={`relative w-full rounded-2xl select-none ${className}`}
      style={{ height: `${H}px` }}
    >
      {/* 1. Floating Tooltip above active bar */}
      {activeComputed && tooltipContent && (
        <ChartTooltip
          visible={true}
          leftPx={tooltipLeftPx}
          topPx={tooltipTopPx}
          color={resolvedTooltipColor}
          content={tooltipContent}
        />
      )}

      {/* 2. SVG Canvas */}
      <svg
        viewBox={`0 0 ${width} ${H}`}
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <filter id="barGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Horizontal Guidelines & Values */}
        {guidelines.map((guide, idx) => {
          const y = valToY(guide.value)
          const isZero = guide.value === baselineVal

          return (
            <g key={idx}>
              <line
                x1={plotLeft}
                y1={y}
                x2={plotRight}
                y2={y}
                stroke={guide.color || 'currentColor'}
                strokeOpacity={guide.color ? 0.9 : (isZero ? 0.22 : 0.08)}
                strokeWidth={isZero ? 1.2 : 0.8}
                strokeDasharray={isZero ? undefined : '4 4'}
              />
              <text
                x={plotLeft - 5}
                y={y + 3}
                fontSize="8"
                fill="#94A3B8"
                textAnchor="end"
                fontFamily="IRANYekanXFaNum, system-ui, sans-serif"
              >
                {toPersianDigits(guide.label ?? guide.value)}
              </text>
            </g>
          )
        })}

        {/* Date Cluster Labels if provided */}
        {Array.isArray(dateClusters) && dateClusters.map((cluster, cIdx) => {
          const cX = plotLeft + cluster.position * plotWidth
          return (
            <text
              key={cIdx}
              x={cX}
              y={plotBottom + 15}
              fontSize="8.5"
              fontWeight="500"
              fill="#94A3B8"
              textAnchor="middle"
              fontFamily="IRANYekanXFaNum, system-ui, sans-serif"
            >
              {toPersianDigits(cluster.label)}
            </text>
          )
        })}

        {/* Bar Columns */}
        {computedItems.map(item => {
          const w = item.numBarWidth
          const isSelected = item.isSelected

          return (
            <g key={item.id || item.idx} className="cursor-pointer">
              {/* Bar Fill */}
              <rect
                x={item.x - w / 2}
                y={item.topY}
                width={w}
                height={item.barH}
                rx={Math.min(w / 2, 4)}
                fill={item.color}
                opacity={isSelected ? 1 : 0.6}
                filter={isSelected ? 'url(#barGlow)' : undefined}
                className="transition-all duration-150"
              />

              {/* Bar Label below Axis (only when dateClusters not supplied) */}
              {!dateClusters && (item.label || (dateLabels && dateLabels[item.idx])) && (
                <text
                  x={item.x}
                  y={plotBottom + 15}
                  fontSize="8.5"
                  fontWeight={isSelected ? '700' : '500'}
                  fill={isSelected ? (item.color || '#0F172A') : '#94A3B8'}
                  textAnchor="middle"
                  fontFamily="IRANYekanXFaNum, system-ui, sans-serif"
                >
                  {toPersianDigits(item.label || dateLabels[item.idx])}
                </text>
              )}

              {/* Invisible Wide Hit Area for Mobile Touch */}
              <rect
                x={item.x - Math.max(16, w)}
                y={plotTop}
                width={Math.max(32, w * 2)}
                height={plotHeight + 20}
                fill="transparent"
                onClick={() => handleBarTap(item)}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
