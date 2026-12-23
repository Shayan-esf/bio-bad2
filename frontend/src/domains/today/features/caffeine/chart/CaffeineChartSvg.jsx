import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CaffeineChartSvg({
  isFa,
  svgRef,
  handlePointer,
  width,
  height,
  padTop,
  padLeft,
  padRight,
  plotWidth,
  plotHeight,
  getX,
  getY,
  maxVal,
  thresholdY,
  workoutTargetY,
  areaPath,
  pastPath,
  futurePath,
  drinkMarkers,
  timeTicks,
  activeFrac,
  activeMg,
  clearedFrac,
  cutoffFrac,
  cutoffStr,
  bedFrac,
  workoutTargetMg,
}) {
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))
  const cutoffX = getX(cutoffFrac)
  const bedX = getX(bedFrac)
  const labelsTooClose = Math.abs(bedX - cutoffX) < 62

  // Clean round Y-axis grid steps
  const rawStep = maxVal / 3
  const niceStep = rawStep >= 150 ? 200 : rawStep >= 75 ? 100 : 50
  const yTicks = []
  for (let v = 0; v <= maxVal; v += niceStep) {
    yTicks.push(v)
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        touchAction: 'none',
        userSelect: 'none',
        cursor: 'crosshair',
      }}
      onPointerDown={handlePointer}
      onPointerMove={e => {
        if (e.buttons === 1) handlePointer(e)
      }}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="traceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A77450" stopOpacity="0.34" />
            <stop offset="75%" stopColor="#A77450" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#A77450" stopOpacity="0.01" />
          </linearGradient>

          <pattern id="sleepDangerStripes" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#ef4444" strokeWidth="1.5" strokeOpacity="0.10" />
          </pattern>
        </defs>

        {/* Subtle horizontal Y-axis gridlines */}
        {yTicks.map(v => {
          const y = getY(v)
          if (y < padTop - 2 || y > padTop + plotHeight + 2) return null
          return (
            <line
              key={v}
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="var(--sep)"
              strokeWidth="0.75"
              strokeOpacity={v === 0 ? 0.9 : 0.45}
            />
          )
        })}

        {/* Shaded Sleep Danger Zone */}
        {cutoffFrac < 1 && (
          <g>
            <rect
              x={cutoffX}
              y={padTop}
              width={Math.max(4, getX(1) - cutoffX)}
              height={plotHeight}
              fill="url(#sleepDangerStripes)"
            />
            <rect
              x={cutoffX}
              y={padTop}
              width={Math.max(4, getX(1) - cutoffX)}
              height={plotHeight}
              fill="#ef4444"
              fillOpacity="0.04"
            />
          </g>
        )}

        {/* Background Area Fill */}
        {areaPath && <path d={areaPath} fill="url(#traceGrad)" />}

        {/* Pre-Workout Optimal Caffeine Line */}
        {workoutTargetY >= padTop && workoutTargetY <= padTop + plotHeight && (
          <line
            x1={padLeft}
            y1={workoutTargetY}
            x2={width - padRight}
            y2={workoutTargetY}
            stroke="#D97706"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            strokeOpacity="0.8"
          />
        )}

        {/* 50mg Sleep Safe Threshold Line */}
        {thresholdY >= padTop && thresholdY <= padTop + plotHeight && (
          <line
            x1={padLeft}
            y1={thresholdY}
            x2={width - padRight}
            y2={thresholdY}
            stroke="#8C73CC"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            strokeOpacity="0.8"
          />
        )}

        {/* Cutoff Vertical Line */}
        {cutoffFrac > 0 && cutoffFrac <= 1 && (
          <g>
            <line
              x1={cutoffX}
              y1={padTop}
              x2={cutoffX}
              y2={padTop + plotHeight}
              stroke="#dc2626"
              strokeWidth="1.4"
              strokeDasharray="3 3"
              strokeOpacity="0.85"
            />
            <g transform={`translate(${Math.max(padLeft + 34, Math.min(width - padRight - 34, cutoffX))}, ${padTop - 19})`}>
              <rect x="-32" y="0" width="64" height="15" rx="5" fill="#dc2626" fillOpacity="0.14" />
              <text x="0" y="10.5" textAnchor="middle" fontSize="8.5" fill="#dc2626" fontWeight="800">
                {isFa ? `کات‌آف ${cutoffStr}` : `Cut ${cutoffStr}`}
              </text>
            </g>
          </g>
        )}

        {/* Bedtime Vertical Marker */}
        {bedFrac > 0 && bedFrac <= 1 && !labelsTooClose && (
          <g>
            <line
              x1={bedX}
              y1={padTop}
              x2={bedX}
              y2={padTop + plotHeight}
              stroke="#8C73CC"
              strokeWidth="1.2"
              strokeDasharray="2 3"
              strokeOpacity="0.8"
            />
            <g transform={`translate(${Math.max(padLeft + 22, Math.min(width - padRight - 22, bedX))}, ${padTop - 19})`}>
              <rect x="-20" y="0" width="40" height="15" rx="5" fill="#8C73CC" fillOpacity="0.14" />
              <text x="0" y="10.5" textAnchor="middle" fontSize="8.5" fill="#6D50B8" fontWeight="800">
                {isFa ? 'خواب' : 'Bed'}
              </text>
            </g>
          </g>
        )}

        {/* Past Curve (Solid) */}
        {pastPath && (
          <path
            d={pastPath}
            fill="none"
            stroke="#A77450"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Future Curve (Dashed) */}
        {futurePath && (
          <path
            d={futurePath}
            fill="none"
            stroke="#A77450"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            strokeOpacity="0.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Drink Markers */}
        {drinkMarkers.map(m => (
          <g key={m.id}>
            <line
              x1={m.x}
              y1={m.y}
              x2={m.x}
              y2={padTop + plotHeight}
              stroke="#A77450"
              strokeWidth="0.9"
              strokeOpacity="0.2"
            />
            <circle cx={m.x} cy={m.y} r="4.5" fill="#fff" stroke="#A77450" strokeWidth="2" />
            <circle cx={m.x} cy={m.y} r="2" fill="#A77450" />
          </g>
        ))}

        {/* Cleared Point Indicator */}
        {clearedFrac !== null && clearedFrac > 0 && clearedFrac < 1 && (
          <circle cx={getX(clearedFrac)} cy={getY(20)} r="3.5" fill="#059669" stroke="#fff" strokeWidth="1.5" />
        )}

        {/* Active / Scrubbed Indicator */}
        {activeFrac >= 0 && activeFrac <= 1 && (
          <g>
            <line
              x1={getX(activeFrac)}
              y1={padTop}
              x2={getX(activeFrac)}
              y2={padTop + plotHeight}
              stroke="#8A5A38"
              strokeWidth="1.6"
              strokeOpacity="0.75"
            />
            <circle cx={getX(activeFrac)} cy={getY(activeMg)} r="8" fill="#A77450" fillOpacity="0.22" />
            <circle
              cx={getX(activeFrac)}
              cy={getY(activeMg)}
              r="5"
              fill="#8A5A38"
              stroke="#fff"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Y-axis labels rendered on top with explicit LTR direction so RTL never clips or overlaps */}
        {yTicks.map(v => {
          const y = getY(v)
          if (y < padTop - 2 || y > padTop + plotHeight + 2) return null
          return (
            <text
              key={`yl-${v}`}
              x={padLeft - 8}
              y={y + 3.5}
              direction="ltr"
              textAnchor="end"
              fontSize="10.5"
              fill="var(--label-2)"
              fontWeight="800"
            >
              {num(v)}
            </text>
          )
        })}

        {/* Clean Round-Hour Time Axis */}
        {timeTicks.map(tick => (
          <text
            key={tick.frac}
            x={tick.x}
            y={padTop + plotHeight + 17}
            textAnchor="middle"
            fontSize="10"
            fill="var(--label-2)"
            fontWeight="700"
          >
            {tick.label}
          </text>
        ))}
      </svg>
    </div>
  )
}