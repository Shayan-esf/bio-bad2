import { useMemo } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'

/**
 * BiometricDonutChart - Standardized multi-segment SVG donut ring chart
 * Built for Metabolic Zones, Sleep Stage Ratios, Heart Zone Distributions,
 * and Macronutrient Partitioning with theme-aware tracks and center readouts.
 */
export default function BiometricDonutChart({
  segments = [],       // [{ id, value, percentage, color, label }]
  size = 112,
  strokeWidth = 11,
  centerValue = null,  // e.g. "۷۵٪" or 75
  centerLabel = null,  // e.g. "سهم چربی"
  centerSubtext = null,
  empty = false,
  className = ''
}) {
  const radius = Math.max(10, (size - strokeWidth) / 2)
  const circumference = 2 * Math.PI * radius

  const validTotal = useMemo(() => {
    const sum = segments.reduce((acc, s) => acc + (Number(s.value ?? s.percentage) || 0), 0)
    return Math.max(0.001, sum)
  }, [segments])

  const computedSegments = useMemo(() => {
    if (empty || !segments.length) return []
    let accumulatedPct = 0

    return segments.map(seg => {
      const val = Number(seg.value ?? seg.percentage) || 0
      const pct = seg.percentage != null ? seg.percentage / 100 : val / validTotal
      const strokeDasharray = `${(pct * circumference).toFixed(2)} ${(circumference * (1 - pct)).toFixed(2)}`
      const strokeDashoffset = (-accumulatedPct * circumference).toFixed(2)
      accumulatedPct += pct

      return {
        ...seg,
        strokeDasharray,
        strokeDashoffset
      }
    })
  }, [segments, circumference, validTotal, empty])

  if (empty || !segments.length) {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        <div
          className="rounded-full border-4 border-dashed border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400 text-xs font-bold"
          style={{ width: size - 8, height: size - 8 }}
        >
          --
        </div>
      </div>
    )
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90 overflow-visible"
        aria-hidden="true"
      >
        {/* Background Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-slate-100 dark:text-white/10"
        />

        {/* Ring Segments */}
        {computedSegments.map(seg => (
          <circle
            key={seg.id || seg.color}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={seg.color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={seg.strokeDasharray}
            strokeDashoffset={seg.strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        ))}
      </svg>

      {/* Center Readout Overlay */}
      {(centerValue != null || centerLabel != null) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
          {centerValue != null && (
            <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
              {typeof centerValue === 'number' ? `${toPersianDigits(centerValue)}٪` : toPersianDigits(centerValue)}
            </span>
          )}
          {centerLabel && (
            <span className="text-[9px] sm:text-[9.5px] font-bold text-slate-400 dark:text-slate-500 mt-0.5 leading-tight truncate max-w-full">
              {centerLabel}
            </span>
          )}
          {centerSubtext && (
            <span className="text-[8px] text-slate-400 dark:text-slate-600 truncate max-w-full">
              {toPersianDigits(centerSubtext)}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
