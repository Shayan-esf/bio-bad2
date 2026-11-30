import { motion } from 'framer-motion'
import { fmtNum, fmtDate } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t } from '@shared/lib/i18n/i18n.js'

export default function WeightSparklineChart({
  chart,
  plotRef,
  isFa,
  unit,
  targetW,
  activePointIdx,
  setActivePointIdx,
}) {
  if (!chart) return null

  const activeCoord = activePointIdx != null ? chart.coords[activePointIdx] : null

  return (
    <div
      ref={plotRef}
      className="relative z-10 w-full min-w-0 overflow-hidden select-none rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5"
      style={{ height: chart.height || 128 }}
    >
      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="block h-full w-full"
      >
        <defs>
          {/* Volumetric Gradient Fill */}
          <linearGradient id="todayWeightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.40" />
            <stop offset="55%" stopColor="#F97316" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FB923C" stopOpacity="0.0" />
          </linearGradient>

          {/* Stroke Gradient */}
          <linearGradient id="todayWeightStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>

          {/* Glow Filters */}
          <filter id="pointGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#FB923C" floodOpacity="0.8" />
          </filter>

          <filter id="pillShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#000000" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* 1. Horizontal Scale Gridlines with Y-Value Context */}
        {!chart.isSingle ? (
          <g opacity="0.85">
            {/* Max Y Gridline & Label */}
            <line
              x1={chart.pad.left}
              y1={chart.yTop}
              x2={chart.width - chart.pad.right}
              y2={chart.yTop}
              stroke="rgba(148, 163, 184, 0.22)"
              strokeWidth="0.8"
              strokeDasharray="3 3"
            />
            <text
              x={chart.pad.left - 5}
              y={chart.yTop + 3}
              direction="ltr" textAnchor="end"
              fontSize="8"
              fontWeight="700"
              fill="var(--label-3)"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {isFa ? toPersianDigits(fmtNum(chart.maxW)) : fmtNum(chart.maxW)}
            </text>

            {/* Min Y Gridline & Label */}
            {chart.maxW !== chart.minW && (
              <>
                <line
                  x1={chart.pad.left}
                  y1={chart.yBottom}
                  x2={chart.width - chart.pad.right}
                  y2={chart.yBottom}
                  stroke="rgba(148, 163, 184, 0.22)"
                  strokeWidth="0.8"
                  strokeDasharray="3 3"
                />
                <text
                  x={chart.pad.left - 5}
                  y={chart.yBottom + 3}
                  direction="ltr" textAnchor="end"
                  fontSize="8"
                  fontWeight="700"
                  fill="var(--label-3)"
                  style={{ fontFamily: 'var(--font-num, inherit)' }}
                >
                  {isFa ? toPersianDigits(fmtNum(chart.minW)) : fmtNum(chart.minW)}
                </text>
              </>
            )}
          </g>
        ) : (
          /* Single Point Baseline Reference Line */
          <g opacity="0.85">
            <line
              x1={chart.pad.left}
              y1={chart.coords[0]?.y}
              x2={chart.width - chart.pad.right}
              y2={chart.coords[0]?.y}
              stroke="rgba(251, 146, 60, 0.3)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text
              x={chart.pad.left - 5}
              y={(chart.coords[0]?.y || 60) + 3}
              direction="ltr" textAnchor="end"
              fontSize="8"
              fontWeight="700"
              fill="var(--label-3)"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {chart.coords[0]?.w ? (isFa ? toPersianDigits(fmtNum(chart.coords[0].w)) : fmtNum(chart.coords[0].w)) : ''}
            </text>
          </g>
        )}

        {/* 2. Target Goal Reference Line */}
        {chart.targetY != null && (
          <g>
            <line
              x1={chart.pad.left}
              y1={chart.targetY}
              x2={chart.width - chart.pad.right}
              y2={chart.targetY}
              stroke="#0EA5E9"
              strokeWidth="1.2"
              strokeDasharray="4 3"
              opacity="0.9"
            />
            <rect
              x={chart.width - chart.pad.right - 58}
              y={chart.targetY - 14}
              width="58"
              height="12"
              rx="3"
              fill="rgba(14, 165, 233, 0.15)"
              stroke="#0EA5E9"
              strokeWidth="0.6"
            />
            <text
              x={chart.width - chart.pad.right - 29}
              y={chart.targetY - 5}
              textAnchor="middle"
              fontSize="8"
              fontWeight="bold"
              fill="#0EA5E9"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {isFa ? `هدف: ${toPersianDigits(fmtNum(targetW))}` : `Goal: ${fmtNum(targetW)}`}
            </text>
          </g>
        )}

        {/* 3. Smooth Volumetric Area Fill */}
        {!chart.isSingle && (
          <motion.path
            d={chart.area}
            fill="url(#todayWeightGrad)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
        )}

        {/* 4. Dynamic Smooth Spline Curve */}
        {!chart.isSingle && (
          <motion.path
            d={chart.smoothPath}
            fill="none"
            stroke="url(#todayWeightStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="drop-shadow(0 2px 5px rgba(249, 115, 22, 0.45))"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
        )}

        {/* 5. Active Crosshair Line on Scrubber Selection */}
        {activeCoord && (
          <line
            x1={activeCoord.x}
            y1={chart.pad.top}
            x2={activeCoord.x}
            y2={chart.height - chart.pad.bottom}
            stroke="#FB923C"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
            opacity="0.75"
          />
        )}

        {/* 6. Single Point Ripple / Pulse Wave Animation */}
        {chart.isSingle && chart.coords[0] && (
          <g>
            <circle
              cx={chart.coords[0].x}
              cy={chart.coords[0].y}
              r={18}
              fill="#FB923C"
              fillOpacity="0.12"
              stroke="#FB923C"
              strokeWidth="1"
              strokeOpacity="0.3"
            />
            <circle
              cx={chart.coords[0].x}
              cy={chart.coords[0].y}
              r={9}
              fill="#FB923C"
              fillOpacity="0.25"
            />
          </g>
        )}

        {/* 7. Interactive Invisible Touch / Click Columns */}
        {!chart.isSingle &&
          chart.coords.map((c, i) => {
            const prevX = i === 0 ? chart.pad.left : (chart.coords[i - 1].x + c.x) / 2
            const nextX =
              i === chart.coords.length - 1 ? chart.width - chart.pad.right : (c.x + chart.coords[i + 1].x) / 2
            const colW = Math.max(14, nextX - prevX)

            return (
              <rect
                key={`touch-${i}`}
                x={prevX}
                y={chart.pad.top - 8}
                width={colW}
                height={chart.height - chart.pad.top - chart.pad.bottom + 16}
                fill="transparent"
                className="cursor-pointer"
                onClick={() => setActivePointIdx(activePointIdx === i ? null : i)}
              />
            )
          })}

        {/* 8. Data Nodes */}
        {chart.coords.map((c, i) => {
          const isLast = i === chart.coords.length - 1
          const isFirst = i === 0
          const isActive = activePointIdx === i

          return (
            <g
              key={i}
              className="cursor-pointer"
              onClick={() => setActivePointIdx(isActive ? null : i)}
            >
              <circle
                cx={c.x}
                cy={c.y}
                r={isActive ? 6 : isLast ? 4.5 : isFirst ? 3.8 : 3}
                fill={isActive || isLast ? '#FB923C' : 'var(--surface)'}
                stroke="#FB923C"
                strokeWidth={isActive ? 2.5 : 1.8}
                filter={isActive || isLast ? 'url(#pointGlow)' : undefined}
              />
              {/* White Center Dot for Active / Last */}
              {(isActive || isLast || chart.isSingle) && (
                <circle cx={c.x} cy={c.y} r={isActive ? 2.2 : 1.5} fill="#FFFFFF" />
              )}
            </g>
          )
        })}

        {/* 9. Value Callouts & Interactive Scrubber Tooltip */}
        {chart.coords.map((c, i) => {
          const isLast = i === chart.coords.length - 1
          const isFirst = i === 0
          const isActive = activePointIdx === i

          // Single point always displays value pill
          if (chart.isSingle) {
            const pillY = Math.max(8, c.y - 24)
            return (
              <g key="single-pill" filter="url(#pillShadow)">
                <rect
                  x={c.x - 30}
                  y={pillY}
                  width="60"
                  height="18"
                  rx="6"
                  fill="var(--surface)"
                  stroke="#FB923C"
                  strokeWidth="1.2"
                />
                <text
                  x={c.x}
                  y={pillY + 12.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill="var(--label)"
                  style={{ fontFamily: 'var(--font-num, inherit)' }}
                >
                  {isFa ? `${toPersianDigits(fmtNum(c.w))} ${unit}` : `${fmtNum(c.w)} ${unit}`}
                </text>
              </g>
            )
          }

          // Active Scrubber Tooltip Pill (detailed popup on tap/drag)
          if (isActive) {
            const pillW = 68
            const pillH = c.diffPrev != null ? 28 : 18
            const rawX = c.x - pillW / 2
            const pillX = Math.max(chart.pad.left + 2, Math.min(chart.width - chart.pad.right - pillW - 2, rawX))
            const showBelow = c.y - pillH - 8 < 4
            const pillY = showBelow ? c.y + 10 : c.y - pillH - 8

            return (
              <g key={`active-tip-${i}`} filter="url(#pillShadow)">
                <rect
                  x={pillX}
                  y={pillY}
                  width={pillW}
                  height={pillH}
                  rx="6"
                  fill="var(--primary-action, #0f172a)"
                  stroke="#FB923C"
                  strokeWidth="1.2"
                />
                {/* Weight Value */}
                <text
                  x={pillX + pillW / 2}
                  y={pillY + (c.diffPrev != null ? 12 : 12.5)}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#FFFFFF"
                  style={{ fontFamily: 'var(--font-num, inherit)' }}
                >
                  {isFa ? `${toPersianDigits(fmtNum(c.w))} ${unit}` : `${fmtNum(c.w)} ${unit}`}
                </text>
                {/* Delta from previous weigh-in */}
                {c.diffPrev != null && (
                  <text
                    x={pillX + pillW / 2}
                    y={pillY + 23}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill={c.diffPrev > 0 ? '#F87171' : c.diffPrev < 0 ? '#34D399' : 'rgba(255,255,255,0.7)'}
                    style={{ fontFamily: 'var(--font-num, inherit)' }}
                  >
                    <tspan dir="ltr">
                      {c.diffPrev > 0 ? '+' : ''}
                      {isFa ? toPersianDigits(fmtNum(c.diffPrev)) : fmtNum(c.diffPrev)}
                    </tspan>
                  </text>
                )}
              </g>
            )
          }

          // Permanent Mini-Pills for First and Last (when no point is active)
          if (!activeCoord && (isFirst || isLast)) {
            const isLatest = isLast
            const pillW = 42
            const pillH = 15
            const pillX = isLatest
              ? Math.min(c.x - 21, chart.width - chart.pad.right - pillW)
              : Math.max(c.x - 21, chart.pad.left)
            const pillY = Math.max(4, c.y - 20)

            return (
              <g key={`default-pill-${i}`} filter="url(#pillShadow)">
                <rect
                  x={pillX}
                  y={pillY}
                  width={pillW}
                  height={pillH}
                  rx="4.5"
                  fill={isLatest ? 'rgba(251, 146, 60, 0.15)' : 'var(--surface)'}
                  stroke={isLatest ? '#FB923C' : 'rgba(148, 163, 184, 0.4)'}
                  strokeWidth="0.8"
                />
                <text
                  x={pillX + pillW / 2}
                  y={pillY + 10.5}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="800"
                  fill={isLatest ? '#EA580C' : 'var(--label)'}
                  style={{ fontFamily: 'var(--font-num, inherit)' }}
                >
                  {isFa ? toPersianDigits(fmtNum(c.w)) : fmtNum(c.w)}
                </text>
              </g>
            )
          }

          return null
        })}

        {/* 10. Date Span on Bottom */}
        {!chart.isSingle && chart.pts.length > 1 ? (
          <g>
            <text
              x={Math.max(28, chart.coords[0].x)}
              y={chart.height - 5}
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="var(--label-3)"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {fmtDate(chart.pts[0].d)}
            </text>
            <text
              x={Math.min(chart.width - 28, chart.coords[chart.coords.length - 1].x)}
              y={chart.height - 5}
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="var(--label-3)"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {fmtDate(chart.pts[chart.pts.length - 1].d)}
            </text>
          </g>
        ) : (
          /* Single point date centered at bottom */
          chart.pts?.[0]?.d && (
            <text
              x={chart.coords[0]?.x || chart.width / 2}
              y={chart.height - 5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="var(--label-3)"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {fmtDate(chart.pts[0].d)}
            </text>
          )
        )}
      </svg>
    </div>
  )
}
