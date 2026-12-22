import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import HeartCardHeader, { HeartCardTabs } from './HeartCardHeader.jsx'
import { HEALTH_WEEK_AXIS, HEALTH_WEEK_TICKS_FA, healthWeekDates } from '../../lib/health-week.js'
import { healthRecordDate, recordTime } from '../../model/provider-records.js'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import {
  HRV_STATUSES,
  getHrvStatus,
  getHrvTrendData,
} from '../../lib/heart/heart-helper.js'
import { evaluateHrvRmssd, resolveAgeGroup } from '../../lib/recovery/sleep-recovery-norms.js'

export default function HrvTrendCard({
  baselineMs = 58,
  method = 'RMSSD',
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
    const raw = getHrvTrendData(range, 'nightly', baselineMs)
    return raw.map(p => ({
      ...p,
      usualValue: baselineMs,
    }))
  }, [range, baselineMs, telemetryRecords, hasData, sample, selectedDate, calendarWeek])

  const selectedPoint = useMemo(() => {
    return points.find(p => p.id === selectedPointId) || points[points.length - 1]
  }, [points, selectedPointId])

  const activeStatus = getHrvStatus(selectedPoint?.hrvMs, baselineMs)
  const peerHrv = useMemo(() => {
    if (!hasData) return null
    const ms = selectedPoint?.hrvMs ?? baselineMs
    return evaluateHrvRmssd(ms, { age: age || 30, sex })
  }, [hasData, selectedPoint, baselineMs, age, sex])
  const ageGroup = resolveAgeGroup(age || 30)
  const trendColor = '#8B5CF6'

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
    <section className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start">
      {/* 1. Standardized Card Header with Range Tabs */}
      <HeartCardHeader
        icon="heartRateVariability"
        tone="purple"
        title={t("Heart Rate Variability")}
        controls={
          <HeartCardTabs
            fullWidth
            tone="purple"
            ariaLabel={t("HRV chart period")}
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
              {!hasData ? '--' : toPersianDigits(selectedPoint?.hrvMs ?? 64)}
            </span>
            <span className="text-[11.5px] font-semibold text-slate-400 dark:text-slate-500 whitespace-nowrap">ms {method}</span>
            {peerHrv && (
              <span className="rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:text-purple-300">
                صدک {toPersianDigits(peerHrv.percentile)} هم‌سن · {ageGroup.labelFa}
              </span>
            )}

            {hasData && selectedPoint && selectedPoint.diff != null && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 ${
                  selectedPoint.diff > 0
                    ? 'bg-emerald-50 dark:bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : selectedPoint.diff < 0
                    ? 'bg-rose-50 dark:bg-rose-500/12 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                <span dir="ltr">{selectedPoint.diff > 0 ? '+' : ''}{toPersianDigits(selectedPoint.diff)}</span>
                <span className="opacity-80">{t("vs base")}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1">
            <Icon name="calendar" size={11} className="shrink-0" />
            <span className="truncate">
              {selectedPoint
                ? (isFa ? `ثبت روز: ${toPersianDigits(selectedPoint.label)}` : `Day: ${selectedPoint.label}`)
                : (t("Average HRV"))}
            </span>
          </div>
        </div>

        {/* Status pill */}
        <div className="shrink-0 text-end">
          <div
            className="px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            style={{
              color: hasData ? activeStatus.tone : '#94A3B8',
              backgroundColor: hasData ? `${activeStatus.tone}16` : 'rgba(148, 163, 184, 0.12)',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: hasData ? activeStatus.tone : '#94A3B8' }} />
            <span>{hasData ? (isFa ? activeStatus.labelFa : activeStatus.labelEn) : (t("No Data"))}</span>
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
          label: t("Base"),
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
        emptyText={t("No HRV data recorded")}
      />

    </section>
  )
}
