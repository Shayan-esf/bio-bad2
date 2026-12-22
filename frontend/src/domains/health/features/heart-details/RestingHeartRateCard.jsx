import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import HeartCardHeader, { HeartCardTabs } from './HeartCardHeader.jsx'
import { HEALTH_WEEK_AXIS, HEALTH_WEEK_TICKS_FA, healthWeekDates } from '../../lib/health-week.js'
import { healthRecordDate, recordTime } from '../../model/provider-records.js'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import { getRestingHeartRateTrend } from '../../lib/heart/heart-helper.js'
import { evaluateRestingHeartRate, resolveAgeGroup } from '../../lib/recovery/sleep-recovery-norms.js'

export default function RestingHeartRateCard({
  baselineBpm = 58,
  telemetryRecords = null,
  selectedDate,
  sample = true,
  hasData = true,
  onInsightTap,
  age = null,
  sex = 'male',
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

  const peerEval = useMemo(() => {
    if (!hasData) return null
    const bpm = selectedPoint?.bpm ?? baselineBpm
    return evaluateRestingHeartRate(bpm, { age: age || 30, sex })
  }, [hasData, selectedPoint, baselineBpm, age, sex])
  const ageGroup = resolveAgeGroup(age || 30)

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
    <section className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start">
      {/* 1. Standardized Card Header with Accessible Range Tabs */}
      <HeartCardHeader
        icon="heart"
        tone="rose"
        title={t("Resting Heart Rate (RHR)")}
        controls={
          <HeartCardTabs
            fullWidth
            tone="rose"
            ariaLabel={t("Resting heart rate period")}
            value={range}
            onChange={(nextRange) => {
              setRange(nextRange)
              setSelectedPointId(null)
            }}
            options={[
              { id: 'week', label: t("Week") },
              { id: 'month', label: t("Month") },
              { id: 'sixMonths', label: t("6 Months") },
            ]}
          />
        }
      />

      {/* 2. Clean Metric Lockup (no nested gradient box or duplicate icon) */}
      <div className="mb-3.5 pb-3 border-b border-slate-100 dark:border-white/6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-[30px] sm:text-[32px] font-black text-[var(--label)] leading-none tracking-tight tabular-nums">
              {!hasData ? '--' : toPersianDigits(selectedPoint?.bpm ?? baselineBpm)}
            </span>
            <span className="text-[12px] font-semibold text-slate-400 dark:text-slate-500 uppercase">bpm</span>
            {peerEval && (
              <span className="ms-1 rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-300">
                {peerEval.labelFa} · {ageGroup.labelFa}
              </span>
            )}

            {hasData && selectedPoint && (
              selectedPoint.diff !== 0 ? (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 ${
                    selectedPoint.diff < 0
                      ? 'bg-emerald-50 dark:bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-500/12 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  <span dir="ltr">{selectedPoint.diff > 0 ? '+' : ''}{toPersianDigits(selectedPoint.diff)}</span>
                  <span className="opacity-80">{t("vs base")}</span>
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 dark:bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                  {t("On baseline")}
                </span>
              )
            )}
          </div>

          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1">
            <Icon name="calendar" size={11} className="shrink-0" />
            <span className="truncate">
              {selectedPoint
                ? (isFa ? `ثبت روز: ${toPersianDigits(selectedPoint.label)}` : `Date: ${selectedPoint.label}`)
                : (t("Resting Heart Rate"))}
            </span>
          </div>
        </div>

        {/* Status pill & baseline */}
        <div className="flex flex-col items-end gap-1 shrink-0 text-end">
          <div className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
            hasData
              ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/12'
              : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${hasData ? 'bg-emerald-500' : 'bg-slate-400'}`} />
            <span>{hasData ? (t("Optimal & Steady")) : (t("No Data"))}</span>
          </div>
          {baselineBpm != null && (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap">
              {isFa ? `بیس‌لاین: ${toPersianDigits(baselineBpm)} bpm` : `Base: ${baselineBpm} bpm`}
            </span>
          )}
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
          label: t("Base"),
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
        emptyText={t("No resting heart rate data recorded")}
      />
    </section>
  )
}
