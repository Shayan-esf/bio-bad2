import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CaffeineChartSvg({
  isFa,
  svgRef,
  handlePointer,
  width,
  height,
  padTop,
  padBottom,
  padLeft,
  padRight,
  plotWidth,
  plotHeight,
  getX,
  getY,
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
      onPointerUp={() => {}}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="traceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A77450" stopOpacity="0.28" />
            <stop offset="85%" stopColor="#A77450" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#A77450" stopOpacity="0" />
          </linearGradient>

          {/* Pattern for Sleep Danger Zone */}
          <pattern id="sleepDangerStripes" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#ef4444" strokeWidth="1.5" strokeOpacity="0.12" />
          </pattern>
        </defs>

        {/* Shaded Sleep Danger Zone (From Cutoff to Chart End) */}
        {cutoffFrac < 1 && (
          <g>
            <rect
              x={getX(cutoffFrac)}
              y={padTop}
              width={Math.max(10, getX(1) - getX(cutoffFrac))}
              height={plotHeight}
              fill="url(#sleepDangerStripes)"
            />
            <rect
              x={getX(cutoffFrac)}
              y={padTop}
              width={Math.max(10, getX(1) - getX(cutoffFrac))}
              height={plotHeight}
              fill="#ef4444"
              fillOpacity="0.04"
            />
          </g>
        )}

        {/* Background Area Fill */}
        <path d={areaPath} fill="url(#traceGrad)" />

        {/* Pre-Workout Optimal Caffeine Threshold Line (e.g. 200mg) */}
        {workoutTargetY >= padTop && workoutTargetY <= padTop + plotHeight && (
          <g>
            <line
              x1={padLeft}
              y1={workoutTargetY}
              x2={width - padRight}
              y2={workoutTargetY}
              stroke="#D97706"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              strokeOpacity="0.85"
            />
            <text
              x={width - padRight - 2}
              y={workoutTargetY - 4}
              textAnchor="end"
              fontSize="8.5"
              fill="#D97706"
              fontWeight="800"
            >
              {isFa ? `کافئین بهینه تمرین (${toPersianDigits(workoutTargetMg)} mg)` : `Workout Target (${workoutTargetMg}mg)`}
            </text>
          </g>
        )}

        {/* 50mg Sleep Safe Threshold Line */}
        <line
          x1={padLeft}
          y1={thresholdY}
          x2={width - padRight}
          y2={thresholdY}
          stroke="#8C73CC"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          strokeOpacity="0.75"
        />
        <text
          x={width - padRight - 2}
          y={thresholdY - 4}
          textAnchor="end"
          fontSize="8.5"
          fill="#8C73CC"
          fontWeight="700"
        >
          {isFa ? 'مرز خواب (۵۰ mg)' : 'Sleep Line 50mg'}
        </text>

        {/* Cutoff Vertical Line (Where NOT to drink) */}
        {cutoffFrac > 0 && cutoffFrac <= 1 && (
          <g>
            <line
              x1={getX(cutoffFrac)}
              y1={padTop}
              x2={getX(cutoffFrac)}
              y2={padTop + plotHeight}
              stroke="#dc2626"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <rect
              x={getX(cutoffFrac) - 28}
              y={padTop - 13}
              width="56"
              height="12"
              rx="4"
              fill="#dc2626"
              fillOpacity="0.15"
            />
            <text
              x={getX(cutoffFrac)}
              y={padTop - 4}
              textAnchor="middle"
              fontSize="8"
              fill="#dc2626"
              fontWeight="800"
            >
              {isFa ? `کات‌آف (${cutoffStr})` : `Cutoff (${cutoffStr})`}
            </text>
          </g>
        )}

        {/* Bedtime Vertical Marker */}
        {bedFrac <= 1 && (
          <g>
            <line
              x1={getX(bedFrac)}
              y1={padTop}
              x2={getX(bedFrac)}
              y2={padTop + plotHeight}
              stroke="#8C73CC"
              strokeWidth="1.2"
              strokeDasharray="2 2"
              strokeOpacity="0.8"
            />
            <text
              x={getX(bedFrac)}
              y={padTop - 4}
              textAnchor="middle"
              fontSize="8"
              fill="#8C73CC"
              fontWeight="700"
            >
              {isFa ? 'خواب' : 'Bed'}
            </text>
          </g>
        )}

        {/* Past Curve (Solid Line) */}
        {pastPath && (
          <path
            d={pastPath}
            fill="none"
            stroke="#A77450"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}

        {/* Future Curve (Dashed Line) */}
        {futurePath && (
          <path
            d={futurePath}
            fill="none"
            stroke="#A77450"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        )}

        {/* Consumption Marks */}
        {drinkMarkers.map(m => (
          <g key={m.id}>
            <line
              x1={m.x}
              y1={m.y}
              x2={m.x}
              y2={padTop + plotHeight}
              stroke="#A77450"
              strokeWidth="1"
              strokeOpacity="0.25"
            />
            <circle cx={m.x} cy={m.y} r="5" fill="#fff" stroke="#A77450" strokeWidth="2" />
            <circle cx={m.x} cy={m.y} r="2.5" fill="#A77450" />
            {m.mg >= 60 && (
              <text
                x={m.x}
                y={m.y - 7}
                textAnchor="middle"
                fontSize="8"
                fontWeight="700"
                fill="#A77450"
              >
                +{toPersianDigits(m.mg)}
              </text>
            )}
          </g>
        ))}

        {/* Cleared Point Indicator (Where effect ends) */}
        {clearedFrac !== null && clearedFrac <= 1 && (
          <g>
            <line
              x1={getX(clearedFrac)}
              y1={getY(20)}
              x2={getX(clearedFrac)}
              y2={padTop + plotHeight}
              stroke="#059669"
              strokeWidth="1"
              strokeDasharray="2 2"
              strokeOpacity="0.5"
            />
            <circle cx={getX(clearedFrac)} cy={getY(20)} r="3.5" fill="#059669" />
            <text
              x={getX(clearedFrac)}
              y={padTop + plotHeight - 4}
              textAnchor="middle"
              fontSize="7.5"
              fill="#059669"
              fontWeight="700"
            >
              {isFa ? 'پایان اثر' : 'Cleared'}
            </text>
          </g>
        )}

        {/* Interactive Scrubber Indicator */}
        {activeFrac >= 0 && activeFrac <= 1 && (
          <g>
            <line
              x1={getX(activeFrac)}
              y1={padTop}
              x2={getX(activeFrac)}
              y2={padTop + plotHeight}
              stroke="#A77450"
              strokeWidth="1.5"
            />
            <circle
              cx={getX(activeFrac)}
              cy={getY(activeMg)}
              r="4.5"
              fill="#A77450"
              stroke="#fff"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Bottom Time Axis Ticks */}
        <line
          x1={padLeft}
          y1={padTop + plotHeight}
          x2={width - padRight}
          y2={padTop + plotHeight}
          stroke="var(--sep)"
          strokeWidth="1"
        />
        {timeTicks.map(t => (
          <text
            key={t.frac}
            x={t.x}
            y={padTop + plotHeight + 13}
            textAnchor="middle"
            fontSize="8"
            fill="var(--label-3)"
            fontWeight="600"
          >
            {toPersianDigits(t.label)}
          </text>
        ))}
      </svg>
    </div>
  )
}