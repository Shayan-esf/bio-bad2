import React, { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, isoOf } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import { healthWeekDates } from '../../lib/health-week.js'

/**
 * 4 Delband Polysomnography Sleep Stage Colors (top-to-bottom):
 * 1. Awake (بیداری): #DEA0FF
 * 2. Light (سبک): #9060F5
 * 3. REM (فاز رؤیا): #C634C5
 * 4. Deep (عمیق): #43267F
 */
const STAGE_COLORS = {
  awake: '#DEA0FF',
  light: '#9060F5',
  rem: '#C634C5',
  deep: '#43267F',
}

const WEEKDAYS_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
const WEEKDAYS_EN = ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr']

// Calibrated reference stage distributions from Delband sleep_weekly_stages_chart.dart
const WEEKLY_REFERENCE_DATA = [
  { awakePct: 8, lightPct: 52, remPct: 20, deepPct: 20, durMins: 440, deepM: 88, remM: 88, lightM: 229, awakeM: 35 },
  { awakePct: 10, lightPct: 48, remPct: 22, deepPct: 20, durMins: 415, deepM: 83, remM: 91, lightM: 199, awakeM: 42 },
  { awakePct: 5, lightPct: 50, remPct: 23, deepPct: 22, durMins: 470, deepM: 103, remM: 108, lightM: 235, awakeM: 24 },
  { awakePct: 7, lightPct: 51, remPct: 22, deepPct: 20, durMins: 445, deepM: 89, remM: 98, lightM: 227, awakeM: 31 },
  { awakePct: 6, lightPct: 49, remPct: 23, deepPct: 22, durMins: 465, deepM: 102, remM: 107, lightM: 228, awakeM: 28 },
  { awakePct: 9, lightPct: 51, remPct: 21, deepPct: 19, durMins: 430, deepM: 82, remM: 90, lightM: 219, awakeM: 39 },
  { awakePct: 6, lightPct: 49, remPct: 23, deepPct: 22, durMins: 465, deepM: 102, remM: 107, lightM: 228, awakeM: 28 },
]

const MONTH_REFERENCE_DATA = [
  { labelFa: 'هفته ۱', labelEn: 'W1', awakePct: 8, lightPct: 51, remPct: 22, deepPct: 19, durMins: 448, deepM: 85, remM: 98, lightM: 228, awakeM: 37 },
  { labelFa: 'هفته ۲', labelEn: 'W2', awakePct: 7, lightPct: 50, remPct: 23, deepPct: 20, durMins: 456, deepM: 91, remM: 105, lightM: 228, awakeM: 32 },
  { awakePct: 6, lightPct: 49, remPct: 24, deepPct: 21, durMins: 468, deepM: 98, remM: 112, lightM: 229, awakeM: 29, labelFa: 'هفته ۳', labelEn: 'W3' },
  { labelFa: 'هفته ۴', labelEn: 'W4', awakePct: 6, lightPct: 48, remPct: 24, deepPct: 22, durMins: 475, deepM: 104, remM: 114, lightM: 228, awakeM: 29 },
]

const SIX_MONTH_REFERENCE_DATA = [
  { labelFa: 'اسفند', labelEn: 'Feb', awakePct: 9, lightPct: 52, remPct: 21, deepPct: 18, durMins: 432, deepM: 78, remM: 91, lightM: 225, awakeM: 38 },
  { labelFa: 'فروردین', labelEn: 'Mar', awakePct: 8, lightPct: 51, remPct: 22, deepPct: 19, durMins: 442, deepM: 84, remM: 97, lightM: 225, awakeM: 36 },
  { labelFa: 'اردیبهشت', labelEn: 'Apr', awakePct: 7, lightPct: 50, remPct: 23, deepPct: 20, durMins: 452, deepM: 90, remM: 104, lightM: 226, awakeM: 32 },
  { labelFa: 'خرداد', labelEn: 'May', awakePct: 6, lightPct: 49, remPct: 23, deepPct: 22, durMins: 462, deepM: 102, remM: 106, lightM: 226, awakeM: 28 },
  { labelFa: 'تیر', labelEn: 'Jun', awakePct: 6, lightPct: 48, remPct: 24, deepPct: 22, durMins: 470, deepM: 103, remM: 113, lightM: 226, awakeM: 28 },
  { labelFa: 'مرداد', labelEn: 'Jul', awakePct: 5, lightPct: 48, remPct: 24, deepPct: 23, durMins: 478, deepM: 110, remM: 115, lightM: 229, awakeM: 24 },
]

export default function SleepWeeklyStagesChart({
  S = null,
  history = null,
  currentIso = todayISO(),
  onSelectDay,
  hasData = true,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [period, setPeriod] = useState('week') // 'week' | 'month' | 'sixMonths'
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [selectedIso, setSelectedIso] = useState(null)

  // Use calendar weeks for Persian and rolling weeks for other languages.
  const weeklyDays = useMemo(() => {
    const list = []
    const now = history ? new Date(`${currentIso}T12:00:00`) : new Date()
    const sleepLogs = S?.sleep?.logs || []

    const dates = isFa ? healthWeekDates(currentIso) : null
    for (let index = 0; index < 7; index++) {
      const d = dates ? new Date(`${dates[index]}T12:00:00`) : new Date(now)
      if (!dates) d.setDate(now.getDate() - 6 + index)
      const iso = isoOf(d)
      const jsDay = d.getDay()
      const faDayIdx = (jsDay + 1) % 7
      const weekdayLabel = isFa ? WEEKDAYS_FA[faDayIdx] : WEEKDAYS_EN[faDayIdx]

      // Check for real data in store
      const entry = history ? history[iso] : sleepLogs.find(l => (l.date || l.dateKey) === iso)
      const fallback = history ? {} : WEEKLY_REFERENCE_DATA[index]

      const durMins = entry?.durationMinutes ?? entry?.sleepMinutes ?? fallback.durMins ?? 0
      const deepM = entry?.deepMinutes ?? fallback.deepM ?? 0
      const remM = entry?.remMinutes ?? fallback.remM ?? 0
      const lightM = entry?.lightMinutes ?? fallback.lightM ?? 0
      const awakeM = entry?.awakeMinutes ?? fallback.awakeM ?? 0

      // Normalize to 100% stack heights
      const sum = Math.max(1, deepM + remM + lightM + awakeM)
      const deepPct = Math.round((deepM / sum) * 100)
      const remPct = Math.round((remM / sum) * 100)
      const lightPct = Math.round((lightM / sum) * 100)
      const awakePct = Math.round((awakeM / sum) * 100)

      list.push({
        iso,
        label: weekdayLabel,
        isToday: iso === todayISO(),
        durMins,
        deepM,
        remM,
        lightM,
        awakeM,
        deepPct,
        remPct,
        lightPct,
        awakePct,
      })
    }
    return list
  }, [S, history, currentIso, isFa])

  const chartColumns = useMemo(() => {
    if (history && period !== 'week') return []
    if (period === 'month') {
      return MONTH_REFERENCE_DATA.map(m => ({
        label: isFa ? m.labelFa : m.labelEn,
        durMins: m.durMins,
        deepM: m.deepM,
        remM: m.remM,
        lightM: m.lightM,
        awakeM: m.awakeM,
        deepPct: m.deepPct,
        remPct: m.remPct,
        lightPct: m.lightPct,
        awakePct: m.awakePct,
      }))
    }
    if (period === 'sixMonths') {
      return SIX_MONTH_REFERENCE_DATA.map(m => ({
        label: isFa ? m.labelFa : m.labelEn,
        durMins: m.durMins,
        deepM: m.deepM,
        remM: m.remM,
        lightM: m.lightM,
        awakeM: m.awakeM,
        deepPct: m.deepPct,
        remPct: m.remPct,
        lightPct: m.lightPct,
        awakePct: m.awakePct,
      }))
    }
    return weeklyDays
  }, [period, isFa, weeklyDays, history])

  const weekIndex = weeklyDays.findIndex(day => day.iso === (onSelectDay ? currentIso : selectedIso ?? currentIso))
  const safeIndex = period === 'week' && weekIndex >= 0
    ? weekIndex
    : Math.min(selectedIndex ?? chartColumns.length - 1, chartColumns.length - 1)
  const activeColumn = chartColumns[safeIndex] || chartColumns[chartColumns.length - 1]

  // Average duration
  const avgMins = useMemo(() => {
    const sum = chartColumns.reduce((acc, c) => acc + (c.durMins || 0), 0)
    return Math.round(sum / Math.max(1, history ? chartColumns.filter(column => column.durMins > 0).length : chartColumns.length))
  }, [chartColumns, history])

  return (
    <div className="card purple card-sleep p-5 mb-4 rounded-3xl bg-[var(--surface)] border border-black/[0.06] dark:border-white/[0.08] shadow-xs select-none" data-tone="purple">
      {/* 1. Header with Title & Period Tabs */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Icon name="chart" style={{ fontSize: 16 }} />
          </div>
          <div>
            <h3 className="m-0 text-[14px] font-black text-[var(--label)] leading-tight">
              {isFa ? 'روند فازهای خواب' : 'Sleep Stage Trends'}
            </h3>
            <span className="text-[11px] text-[var(--label-2)] font-medium">
              {!hasData
                ? (isFa ? 'داده‌ای ثبت نشده است' : 'No data recorded')
                : (isFa
                    ? `میانگین دوره: ${toPersianDigits(Math.floor(avgMins / 60))}:${toPersianDigits(String(avgMins % 60).padStart(2, '0'))} ساعت`
                    : `Avg: ${Math.floor(avgMins / 60)}h ${avgMins % 60}m`)}
            </span>
          </div>
        </div>

        {/* Period Selector Tabs (Week / Month / 6 Months) */}
        <div className="flex items-center p-1 rounded-2xl bg-[var(--surface-2)] gap-1">
          <button
            type="button"
            onClick={() => { setPeriod('week'); setSelectedIndex(null) }}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              period === 'week'
                ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'هفته' : 'Week'}
          </button>
          <button
            type="button"
            disabled={history != null}
            onClick={() => { setPeriod('month'); setSelectedIndex(MONTH_REFERENCE_DATA.length - 1) }}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              period === 'month'
                ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'ماه' : 'Month'}
          </button>
          <button
            type="button"
            disabled={history != null}
            onClick={() => { setPeriod('sixMonths'); setSelectedIndex(SIX_MONTH_REFERENCE_DATA.length - 1) }}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              period === 'sixMonths'
                ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? '۶ ماه' : '6 Months'}
          </button>
        </div>
      </div>

      {!hasData ? (
        <div className="h-44 w-full rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <Icon name="moon" style={{ fontSize: 24 }} className="text-purple-500 opacity-40 mb-1.5" />
          <span className="text-[12px] font-bold text-slate-800 dark:text-slate-200">
            {isFa ? 'داده‌ای برای روند فازهای خواب ثبت نشده است' : 'No sleep stage trends recorded'}
          </span>
          <span className="text-[10.5px] text-[var(--label-2)] mt-0.5">
            {isFa ? 'با اتصال ساعت هوشمند، روند فازهای خواب در طول هفته اینجا نمایش داده می‌شود' : 'Connect smartwatch to track sleep stage trends over time'}
          </span>
        </div>
      ) : (
        <>
          {/* 2. Delband Stacked Column Stages Canvas */}
          <div className="h-[148px] w-full pt-2 pb-2 px-1 flex items-end justify-between border-b border-black/[0.05] dark:border-white/[0.06]" dir={isFa && period !== 'sixMonths' ? 'rtl' : 'ltr'}>
        {chartColumns.map((col, index) => {
          const isSelected = safeIndex === index
          const isDimmed = safeIndex !== index

          return (
            <div
              key={col.label + index}
              onClick={() => {
                setSelectedIndex(index)
                if (col.iso) {
                  setSelectedIso(col.iso)
                  onSelectDay?.(col.iso)
                }
              }}
              className="flex-1 flex flex-col items-center justify-end h-full cursor-pointer group"
            >
              {/* Stacked 100px Pill Bar */}
              <div
                className={`w-[13px] h-[100px] rounded-[4px] overflow-hidden flex flex-col transition-all duration-200 ${
                  isSelected
                    ? 'ring-2 ring-purple-500 shadow-md scale-105 opacity-100'
                    : isDimmed
                    ? 'opacity-35 hover:opacity-75'
                    : 'opacity-90 hover:opacity-100'
                }`}
              >
                {/* 1. Awake (top): #DEA0FF */}
                <div
                  style={{ height: `${col.awakePct}%`, backgroundColor: STAGE_COLORS.awake }}
                  title={`${isFa ? 'بیداری' : 'Awake'}: ${col.awakePct}%`}
                />
                {/* 2. Light: #9060F5 */}
                <div
                  style={{ height: `${col.lightPct}%`, backgroundColor: STAGE_COLORS.light }}
                  title={`${isFa ? 'سبک' : 'Light'}: ${col.lightPct}%`}
                />
                {/* 3. REM: #C634C5 */}
                <div
                  style={{ height: `${col.remPct}%`, backgroundColor: STAGE_COLORS.rem }}
                  title={`REM: ${col.remPct}%`}
                />
                {/* 4. Deep (bottom): #43267F */}
                <div
                  style={{ height: `${col.deepPct}%`, backgroundColor: STAGE_COLORS.deep }}
                  title={`${isFa ? 'عمیق' : 'Deep'}: ${col.deepPct}%`}
                />
              </div>

              {/* Day / Period Label */}
              <span
                className={`mt-2 text-[10px] font-bold transition-colors ${
                  isSelected
                    ? 'text-purple-600 dark:text-purple-400 font-black'
                    : 'text-[var(--label-2)]'
                }`}
              >
                {col.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* 3. Selected Column Stage Breakdown Card (Delband Stage Values) */}
      {activeColumn && (
        <div className="mt-3.5 p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11.5px] font-extrabold text-[var(--label)]">
              {isFa ? `جزئیات ${activeColumn.label}` : `Breakdown: ${activeColumn.label}`}
            </span>
            <span className="text-[12px] font-black text-purple-600 dark:text-purple-400">
              {toPersianDigits(Math.floor(activeColumn.durMins / 60))}:{toPersianDigits(String(activeColumn.durMins % 60).padStart(2, '0'))} {isFa ? 'ساعت' : 'hrs'}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-center">
            {/* Deep */}
            <div className="p-1.5 rounded-xl bg-white dark:bg-slate-800/60 border border-black/[0.04] dark:border-white/[0.05]">
              <span className="text-[9.5px] font-bold text-[var(--label-2)] block">{isFa ? 'عمیق' : 'Deep'}</span>
              <span className="text-[11.5px] font-black" style={{ color: STAGE_COLORS.deep }}>
                {toPersianDigits(Math.floor(activeColumn.deepM / 60))}:{toPersianDigits(String(activeColumn.deepM % 60).padStart(2, '0'))}
              </span>
            </div>

            {/* REM */}
            <div className="p-1.5 rounded-xl bg-white dark:bg-slate-800/60 border border-black/[0.04] dark:border-white/[0.05]">
              <span className="text-[9.5px] font-bold text-[var(--label-2)] block">REM</span>
              <span className="text-[11.5px] font-black" style={{ color: STAGE_COLORS.rem }}>
                {toPersianDigits(Math.floor(activeColumn.remM / 60))}:{toPersianDigits(String(activeColumn.remM % 60).padStart(2, '0'))}
              </span>
            </div>

            {/* Light */}
            <div className="p-1.5 rounded-xl bg-white dark:bg-slate-800/60 border border-black/[0.04] dark:border-white/[0.05]">
              <span className="text-[9.5px] font-bold text-[var(--label-2)] block">{isFa ? 'سبک' : 'Light'}</span>
              <span className="text-[11.5px] font-black" style={{ color: STAGE_COLORS.light }}>
                {toPersianDigits(Math.floor(activeColumn.lightM / 60))}:{toPersianDigits(String(activeColumn.lightM % 60).padStart(2, '0'))}
              </span>
            </div>

            {/* Awake */}
            <div className="p-1.5 rounded-xl bg-white dark:bg-slate-800/60 border border-black/[0.04] dark:border-white/[0.05]">
              <span className="text-[9.5px] font-bold text-[var(--label-2)] block">{isFa ? 'بیداری' : 'Awake'}</span>
              <span className="text-[11.5px] font-black" style={{ color: STAGE_COLORS.awake }}>
                {toPersianDigits(activeColumn.awakeM)}د
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Delband Sleep Weekly Stages Legend */}
      <div className="mt-3 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between text-[10.5px] font-bold text-[var(--label-2)]">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STAGE_COLORS.deep }} />
          <span>{isFa ? 'عمیق' : 'Deep'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STAGE_COLORS.rem }} />
          <span>REM</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STAGE_COLORS.light }} />
          <span>{isFa ? 'سبک' : 'Light'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STAGE_COLORS.awake }} />
          <span>{isFa ? 'بیداری' : 'Awake'}</span>
        </div>
      </div>
        </>
      )}
    </div>
  )
}
