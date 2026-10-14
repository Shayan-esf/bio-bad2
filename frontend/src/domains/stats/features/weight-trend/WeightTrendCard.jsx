import { useMemo, useState } from 'react'
import { bwSheet, goalSheet, weighInsSheet } from '../../../../sheets.jsx'
import { fmtNum, fmtDate, weekStartOf } from '../../../../lib/i18n/format.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { weeklyWeights } from '../../../../lib/history/bodyweight.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import Icon from '../../../../components/ui/Icon.jsx'

const INITIAL_ROWS = 3

export default function WeightTrendCard({ S }) {
  const [all, setAll] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const list = S?.bodyweight || []
  const hasData = list.length > 0
  const unit = S?.unit || 'kg'

  // Latest and Previous entries
  const latest = hasData ? list[list.length - 1] : null
  const prev = list.length > 1 ? list[list.length - 2] : null
  const deltaLast = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null

  // Total delta from beginning
  const first = hasData ? list[0] : null
  const totalDelta = latest && first && list.length > 1 ? Math.round((latest.w - first.w) * 10) / 10 : null

  // Distance to goal
  const targetW = S?.targetW ? Number(S.targetW) : null
  const goalDelta = targetW && latest ? Math.round((latest.w - targetW) * 10) / 10 : null

  // Weekly calculations
  const ws = weekStartOf(S)
  const weeks = useMemo(() => weeklyWeights(list, ws), [list, ws])
  const latestWeekAvg = weeks.length > 0 ? Math.round(weeks[0].avg * 10) / 10 : null
  const prevWeekAvg = weeks.length > 1 ? Math.round(weeks[1].avg * 10) / 10 : null
  const weekDelta = latestWeekAvg != null && prevWeekAvg != null ? Math.round((latestWeekAvg - prevWeekAvg) * 10) / 10 : null

  // Reverse list for recent records
  const recentEntries = useMemo(() => {
    return [...list].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0))
  }, [list])

  const shownEntries = all ? recentEntries.slice(0, 10) : recentEntries.slice(0, INITIAL_ROWS)

  // SVG Trend Sparkline
  const sparkPoints = useMemo(() => {
    if (list.length < 2) return null
    const pts = list.slice(-14).map((b, i) => ({
      d: b.d,
      w: Number(b.w),
      idx: i
    }))
    const weights = pts.map(p => p.w)
    const minW = Math.min(...weights)
    const maxW = Math.max(...weights)
    const span = maxW - minW || 1
    const padMin = minW - span * 0.15
    const padMax = maxW + span * 0.15
    const range = padMax - padMin

    const width = 280
    const height = 75
    const coords = pts.map((p, i) => {
      const x = 15 + (i / (pts.length - 1)) * (width - 30)
      const y = height - 12 - ((p.w - padMin) / range) * (height - 24)
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: p.w, d: p.d }
    })

    const polyline = coords.map(c => `${c.x},${c.y}`).join(' ')
    const area = `${coords[0].x},${height} ` + coords.map(c => `${c.x},${c.y}`).join(' ') + ` ${coords[coords.length - 1].x},${height}`

    // Target reference line Y
    let targetY = null
    if (targetW && targetW >= padMin && targetW <= padMax) {
      targetY = height - 12 - ((targetW - padMin) / range) * (height - 24)
    }

    return { coords, polyline, area, minW, maxW, targetY }
  }, [list, targetW])

  if (!hasData) {
    return (
      <div className="card card-energy card-spec" {...tappable(() => bwSheet())} style={{ cursor: 'pointer' }}>
        <div className="card-spec-header">
          <div className="card-spec-header-right">
            <span className="card-icon-squircle peach">
              <Icon name="scale" />
            </span>
            <div>
              <h2 className="card-spec-title" style={{ margin: 0 }}>
                {isFa ? 'روند و تغییرات وزن بدن' : t('Body weight')}
              </h2>
              <div className="card-spec-sub">
                {isFa ? 'پایش پیوسته وزن و نوسانات شاخص ترکیب بدن' : t('Track weight changes, weekly averages, and goal progress')}
              </div>
            </div>
          </div>
          <button
            className="card-circle-open-btn"
            onClick={e => { e.stopPropagation(); bwSheet() }}
            aria-label={t('Log body weight')}
            type="button"
          >
            <span className="sr-only">{t('Log body weight')}</span>
            <Icon name="plus" />
          </button>
        </div>

        <div className="card-spec-empty">
          <div className="card-spec-empty-icon peach">
            <Icon name="scale" />
          </div>
          <div className="card-spec-empty-title">
            {isFa ? 'هنوز وزنی ثبت نشده است' : t('No weigh-ins yet')}
          </div>
          <div className="card-spec-empty-sub">
            {isFa
              ? 'با ثبت وزن روزانه یا هفتگی، نمودار روند، میانگین متحرک و وضعیت هدف بدنی شما پایش می‌شود.'
              : t('Log your weight to start the curve, track weekly averages, and reach your target.')}
          </div>
          <button
            type="button"
            className="card-spec-empty-btn"
            onClick={e => { e.stopPropagation(); bwSheet() }}
          >
            <Icon name="plus" />
            <span>{isFa ? 'ثبت اولین وزن‌کشی' : t('Log body weight')}</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="card card-energy card-spec"
      {...tappable(() => weighInsSheet())}
      style={{ cursor: 'pointer' }}
    >
      {/* Header */}
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle peach">
            <Icon name="scale" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>
              {isFa ? 'روند و تغییرات وزن بدن' : t('Body weight')}
            </h2>
            <div className="card-spec-sub">
              {isFa ? 'پایش پیوسته وزن و نوسانات شاخص ترکیب بدن' : t('Track weight changes, weekly averages, and goal progress')}
            </div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); weighInsSheet() }}
          aria-label={t('All weigh-ins')}
          type="button"
          title={isFa ? 'مشاهده تاریخچه کامل و نمودار' : t('All weigh-ins')}
        >
          <span className="sr-only">{t('All weigh-ins')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      {/* Metric Row */}
      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span className="card-spec-num" style={{ fontSize: 26, fontWeight: 800 }}>
            {latest ? (isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)) : '–'}
          </span>
          <span className="card-spec-unit" style={{ fontSize: 13, color: 'var(--label-3)' }}>
            {unit}
          </span>
        </div>

        {deltaLast != null && (
          <div
            className={`card-spec-badge ${deltaLast === 0 ? 'gray' : deltaLast > 0 ? 'orange' : 'green'}`}
          >
            <span className="card-spec-dot" />
            <span>
              {deltaLast > 0 ? '+' : ''}
              {isFa ? toPersianDigits(fmtNum(deltaLast)) : fmtNum(deltaLast)} {unit}
            </span>
          </div>
        )}

        {targetW && (
          <div
            className="card-spec-badge blue"
            onClick={e => { e.stopPropagation(); goalSheet() }}
            role="button"
            tabIndex={0}
            title={isFa ? 'تغییر وزن هدف' : t('Goal')}
          >
            <Icon name="target" style={{ fontSize: 11 }} />
            <span>
              {isFa ? `هدف: ${toPersianDigits(fmtNum(targetW))}` : `${t('Goal')}: ${fmtNum(targetW)}`}
            </span>
          </div>
        )}
      </div>

      {/* Contextual Description */}
      <div className="card-spec-metric-desc">
        {targetW != null && goalDelta != null ? (
          isFa ? (
            goalDelta === 0
              ? '🎉 وزن هدف شما کاملاً محقق شده است!'
              : goalDelta > 0
              ? `${toPersianDigits(fmtNum(goalDelta))} ${unit} تا رسیدن به وزن هدف کاهش دهید.`
              : `${toPersianDigits(fmtNum(Math.abs(goalDelta)))} ${unit} تا وزن هدف افزایش دهید.`
          ) : (
            goalDelta === 0
              ? 'Target weight achieved!'
              : `${fmtNum(Math.abs(goalDelta))} ${unit} ${goalDelta > 0 ? 'above' : 'below'} target weight.`
          )
        ) : (
          isFa
            ? `${toPersianDigits(list.length)} وزن‌کشی ثبت‌شده · برای پایش بهتر هدف وزن خود را تعیین کنید.`
            : `${list.length} weigh-ins logged. Tap to set your target goal.`
        )}
      </div>

      {/* Sparkline Area Chart */}
      {sparkPoints && (
        <div className="card-spec-chart card-weight-chart" style={{ padding: '8px 12px 10px', position: 'relative' }}>
          <svg viewBox="0 0 280 75" className="w-full h-[70px] overflow-visible block">
            <defs>
              <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--peach)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--peach)" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Target line */}
            {sparkPoints.targetY != null && (
              <line
                x1="15"
                y1={sparkPoints.targetY}
                x2="265"
                y2={sparkPoints.targetY}
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeDasharray="4 3"
                opacity="0.7"
              />
            )}

            {/* Area fill */}
            <polygon points={sparkPoints.area} fill="url(#weightAreaGrad)" />

            {/* Trend line */}
            <polyline
              points={sparkPoints.polyline}
              fill="none"
              stroke="var(--peach)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data Points */}
            {sparkPoints.coords.map((c, i) => {
              const isLast = i === sparkPoints.coords.length - 1
              return (
                <circle
                  key={i}
                  cx={c.x}
                  cy={c.y}
                  r={isLast ? 4.5 : 2.5}
                  fill={isLast ? 'var(--peach)' : 'var(--surface)'}
                  stroke="var(--peach)"
                  strokeWidth="2"
                />
              )
            })}
          </svg>

          {/* Mini Summary Stats Row */}
          <div className="grid grid-cols-3 gap-2 pt-2 mt-1 border-t border-[var(--sep)] text-center">
            <div>
              <div className="text-[10px] text-[var(--label-3)] font-semibold">
                {isFa ? 'میانگین ۷ روزه' : t('7-day avg')}
              </div>
              <div className="text-xs font-bold text-[var(--label-1)] mt-0.5">
                {latestWeekAvg ? (isFa ? toPersianDigits(fmtNum(latestWeekAvg)) : fmtNum(latestWeekAvg)) : '–'} {unit}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--label-3)] font-semibold">
                {isFa ? 'تغییرات هفته' : t('Weekly change')}
              </div>
              <div
                className="text-xs font-bold mt-0.5"
                style={{
                  color: weekDelta == null ? 'var(--label-1)' : weekDelta > 0 ? 'var(--orange)' : 'var(--green)'
                }}
              >
                {weekDelta != null ? (
                  `${weekDelta > 0 ? '+' : ''}${isFa ? toPersianDigits(fmtNum(weekDelta)) : fmtNum(weekDelta)} ${unit}`
                ) : '–'}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--label-3)] font-semibold">
                {isFa ? 'تغییر کل دوره' : t('Total change')}
              </div>
              <div
                className="text-xs font-bold mt-0.5"
                style={{
                  color: totalDelta == null ? 'var(--label-1)' : totalDelta > 0 ? 'var(--orange)' : 'var(--green)'
                }}
              >
                {totalDelta != null ? (
                  `${totalDelta > 0 ? '+' : ''}${isFa ? toPersianDigits(fmtNum(totalDelta)) : fmtNum(totalDelta)} ${unit}`
                ) : '–'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Recent Weigh-ins List */}
      <div
        className="card-spec-chart"
        style={{ padding: '8px 12px', margin: '4px 0' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] pb-1.5 mb-1 border-b border-[var(--sep)]">
          <span>{isFa ? 'ثبت‌های اخیر وزن‌کشی' : t('Recent weigh-ins')}</span>
          <span className="text-[11px] font-normal text-[var(--label-3)]">
            {isFa ? `${toPersianDigits(list.length)} مورد` : `${list.length} entries`}
          </span>
        </div>

        <div className="flex flex-col divide-y divide-[var(--sep)]">
          {shownEntries.map((b, i) => {
            const entryDelta = i < shownEntries.length - 1
              ? Math.round((b.w - shownEntries[i + 1].w) * 10) / 10
              : null
            return (
              <div key={b.d + i} className="flex items-center justify-between py-2 text-xs">
                <span className="text-[var(--label-3)]">{fmtDate(b.d, true)}</span>
                <div className="flex items-center gap-2">
                  {entryDelta != null && entryDelta !== 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        entryDelta > 0
                          ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}
                    >
                      {entryDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(entryDelta)) : fmtNum(entryDelta)}
                    </span>
                  )}
                  <span className="font-bold text-[var(--label-1)]">
                    {isFa ? toPersianDigits(fmtNum(b.w)) : fmtNum(b.w)} <span className="text-[10px] font-normal text-[var(--label-3)]">{unit}</span>
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {recentEntries.length > INITIAL_ROWS && (
          <div className="text-center pt-2 mt-1">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:opacity-80 transition-opacity bg-transparent border-0 cursor-pointer p-1"
              onClick={e => {
                e.stopPropagation()
                setAll(v => !v)
              }}
            >
              <span>
                {all
                  ? (isFa ? 'نمایش کمتر' : t('Show less'))
                  : (isFa ? `نمایش همه (${toPersianDigits(recentEntries.length)} ثبت)` : t('Show all ({0})', recentEntries.length))}
              </span>
              <Icon name={all ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 13 }} />
            </button>
          </div>
        )}
      </div>

      {/* Action awareness bar */}
      <div className="flex items-center justify-between gap-2 pt-1" onClick={e => e.stopPropagation()}>
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => bwSheet()}
        >
          <Icon name="plus" style={{ fontSize: 13 }} />
          <span>{isFa ? 'ثبت وزن' : t('Log')}</span>
        </button>

        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => goalSheet()}
        >
          <Icon name="target" style={{ fontSize: 13 }} />
          <span>{isFa ? 'تنظیم هدف' : t('Goal')}</span>
        </button>

        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => weighInsSheet()}
        >
          <Icon name="history" style={{ fontSize: 13 }} />
          <span>{isFa ? 'تحلیل کامل' : t('History')}</span>
        </button>
      </div>

      {/* Bottom AI Biometrics Coaching Insight */}
      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
          {isFa
            ? 'وزن روزانه تحت تأثیر نوسانات آب، سدیم و گلیکوژن تغییر می‌کند؛ شاخص قابل اعتماد پیشرفت، میانگین متحرک هفتگی در شرایط ناشتای صبحگاهی است.'
            : t('Daily weight fluctuates with water and glycogen. Look at your 7-day weekly moving average under fasted morning conditions.')}
        </span>
      </div>
    </div>
  )
}
