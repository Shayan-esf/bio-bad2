import { motion } from 'framer-motion'
import { fmtNum, fmtDate } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { t } from '../../../../lib/i18n/i18n.js'

export default function WeightSparklineChart({
  chart,
  isFa,
  unit,
  targetW,
  activePointIdx,
  setActivePointIdx,
}) {
  if (!chart) return null

  // Clean, high-craft milestone card when user only has 1 initial weigh-in
  if (chart.isSingle) {
    return (
      <div className="relative z-10 w-full p-3 sm:p-3.5 rounded-2xl bg-[var(--surface-2)]/60 border border-amber-500/20 flex items-center gap-3 select-none">
        {/* <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3v18h18" />
            <path d="m19 9-5 5-4-4-3 3" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-[var(--label)] leading-snug">
            {isFa ? 'وزن پایه شما ثبت شد' : 'Baseline weight recorded'}
          </div>
          <div className="text-[11px] text-[var(--label-3)] leading-tight mt-0.5">
            {isFa
              ? 'با ثبت روزهای آینده، نمودار پیوسته نوسانات و روند بدنی به صورت خودکار فعال می‌شود.'
              : t('Log more days to see fluctuation curve.')}
          </div>
        </div> */}
      </div>
    )
  }

  return (
    <div
      className="relative z-10 w-full overflow-hidden select-none p-2 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5"
      style={{ height: 124 }}
    >
      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="w-full h-full overflow-visible block"
      >
        <defs>
          <linearGradient id="todayWeightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#F97316" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
          </linearGradient>

          {/* Point Glow Filter */}
          <filter id="pointGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#F97316" floodOpacity="0.65" />
          </filter>
        </defs>

        {/* Horizontal Scale Gridlines */}
        {!chart.isSingle && (
          <g opacity="0.9">
            {/* Max Y Gridline */}
            <line
              x1={chart.pad.left}
              y1={chart.yTop}
              x2={chart.width - chart.pad.right}
              y2={chart.yTop}
              stroke="rgba(125, 125, 125, 0.16)"
              strokeWidth="0.8"
              strokeDasharray="3 3"
            />
            {/* Min Y Gridline */}
            {chart.maxW !== chart.minW && (
              <line
                x1={chart.pad.left}
                y1={chart.yBottom}
                x2={chart.width - chart.pad.right}
                y2={chart.yBottom}
                stroke="rgba(125, 125, 125, 0.16)"
                strokeWidth="0.8"
                strokeDasharray="3 3"
              />
            )}
          </g>
        )}

        {/* Target Goal Reference Line (if within range) */}
        {chart.targetY != null && (
          <g>
            <line
              x1={chart.pad.left}
              y1={chart.targetY}
              x2={chart.width - chart.pad.right}
              y2={chart.targetY}
              stroke="#38BDF8"
              strokeWidth="1.2"
              strokeDasharray="4 3"
              opacity="0.85"
            />
            <text
              x={chart.width - chart.pad.right}
              y={chart.targetY - 4}
              textAnchor="end"
              fontSize="8.5"
              fontWeight="bold"
              fill="#38BDF8"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {isFa ? `هدف ${toPersianDigits(fmtNum(targetW))}` : `Goal ${fmtNum(targetW)}`}
            </text>
          </g>
        )}

        {/* Smooth Volumetric Area Fill */}
        {!chart.isSingle && (
          <motion.path
            d={chart.area}
            fill="url(#todayWeightGrad)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
        )}

        {/* Dynamic Smooth Spline Curve */}
        {!chart.isSingle && (
          <motion.path
            d={chart.smoothPath}
            fill="none"
            stroke="#FB923C"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="drop-shadow(0 2px 4px rgba(251, 146, 60, 0.35))"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
        )}

        {/* Interactive Data Nodes and Value Callouts */}
        {chart.coords.map((c, i) => {
          const isLast = i === chart.coords.length - 1
          const isFirst = i === 0
          const isActive = activePointIdx === i
          const showPill = isActive || (!chart.isSingle && (isFirst || isLast))

          return (
            <g
              key={i}
              className="cursor-pointer"
              onClick={() => setActivePointIdx(isActive ? null : i)}
            >
              <circle
                cx={c.x}
                cy={c.y}
                r={isActive ? 6 : isLast ? 4.5 : 3.5}
                fill={isLast || isActive ? '#FB923C' : 'var(--surface)'}
                stroke="#FB923C"
                strokeWidth={isActive ? 2.5 : 1.8}
                filter={isLast || isActive ? 'url(#pointGlow)' : undefined}
              />

              {/* Clear Non-Overlapping Value Pill Above Node */}
              {showPill && (
                <g>
                  {/* Subtle pill backdrop */}
                  <rect
                    x={c.x - 21}
                    y={Math.max(2, c.y - 20)}
                    width="42"
                    height="15"
                    rx="4.5"
                    fill={isActive ? 'var(--primary-action, #0f172a)' : 'var(--surface)'}
                    stroke={isActive ? '#FB923C' : 'rgba(251, 146, 60, 0.4)'}
                    strokeWidth="0.8"
                    filter="drop-shadow(0 1px 3px rgba(0,0,0,0.15))"
                  />
                  <text
                    x={c.x}
                    y={Math.max(2, c.y - 20) + 10.5}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="800"
                    fill={isActive ? '#FFFFFF' : 'var(--label)'}
                    style={{ fontFamily: 'var(--font-num, inherit)' }}
                  >
                    {isFa ? toPersianDigits(fmtNum(c.w)) : fmtNum(c.w)}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {/* Date Span on Bottom */}
        {!chart.isSingle && chart.pts.length > 1 && (
          <>
            <text
              x={chart.coords[0].x}
              y={chart.height - 5}
              textAnchor="start"
              fontSize="9"
              fontWeight="600"
              fill="var(--label-3)"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {fmtDate(chart.pts[0].d)}
            </text>
            <text
              x={chart.coords[chart.coords.length - 1].x}
              y={chart.height - 5}
              textAnchor="end"
              fontSize="9"
              fontWeight="600"
              fill="var(--label-3)"
              style={{ fontFamily: 'var(--font-num, inherit)' }}
            >
              {fmtDate(chart.pts[chart.pts.length - 1].d)}
            </text>
          </>
        )}

        {/* Single Point Hint */}
        {chart.isSingle && (
          <text
            x={chart.width / 2}
            y={chart.height - 8}
            textAnchor="middle"
            fontSize="10"
            fill="var(--label-3)"
          >
            {isFa ? 'یک وزن ثبت شده؛ با ثبت روزهای بعد نمودار نوسان کامل می‌شود.' : t('Log more days to see fluctuation curve.')}
          </text>
        )}
      </svg>
    </div>
  )
}
