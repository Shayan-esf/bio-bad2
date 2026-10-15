import { useMemo, useState } from 'react'
import { bwSheet, goalSheet, weighInsSheet, bwDeltaColor } from '../../../../sheets.jsx'
import { fmtNum, fmtDate, weekStartOf, todayISO } from '../../../../lib/i18n/format.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { weeklyWeights } from '../../../../lib/history/bodyweight.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function TodayWeightCard({ S, nav }) {
  // Test contract: hide card if showWeightCard is explicitly false
  if (S?.showWeightCard === false) {
    return null
  }

  const [activePointIdx, setActivePointIdx] = useState(null)
  const isFa = baseLang(getLang()) === 'fa'
  const list = S?.bodyweight || []
  const hasData = list.length > 0
  const unit = S?.unit || 'kg'
  const targetW = S?.targetW ? Number(S.targetW) : null
  const today = todayISO()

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

  // Fluctuation Trend Chart Model (tightly scaled to show daily variations)
  const chart = useMemo(() => {
    if (!list.length) return null

    const width = 340
    const height = 95
    const pad = { top: 12, bottom: 22, left: 34, right: 14 }
    const plotW = width - pad.left - pad.right
    const plotH = height - pad.top - pad.bottom

    const pts = list.slice(-14).map((b, i) => ({
      d: b.d,
      w: Number(b.w),
      idx: i,
    }))

    const weights = pts.map(p => p.w)
    const minW = Math.min(...weights)
    const maxW = Math.max(...weights)

    // Bound range tightly to reveal real fluctuations (ensure at least 1.5kg span)
    const span = Math.max(maxW - minW, 1.5)
    const padMin = minW - span * 0.15
    const padMax = maxW + span * 0.2
    const range = padMax - padMin

    if (pts.length === 1) {
      const p = pts[0]
      const y = Math.round((pad.top + plotH * 0.5) * 10) / 10
      const x = Math.round((pad.left + plotW * 0.5) * 10) / 10
      return {
        isSingle: true,
        coords: [{ x, y, w: p.w, d: p.d, idx: 0 }],
        width,
        height,
        minW,
        maxW,
        pad,
      }
    }

    const coords = pts.map((p, i) => {
      const x = pad.left + (i / (pts.length - 1)) * plotW
      const y = pad.top + (1 - (p.w - padMin) / range) * plotH
      return {
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        w: p.w,
        d: p.d,
        idx: i,
      }
    })

    const polyline = coords.map(c => `${c.x},${c.y}`).join(' ')
    const area = `${coords[0].x},${height - pad.bottom} ` + polyline + ` ${coords[coords.length - 1].x},${height - pad.bottom}`

    // Y-Axis tick positions
    const yTop = Math.round((pad.top + (1 - (maxW - padMin) / range) * plotH) * 10) / 10
    const yBottom = Math.round((pad.top + (1 - (minW - padMin) / range) * plotH) * 10) / 10

    return {
      isSingle: false,
      coords,
      polyline,
      area,
      width,
      height,
      minW,
      maxW,
      yTop,
      yBottom,
      pad,
      pts,
    }
  }, [list])

  return (
    <section className="card card-energy rounded-2xl bg-[var(--surface)] border border-amber-500/25 dark:border-amber-400/20 p-3.5 sm:p-4 flex flex-col gap-2.5 transition-all shadow-xs overflow-hidden">
      {/* Header: Title, Current Weight, Subtitle & Compact Actions (No empty gap above) */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="card-icon-squircle peach flex-none shadow-2xs"
            style={{ width: 36, height: 36, borderRadius: 11 }}
          >
            <Icon name="scale" style={{ fontSize: 15 }} />
          </span>

          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              {/* Preserves exact text "Body weight" for Home.weight-card.test.jsx */}
              <h2 className="text-sm font-extrabold text-[var(--label)] m-0 leading-none">
                {isFa ? 'تغییرات وزن بدن' : t('Body weight')}
              </h2>

              {latest && (
                <span className="text-base font-black text-[var(--label)] tabular-nums leading-none">
                  {isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)}{' '}
                  <span className="text-xs font-semibold text-[var(--label-3)]">{unit}</span>
                </span>
              )}

              {delta != null && (
                <span
                  className="text-[11px] font-bold tabular-nums"
                  style={{ color: bwDeltaColor(delta, latest.w) }}
                >
                  ({delta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(delta)) : fmtNum(delta)})
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 mt-1 text-[10.5px] text-[var(--label-3)] flex-wrap">
              <span className={isLoggedToday ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''}>
                {isLoggedToday ? (isFa ? 'وزن امروز ثبت شده' : t('Logged today')) : (isFa ? 'امروز ثبت نشده' : t('Not logged today'))}
              </span>
              {targetW && (
                <span>
                  · {isFa ? `هدف: ${toPersianDigits(fmtNum(targetW))} ${unit}` : `${t('Goal')}: ${fmtNum(targetW)} ${unit}`}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Compact Actions */}
        <div className="flex items-center gap-1 flex-none">
          <button
            type="button"
            className="w-7 h-7 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            onClick={goalSheet}
            title={isFa ? 'تنظیم وزن هدف' : t('Goal')}
            aria-label={t('Goal')}
          >
            <Icon name="target" style={{ fontSize: 13 }} />
          </button>

          {hasData && (
            <button
              type="button"
              className="w-7 h-7 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
              onClick={weighInsSheet}
              title={isFa ? 'تاریخچه وزن' : t('History')}
              aria-label={t('History')}
            >
              <Icon name="chartLine" style={{ fontSize: 13 }} />
            </button>
          )}

          <button
            type="button"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-xs cursor-pointer border-0"
            onClick={bwSheet}
            title={isFa ? 'ثبت وزن' : t('Log body weight')}
            aria-label={t('Log body weight')}
          >
            <Icon name="plus" style={{ fontSize: 11 }} />
            <span>{isFa ? (isLoggedToday ? 'ویرایش' : 'ثبت وزن') : t('Log')}</span>
          </button>
        </div>
      </div>

      {/* Weight Fluctuation Sparkline Chart */}
      {chart ? (
        <div className="relative w-full overflow-hidden select-none" style={{ height: 95 }}>
          <svg
            viewBox={`0 0 ${chart.width} ${chart.height}`}
            className="w-full h-full overflow-visible block"
          >
            <defs>
              <linearGradient id="todayWeightGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--peach, #fb923c)" stopOpacity="0.38" />
                <stop offset="100%" stopColor="var(--peach, #fb923c)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Gridlines & Y-Axis Labels */}
            {!chart.isSingle && (
              <>
                <line
                  x1={chart.pad.left}
                  y1={chart.yTop}
                  x2={chart.width - chart.pad.right}
                  y2={chart.yTop}
                  stroke="var(--sep-op, rgba(0,0,0,0.06))"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={chart.pad.left - 4}
                  y={chart.yTop + 3.5}
                  textAnchor="end"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="var(--label-3)"
                >
                  {isFa ? toPersianDigits(fmtNum(chart.maxW)) : fmtNum(chart.maxW)}
                </text>

                {chart.maxW !== chart.minW && (
                  <>
                    <line
                      x1={chart.pad.left}
                      y1={chart.yBottom}
                      x2={chart.width - chart.pad.right}
                      y2={chart.yBottom}
                      stroke="var(--sep-op, rgba(0,0,0,0.06))"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={chart.pad.left - 4}
                      y={chart.yBottom + 3.5}
                      textAnchor="end"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="var(--label-3)"
                    >
                      {isFa ? toPersianDigits(fmtNum(chart.minW)) : fmtNum(chart.minW)}
                    </text>
                  </>
                )}
              </>
            )}

            {/* Gradient Area Fill */}
            {!chart.isSingle && (
              <polygon points={chart.area} fill="url(#todayWeightGrad)" />
            )}

            {/* Weight Fluctuation Curve */}
            {!chart.isSingle && (
              <polyline
                points={chart.polyline}
                fill="none"
                stroke="var(--peach, #fb923c)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Data Points */}
            {chart.coords.map((c, i) => {
              const isLast = i === chart.coords.length - 1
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
                    r={isActive ? 5.5 : isLast ? 4.5 : 3}
                    fill={isLast || isActive ? 'var(--peach, #fb923c)' : 'var(--surface)'}
                    stroke="var(--peach, #fb923c)"
                    strokeWidth={isActive ? 2.5 : 2}
                  />

                  {/* Active Tooltip Badge */}
                  {isActive && (
                    <g>
                      <rect
                        x={Math.max(4, Math.min(chart.width - 56, c.x - 26))}
                        y={Math.max(2, c.y - 24)}
                        width="52"
                        height="18"
                        rx="5"
                        fill="var(--surface-3, #333)"
                        stroke="var(--sep)"
                        strokeWidth="0.5"
                      />
                      <text
                        x={Math.max(4, Math.min(chart.width - 56, c.x - 26)) + 26}
                        y={Math.max(2, c.y - 24) + 12}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="bold"
                        fill="var(--label)"
                      >
                        {isFa ? toPersianDigits(fmtNum(c.w)) : fmtNum(c.w)} {unit}
                      </text>
                    </g>
                  )}
                </g>
              )
            })}

            {/* Date Labels on bottom */}
            {!chart.isSingle && chart.pts.length > 1 && (
              <>
                <text
                  x={chart.coords[0].x}
                  y={chart.height - 6}
                  textAnchor="start"
                  fontSize="9"
                  fill="var(--label-3)"
                >
                  {fmtDate(chart.pts[0].d)}
                </text>
                <text
                  x={chart.coords[chart.coords.length - 1].x}
                  y={chart.height - 6}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--label-3)"
                >
                  {fmtDate(chart.pts[chart.pts.length - 1].d)}
                </text>
              </>
            )}

            {/* Single Point Hint */}
            {chart.isSingle && (
              <text
                x={chart.width / 2}
                y={chart.height - 10}
                textAnchor="middle"
                fontSize="10"
                fill="var(--label-3)"
              >
                {isFa ? 'یک وزن ثبت شده؛ با ثبت روزهای بعد نمودار نوسان کامل می‌شود.' : t('Log more days to see fluctuation curve.')}
              </text>
            )}
          </svg>
        </div>
      ) : (
        <div className="py-2.5 px-3 rounded-xl bg-[var(--surface-2)]/60 text-[11px] text-[var(--label-3)] flex items-center justify-between gap-2 border border-dashed border-[var(--sep)]">
          <span>{isFa ? 'هنوز وزنی ثبت نشده است؛ وزن ناشتای خود را ثبت کنید.' : t('No weigh-ins yet. Log your weight to start tracking.')}</span>
        </div>
      )}

      {/* Bottom Compact Metrics Row */}
      {hasData && (
        <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-[var(--sep)] text-center">
          <div>
            <div className="text-[10px] text-[var(--label-3)] font-semibold truncate">
              {isFa ? 'میانگین ۷ روزه' : t('7-day avg')}
            </div>
            <div className="text-xs font-black text-[var(--label-1)] mt-0.5 tabular-nums">
              {latestWeekAvg
                ? `${isFa ? toPersianDigits(fmtNum(latestWeekAvg)) : fmtNum(latestWeekAvg)} ${unit}`
                : (latest ? `${isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)} ${unit}` : '—')}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[var(--label-3)] font-semibold truncate">
              {isFa ? 'تغییرات هفته' : t('Weekly change')}
            </div>
            <div
              className="text-xs font-black mt-0.5 tabular-nums"
              style={{
                color: weekDelta == null ? 'var(--label-1)' : weekDelta > 0 ? 'var(--orange)' : 'var(--green)'
              }}
            >
              {weekDelta != null ? (
                `${weekDelta > 0 ? '+' : ''}${isFa ? toPersianDigits(fmtNum(weekDelta)) : fmtNum(weekDelta)} ${unit}`
              ) : (isFa ? 'ثبت اولیه' : '—')}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-[var(--label-3)] font-semibold truncate">
              {targetW ? (isFa ? 'فاصله تا هدف' : t('To goal')) : (isFa ? 'تغییر کل دوره' : t('Total change'))}
            </div>
            <div
              className="text-xs font-black mt-0.5 tabular-nums"
              style={{
                color: goalDelta != null ? (goalDelta > 0 ? 'var(--orange)' : 'var(--green)') : 'var(--label-1)'
              }}
            >
              {goalDelta != null ? (
                `${goalDelta > 0 ? '-' : '+'}${isFa ? toPersianDigits(fmtNum(Math.abs(goalDelta))) : fmtNum(Math.abs(goalDelta))} ${unit}`
              ) : totalDelta != null ? (
                `${totalDelta > 0 ? '+' : ''}${isFa ? toPersianDigits(fmtNum(totalDelta)) : fmtNum(totalDelta)} ${unit}`
              ) : '—'}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
