import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { HEALTH_WEEK_AXIS, HEALTH_WEEK_TICKS_FA, healthWeekDates } from '../../lib/health-week.js'
import { healthRecordDate, recordTime } from '../../model/provider-records.js'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import { getRestingHeartRateTrend } from '../../lib/heart/heart-helper.js'

export default function RestingHeartRateCard({
  baselineBpm = 58,
  telemetryRecords = null,
  selectedDate,
  sample = true,
  hasData = true,
  onInsightTap,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [range, setRange] = useState('week') // 'week' | 'month' | 'sixMonths'
  const [selectedPointId, setSelectedPointId] = useState(null)
  const calendarWeek = isFa && !sample && selectedDate && range === 'week'

  const items = useMemo(() => {
    if (!hasData) return []
    if (Array.isArray(telemetryRecords) && telemetryRecords.length && (!sample || (telemetryRecords.length >= 3 && range === 'week'))) {
      const dates = calendarWeek ? healthWeekDates(selectedDate) : null
      const records = dates ? Array.from(new Map(telemetryRecords.flatMap(record => {
        const date = record.date ?? healthRecordDate(recordTime(record), record.zoneOffsetSeconds)
        return dates.includes(date) ? [[date, { ...record, date }]] : []
      })).values()).sort((a, b) => a.date.localeCompare(b.date)) : telemetryRecords
      return records.slice(-({ week: 7, month: 30, sixMonths: 180 }[range])).flatMap((r, idx) => {
        const val = Number(r.bpm ?? r.restingHeartRate)
        if (!(val > 0)) return []
        return [{
          id: `tel-rhr-${idx}`,
          label: r.date ? r.date.slice(5) : `روز ${idx + 1}`,
          bpm: val,
          hour: dates?.indexOf(r.date),
          baselineBpm,
          diff: val - baselineBpm,
        }]
      })
    }
    if (!sample) return []
    return getRestingHeartRateTrend(range, baselineBpm)
  }, [range, baselineBpm, telemetryRecords, hasData, sample, selectedDate, calendarWeek])

  const selectedPoint = useMemo(() => {
    return items.find(p => p.id === selectedPointId) || items[items.length - 1]
  }, [items, selectedPointId])

  const chartData = useMemo(() => {
    return items.map(p => ({
      value: p.bpm,
      hour: p.hour,
      label: p.label,
      diff: p.diff,
      id: p.id
    }))
  }, [items])

  return (
    <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start">
      {/* 1. Header with Range Tabs */}
      <div className="mb-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0 truncate">
            {isFa ? 'ضربان قلب استراحت (RHR)' : 'Resting Heart Rate (RHR)'}
          </h3>

          {/* Range Tabs - 3 tabs: هفته, ماه, ۶ ماه */}
          <div className="flex items-center gap-0.5 p-0.5 sm:p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
            {[
              { id: 'week', labelFa: 'هفته', labelEn: 'Week' },
              { id: 'month', labelFa: 'ماه', labelEn: 'Month' },
              { id: 'sixMonths', labelFa: '۶ ماه', labelEn: '6 Months' },
            ].map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setRange(opt.id)
                  setSelectedPointId(null)
                }}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold transition-all cursor-pointer ${
                  range === opt.id
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {isFa ? opt.labelFa : opt.labelEn}
              </button>
            ))}
          </div>
        </div>
        <div className="text-[10px] sm:text-[11px] text-[var(--label-2)] truncate">
          {isFa ? 'بیس‌لاین فیزیولوژیک و شاخص سازگاری قلبی و ریکاوری' : 'Physiological baseline & cardiovascular recovery index'}
        </div>
      </div>

      {/* 2. Reading Summary Hero Banner (Clean, no collision on mobile) */}
      <div className="relative mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-rose-500/10 via-[var(--surface-2)]/70 to-emerald-500/5 border border-rose-500/20 dark:border-rose-500/30 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {/* Start side (RTL: right) - Metric info */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25 flex items-center justify-center shrink-0 shadow-xs">
              <Icon name="heart" size={18} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10.5px] sm:text-[11px] font-semibold text-[var(--label-2)]">
                <Icon name="calendar" size={11} className="text-rose-500 shrink-0" />
                <span className="truncate">
                  {selectedPoint
                    ? (isFa ? `ثبت روز: ${toPersianDigits(selectedPoint.label)}` : `Date: ${selectedPoint.label}`)
                    : (isFa ? 'ضربان قلب استراحت' : 'Resting Heart Rate')}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                <span className="text-2xl sm:text-3xl font-black text-[var(--label)] font-mono leading-none tracking-tight">
                  {!hasData ? '--' : toPersianDigits(selectedPoint?.bpm ?? baselineBpm)}
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold text-[var(--label-2)] uppercase">bpm</span>

                {/* Delta from baseline */}
                {hasData && selectedPoint && (
                  selectedPoint.diff !== 0 ? (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-bold inline-flex items-center gap-0.5 font-mono ${
                        selectedPoint.diff < 0
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      <span>{selectedPoint.diff > 0 ? '+' : ''}{toPersianDigits(selectedPoint.diff)}</span>
                      <span className="font-sans text-[8.5px] opacity-80">{isFa ? 'بیس‌لاین' : 'vs base'}</span>
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded-full text-[9.5px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                      {isFa ? 'منطبق بر بیس‌لاین' : 'On baseline'}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          {/* End side (RTL: left) - Status badge */}
          <div className="flex flex-col items-end gap-0.5 sm:gap-1 shrink-0 text-end">
            <div className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl text-[10px] sm:text-[11px] font-bold shadow-xs border flex items-center gap-1 whitespace-nowrap ${
              hasData
                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                : 'text-slate-400 dark:text-slate-500 bg-slate-500/10 border-slate-500/20'
            }`}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>{hasData ? (isFa ? 'پایدار و بهینه' : 'Optimal & Steady') : (isFa ? 'بدون داده' : 'No Data')}</span>
            </div>
            <span className="text-[9px] sm:text-[10px] text-[var(--label-2)] font-medium whitespace-nowrap">
              {isFa ? `بیس‌لاین: ${toPersianDigits(baselineBpm)} bpm` : `Base: ${baselineBpm} bpm`}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Unified Biometric Timeline Chart */}
      <BiometricTimelineChart
        data={chartData}
        minVal={40}
        maxVal={65}
        guidelines={[
          { value: 65, label: '۶۵' },
          { value: 60, label: '۶۰' },
          { value: 55, label: '۵۵' },
          { value: 50, label: '۵۰' },
          { value: 45, label: '۴۵' },
          { value: 40, label: '۴۰' }
        ]}
        baseline={{
          value: baselineBpm,
          label: isFa ? 'پایه' : 'Base',
          color: '#9E9E9E',
          dashed: true
        }}
        lineColor="#FF3030"
        gradientId="rhrGradient"
        xTicks={calendarWeek ? HEALTH_WEEK_TICKS_FA : chartData.map(d => d.label)}
        xDomain={calendarWeek ? HEALTH_WEEK_AXIS : undefined}
        scrollable={calendarWeek ? false : undefined}
        reverseXAxis={isFa && (range === 'week' || range === 'month')}
        height={160}
        unit=" bpm"
        onPointSelect={(data, idx) => setSelectedPointId(items[idx]?.id)}
        selectedPoint={selectedPoint ? { value: selectedPoint.bpm, id: selectedPoint.id } : null}
        pulseLastPoint={true}
        showDots={true}
        emptyText={isFa ? 'داده‌ای برای ضربان استراحت ثبت نشده است' : 'No resting heart rate data recorded'}
      />

      {/* 4. AI Insight Row */}
      <div
        onClick={onInsightTap}
        className="mt-3.5 p-3 rounded-2xl bg-gradient-to-r from-rose-500/10 via-purple-500/10 to-transparent hover:from-rose-500/15 border border-rose-500/20 flex items-center justify-between gap-2.5 cursor-pointer transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-6 h-6 rounded-lg bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Icon name="sparkles" size={13} />
          </span>
          <p className="text-[11px] text-[var(--label)] truncate m-0 font-medium">
            {!hasData || chartData.length === 0
              ? (isFa
                  ? 'برای تحلیل هوشمند ضربان قلب استراحت، نیاز به ثبت داده‌های پیوسته است.'
                  : 'Continuous monitoring is required for resting pulse analysis.')
              : (isFa
                  ? 'ضربان قلب استراحت در طول این دوره در بازه پایدار ثبت شده و نشان‌دهنده ریکاوری قلبی مطلوب است.'
                  : 'Resting pulse maintained an optimal baseline across this training period.')}
          </p>
        </div>
        <Icon name="chevronLeft" size={14} className="text-[var(--label-2)] shrink-0" />
      </div>
    </div>
  )
}
