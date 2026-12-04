import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { HEALTH_WEEK_AXIS, HEALTH_WEEK_TICKS_FA, healthWeekDates } from '../../lib/health-week.js'
import { healthRecordDate, recordTime } from '../../model/provider-records.js'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import {
  HRV_STATUSES,
  getHrvStatus,
  getHrvTrendData,
} from '../../lib/heart/heart-helper.js'

export default function HrvTrendCard({
  baselineMs = 58,
  method = 'RMSSD',
  telemetryRecords = null,
  selectedDate,
  sample = true,
  hasData = true,
  onInsightTap,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [mode, setMode] = useState('nightly') // 'nightly' | 'daily'
  const [range, setRange] = useState('week') // 'week' | 'month' | 'sixMonths'
  const [selectedPointId, setSelectedPointId] = useState(null)
  const calendarWeek = isFa && !sample && selectedDate && range === 'week'

  // Fallback demo data from helper or real backend telemetry records
  const points = useMemo(() => {
    if (!hasData) return []
    if (Array.isArray(telemetryRecords) && telemetryRecords.length && (!sample || (telemetryRecords.length >= 3 && range === 'week'))) {
      const dates = calendarWeek ? healthWeekDates(selectedDate) : null
      const records = dates ? Array.from(new Map(telemetryRecords.flatMap(record => {
        const date = record.date ?? healthRecordDate(recordTime(record), record.zoneOffsetSeconds)
        return dates.includes(date) ? [[date, { ...record, date }]] : []
      })).values()).sort((a, b) => a.date.localeCompare(b.date)) : telemetryRecords
      return records.slice(-({ week: 7, month: 30, sixMonths: 180 }[range])).flatMap((r, idx) => {
        const val = Number(r.rmssd ?? r.sdnn ?? r.hrvRmssd ?? r.value)
        if (!(val > 0)) return []
        return [{
          id: `tel-hrv-${idx}`,
          label: r.date ? r.date.slice(5) : `روز ${idx + 1}`,
          hrvMs: val,
          hour: dates?.indexOf(r.date),
          usualValue: baselineMs,
          baselineMs,
          diff: val - baselineMs,
        }]
      })
    }
    if (!sample) return []
    const raw = getHrvTrendData(range, mode, baselineMs)
    return raw.map(p => ({
      ...p,
      usualValue: baselineMs,
    }))
  }, [range, mode, baselineMs, telemetryRecords, hasData, sample, selectedDate, calendarWeek])

  const selectedPoint = useMemo(() => {
    return points.find(p => p.id === selectedPointId) || points[points.length - 1]
  }, [points, selectedPointId])

  const activeStatus = getHrvStatus(selectedPoint?.hrvMs, baselineMs)
  const trendColor = mode === 'nightly' ? '#8B5CF6' : '#FF3030'

  const chartData = useMemo(() => {
    return points.map(p => ({
      value: p.hrvMs,
      hour: p.hour,
      label: p.label,
      usualValue: p.usualValue,
      diff: p.diff,
      id: p.id
    }))
  }, [points])

  return (
    <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start">
      {/* 1. Header with Mode & Range Switchers */}
      <div className="mb-3 space-y-1.5">
        {/* Title row with 2-word mode switch (شبانه / روزانه) without icons */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? 'تغییرپذیری ضربان قلب (HRV)' : 'Heart Rate Variability'}
            </h3>
         
          </div>

          {/* Mode Switcher: Nightly vs Daily - no icons to maximize space */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
            <button
              type="button"
              onClick={() => setMode('nightly')}
              className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                mode === 'nightly'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? 'شبانه' : 'Nightly'}
            </button>
            <button
              type="button"
              onClick={() => setMode('daily')}
              className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                mode === 'daily'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? 'روزانه' : 'Daily'}
            </button>
          </div>
        </div>

        {/* Range Tabs (max 3 tabs: هفته, ماه, ۶ ماه) */}
        <div className="flex items-center justify-end gap-2">
          <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
            {[
              { id: 'week', labelFa: 'هفته', labelEn: 'Week' },
              { id: 'month', labelFa: 'ماه', labelEn: 'Month' },
              { id: 'sixMonths', labelFa: '۶ ماه', labelEn: '6 Months' },
            ].map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRange(r.id)
                  setSelectedPointId(null)
                }}
                className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                  range === r.id
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {isFa ? r.labelFa : r.labelEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Reading Summary Hero Banner (Clean, no collision on mobile) */}
      <div className="relative mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-purple-500/10 via-[var(--surface-2)]/70 to-indigo-500/5 border border-purple-500/20 dark:border-purple-500/30 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {/* Start side (RTL: right) - Metric info */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25 flex items-center justify-center shrink-0 shadow-xs">
              <Icon name="activity" size={18} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10.5px] sm:text-[11px] font-semibold text-[var(--label-2)]">
                <Icon name="calendar" size={11} className="text-purple-500 shrink-0" />
                <span className="truncate">
                  {selectedPoint
                    ? (isFa ? `ثبت روز: ${toPersianDigits(selectedPoint.label)}` : `Day: ${selectedPoint.label}`)
                    : (isFa ? 'میانگین HRV' : 'Average HRV')}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                <span className="text-2xl sm:text-3xl font-black text-[var(--label)] font-mono leading-none tracking-tight">
                  {!hasData ? '--' : toPersianDigits(selectedPoint?.hrvMs ?? 64)}
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold text-[var(--label-2)] whitespace-nowrap">ms {method}</span>

                {/* Delta from baseline */}
                {hasData && selectedPoint && selectedPoint.diff != null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-bold inline-flex items-center gap-0.5 font-mono ${
                      selectedPoint.diff > 0
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : selectedPoint.diff < 0
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                    }`}
                  >
                    <span>{selectedPoint.diff > 0 ? '+' : ''}{toPersianDigits(selectedPoint.diff)}</span>
                    <span className="font-sans text-[8.5px] opacity-80">{isFa ? 'پایه' : 'vs base'}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* End side (RTL: left) - Status badge */}
          <div className="flex flex-col items-end gap-0.5 sm:gap-1 shrink-0 text-end">
            <div
              className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl text-[10px] sm:text-[11px] font-bold shadow-xs border flex items-center gap-1 whitespace-nowrap"
              style={{
                color: hasData ? activeStatus.tone : '#94A3B8',
                backgroundColor: hasData ? `${activeStatus.tone}15` : 'rgba(148, 163, 184, 0.1)',
                borderColor: hasData ? `${activeStatus.tone}30` : 'rgba(148, 163, 184, 0.2)',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: hasData ? activeStatus.tone : '#94A3B8' }} />
              <span>{hasData ? (isFa ? activeStatus.labelFa : activeStatus.labelEn) : (isFa ? 'بدون داده' : 'No Data')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Unified Biometric Timeline Chart */}
      <BiometricTimelineChart
        data={chartData}
        minVal={30}
        maxVal={75}
        guidelines={[
          { value: 70, label: '۷۰' },
          { value: 60, label: '۶۰' },
          { value: 50, label: '۵۰' },
          { value: 40, label: '۴۰' },
          { value: 30, label: '۳۰' }
        ]}
        baseline={{
          value: baselineMs,
          label: isFa ? 'پایه' : 'Base',
          color: '#FFA7A7',
          dashed: true
        }}
        lineColor={trendColor}
        gradientId="hrvTimelineGradient"
        xTicks={calendarWeek ? HEALTH_WEEK_TICKS_FA : chartData.map(d => d.label)}
        xDomain={calendarWeek ? HEALTH_WEEK_AXIS : undefined}
        scrollable={calendarWeek ? false : undefined}
        reverseXAxis={isFa && (range === 'week' || range === 'month')}
        height={160}
        unit=" ms"
        onPointSelect={(data, idx) => setSelectedPointId(points[idx]?.id)}
        selectedPoint={selectedPoint ? { value: selectedPoint.hrvMs, id: selectedPoint.id } : null}
        pulseLastPoint={true}
        showDots={true}
        emptyText={isFa ? 'داده‌ای برای تنوع ضربان قلب (HRV) ثبت نشده است' : 'No HRV data recorded'}
      />

      {/* 4. AI Insight Row */}
      <div
        onClick={onInsightTap}
        className="mt-3.5 p-3 rounded-2xl bg-gradient-to-r from-purple-500/10 via-rose-500/10 to-transparent hover:from-purple-500/15 border border-purple-500/20 flex items-center justify-between gap-2.5 cursor-pointer transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Icon name="sparkles" size={13} />
          </span>
          <p className="text-[11px] text-[var(--label)] truncate m-0 font-medium">
            {!hasData || chartData.length === 0
              ? (isFa
                  ? 'برای تحلیل هوشمند تنوع ضربان (HRV)، نیاز به ثبت داده‌های پیوسته است.'
                  : 'Continuous monitoring is required for HRV analysis.')
              : (isFa
                  ? 'تنوع ضربان قلب شبانه نشان‌دهنده فعالیت بهینه عصب واگ و ریکاوری باکیفیت است.'
                  : 'Nighttime RMSSD indicates optimal parasympathetic tone and high recovery capacity.')}
          </p>
        </div>
        <Icon name="chevronLeft" size={14} className="text-[var(--label-2)] shrink-0" />
      </div>
    </div>
  )
}
