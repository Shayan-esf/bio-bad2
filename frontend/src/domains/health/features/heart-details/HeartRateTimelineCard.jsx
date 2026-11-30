import { useState, useMemo, useEffect } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import {
  DELBAND_TIMELINE_DEMO,
  getHeartZone,
} from '../../lib/heart/heart-helper.js'
import {
  buildWindowTicks,
  formatClockHour,
  rebaseWindowEvents,
  windowPct
} from '../../lib/sample-clock-window.js'

export default function HeartRateTimelineCard({
  currentBpm = 74,
  restingBpm = 58,
  telemetrySamples = null,
  clockWindow = null,
  sample = true,
  hasData = true,
  onInsightTap,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [range, setRange] = useState('day') // 'day' | 'week' | 'month' | 'sixMonths'
  const [selectedSample, setSelectedSample] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)

  // Demo samples matching Delband Figma exactly
  const demoData = DELBAND_TIMELINE_DEMO

  // Use telemetry samples if provided from backend, else fall back to Delband reference dataset
  const activeSamples = useMemo(() => {
    if (!hasData) return []
    if (!sample) return range === 'day' ? telemetrySamples ?? [] : []
    if (range === 'day') {
      if (Array.isArray(telemetrySamples) && telemetrySamples.length >= 4) {
        // Group telemetry samples into hour segments
        return telemetrySamples.map((s, idx) => ({
          hour: s.hour != null ? s.hour : (idx / (telemetrySamples.length - 1)) * 6,
          minBpm: s.minBpm || Math.max(45, s.bpm - 10),
          maxBpm: s.maxBpm || Math.min(180, s.bpm + 14),
          averageBpm: s.bpm || s.averageBpm || 72,
        }))
      }
      return demoData.samples
    }

    if (range === 'week') {
      const weekdays = ['شن', '۱ش', '۲ش', '۳ش', '۴ش', '۵ش', 'جم']
      const weeklyAverages = [72, 75, 71, 79, 74, 76, 73]
      return weekdays.map((label, idx) => ({
        hour: (idx / 6) * 24,
        minBpm: weeklyAverages[idx] - 14,
        maxBpm: weeklyAverages[idx] + 46,
        averageBpm: weeklyAverages[idx],
        label,
      }))
    }

    if (range === 'month') {
      return Array.from({ length: 15 }, (_, i) => {
        const val = 73 + Math.round(Math.sin(i * 0.7) * 8)
        return {
          hour: (i / 14) * 24,
          minBpm: val - 16,
          maxBpm: val + 42,
          averageBpm: val,
          label: toPersianDigits(i * 2 + 1),
        }
      })
    }

    // 6 Months (24 weeks)
    return Array.from({ length: 16 }, (_, i) => {
      const val = 72 + Math.round(Math.cos(i * 0.5) * 6)
      return {
        hour: (i / 15) * 24,
        minBpm: val - 18,
        maxBpm: val + 48,
        averageBpm: val,
        label: `هـ${toPersianDigits(i + 1)}`,
      }
    })
  }, [range, telemetrySamples, demoData.samples, hasData, sample])

  // Phone-clock sample windows squeeze the 6h sample clock into the 3h data span
  const chartSamples = useMemo(() => {
    if (!clockWindow || range !== 'day') return activeSamples
    const scale = clockWindow.dataHours / 6
    return activeSamples.map(s => ({ ...s, hour: s.hour * scale }))
  }, [activeSamples, clockWindow, range])

  const effectiveClockWindow = useMemo(() => {
    if (clockWindow && range === 'day') return clockWindow
    if (sample || range !== 'day' || chartSamples.length === 0) return null
    const latestHour = Math.max(...chartSamples.map(item => Number(item.lastHour ?? item.hour)))
    const endHour = Math.max(1 / 60, latestHour)
    const startHour = Math.max(0, Math.ceil(endHour) - 5)
    const spanHours = Math.max(1 / 60, endHour - startHour)
    return { startHour, endHour, spanHours, dataHours: spanHours }
  }, [clockWindow, range, sample, chartSamples])

  useEffect(() => {
    setSelectedSample(null)
    setSelectedEventId(null)
  }, [telemetrySamples, range])

  const events = useMemo(() => {
    const list = (sample && hasData && chartSamples.length > 0) ? demoData.events : []
    return rebaseWindowEvents(list, clockWindow)
  }, [hasData, chartSamples.length, demoData.events, clockWindow, sample])

  // Currently selected event
  const activeEvent = useMemo(() => {
    return events.find(e => e.kind === selectedEventId) || null
  }, [events, selectedEventId])

  const highlightBands = useMemo(() => {
    if (!hasData || !activeEvent || range !== 'day') return []
    return [{
      startPct: windowPct(activeEvent.startHour, clockWindow),
      endPct: windowPct(activeEvent.endHour, clockWindow),
      color: activeEvent.color ? `${activeEvent.color}25` : 'rgba(255, 54, 54, 0.15)'
    }]
  }, [hasData, activeEvent, range, clockWindow])

  // Display metrics
  const displayBpm = !hasData
    ? null
    : selectedSample
    ? Math.round(selectedSample.averageBpm)
    : (sample ? (range === 'day' ? currentBpm ?? demoData.currentBpm : demoData.currentBpm) : currentBpm)

  const displayTimeRange = !hasData
    ? (isFa ? 'داده‌ای ثبت نشده' : 'No recorded telemetry')
    : selectedSample
      ? (selectedSample.timeRange ?? (clockWindow
        ? formatClockHour(clockWindow.startHour + selectedSample.hour)
        : `${formatClockHour(selectedSample.hour)} – ${formatClockHour(selectedSample.hour + 1)}`))
      : (activeEvent?.timeRangeLabel ?? (sample ? demoData.timeRangeLabel : ''))

  const chartData = useMemo(() => {
    return chartSamples.map(sample => ({
      value: sample.averageBpm,
      minBpm: sample.minBpm,
      maxBpm: sample.maxBpm,
      hour: sample.hour,
      label: sample.label,
      ...(effectiveClockWindow
        ? {
            time: formatClockHour((sample.firstHour ?? sample.hour) + (sample.firstHour == null && sample.lastHour == null && clockWindow ? clockWindow.startHour : 0), { persian: false }),
            persianTime: formatClockHour((sample.firstHour ?? sample.hour) + (sample.firstHour == null && sample.lastHour == null && clockWindow ? clockWindow.startHour : 0))
          }
        : {})
    }))
  }, [chartSamples, clockWindow, effectiveClockWindow])

  const timeTicks = useMemo(() => {
    if (range !== 'day') return chartSamples.map(s => s.label).filter(Boolean)
    if (effectiveClockWindow) {
      if (sample) return buildWindowTicks(effectiveClockWindow)
      const start = effectiveClockWindow.startHour
      const end = start + effectiveClockWindow.spanHours
      const step = Math.max(1, Math.ceil((end - start) / 5))
      const hours = []
      for (let hour = start; hour < end; hour += step) hours.push(hour)
      if (!hours.length || hours.at(-1) !== end) hours.push(end)
      return hours.map(hour => ({ hour, label: formatClockHour(hour) }))
    }
    return []
  }, [range, chartSamples, effectiveClockWindow, sample])

  return (
    <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start">
      {/* 1. Header with Range Chips */}
      <div className="mb-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0 truncate">
            {isFa ? 'دامنه و روند ضربان قلب' : 'Heart Rate Timeline'}
          </h3>

          {/* Range Selector Chips - exactly 3 tabs: روز, هفته, ماه */}
          <div className="flex items-center gap-0.5 p-0.5 sm:p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
            {[
              { id: 'day', labelFa: 'روز', labelEn: 'Day' },
              { id: 'week', labelFa: 'هفته', labelEn: 'Week' },
              { id: 'month', labelFa: 'ماه', labelEn: 'Month' },
            ].map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setRange(opt.id)
                  setSelectedSample(null)
                  setSelectedEventId(null)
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
      </div>

      {/* 2. Biometric Reading Hero Banner (Clean, no collision on mobile) */}
      <div className="relative mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-rose-500/10 via-[var(--surface-2)]/70 to-purple-500/5 border border-rose-500/20 dark:border-rose-500/30 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {/* Start side (RTL: right) - Metric & Time context */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25 flex items-center justify-center shrink-0 shadow-xs">
              <Icon name="heart" size={18} className="animate-pulse" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[10.5px] sm:text-[11px] font-semibold text-[var(--label-2)]">
                <Icon name="clock" size={11} className="text-rose-500 shrink-0" />
                <span className="truncate">
                  {selectedSample
                    ? (isFa ? `ساعت ${displayTimeRange}` : `Time: ${displayTimeRange}`)
                    : (activeEvent ? activeEvent.title : (range === 'day' ? (isFa ? 'آخرین سنجش تله‌متری' : 'Latest Telemetry') : (isFa ? 'میانگین بازه' : 'Period Average')))}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                <span className="text-2xl sm:text-3xl font-black text-[var(--label)] font-mono leading-none tracking-tight">
                  {displayBpm != null ? toPersianDigits(displayBpm) : '--'}
                </span>
                <span className="text-[10.5px] sm:text-[11.5px] font-bold text-[var(--label-2)] uppercase">bpm</span>

                {/* Delta from resting baseline */}
                {displayBpm != null && restingBpm != null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-bold inline-flex items-center gap-0.5 font-mono ${
                      displayBpm - restingBpm > 0
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    }`}
                  >
                    <span>{displayBpm - restingBpm > 0 ? '+' : ''}{toPersianDigits(displayBpm - restingBpm)}</span>
                    <span className="font-sans text-[8.5px] opacity-80">{isFa ? 'استراحت' : 'vs resting'}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* End side (RTL: left) - Range & Event State */}
          <div className="flex flex-col items-end gap-0.5 sm:gap-1 shrink-0 text-end">
            {selectedSample && selectedSample.minBpm != null && selectedSample.maxBpm != null ? (
              <>
                <div className="px-2.5 py-1 rounded-lg sm:rounded-xl bg-[var(--surface-1)] dark:bg-slate-800/80 border border-[var(--border)] text-sm sm:text-base font-extrabold text-[var(--label)] shadow-xs whitespace-nowrap">
                  {isFa
                    ? `${toPersianDigits(selectedSample.minBpm)} تا ${toPersianDigits(selectedSample.maxBpm)}`
                    : `${selectedSample.minBpm} - ${selectedSample.maxBpm}`}
                  <span className="text-[9px] text-[var(--label-2)] ms-1">bpm</span>
                </div>
                <span className="text-[9px] sm:text-[10px] text-[var(--label-2)] font-medium whitespace-nowrap">
                  {isFa ? 'دامنه بازه' : 'Range'}
                </span>
              </>
            ) : activeEvent ? (
              <>
                <div
                  className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl text-[10px] sm:text-[11px] font-bold flex items-center gap-1 shadow-xs border whitespace-nowrap"
                  style={{
                    backgroundColor: `${activeEvent.color}15`,
                    borderColor: `${activeEvent.color}30`,
                    color: activeEvent.color,
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeEvent.color }} />
                  <span>{activeEvent.title}</span>
                </div>
                <span className="text-[9px] sm:text-[10px] text-[var(--label-2)] font-medium whitespace-nowrap">
                  {activeEvent.timeRangeLabel}
                </span>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* 3. Unified Biometric Timeline Chart */}
      <BiometricTimelineChart
        data={chartData}
        minVal={40}
        maxVal={180}
        guidelines={[
          { value: 160, label: '۱۶۰' },
          { value: 140, label: '۱۴۰' },
          { value: 100, label: '۱۰۰' },
          { value: 60, label: '۶۰' }
        ]}
        baseline={restingBpm != null || sample ? {
          value: restingBpm ?? demoData.baselineBpm,
          label: isFa ? 'استراحت' : 'Resting',
          color: '#9E9E9E',
          dashed: true
        } : undefined}
        lineColor="#FF3636"
        gradientId="hrTimelineGradient"
        highlightBands={highlightBands}
        xTicks={timeTicks}
        reverseXAxis={isFa && (range === 'week' || range === 'month')}
        xTickFontSize={10}
        tooltipFontSize={12}
        height={160}
        unit=" bpm"
        scrollable={range === 'day'}
        minWidth={580}
        gapThresholdHours={range === 'day' ? 0.5 : null}
        xDomain={effectiveClockWindow && range === 'day'
          ? (sample
            ? { start: 0, end: effectiveClockWindow.spanHours }
            : { start: effectiveClockWindow.startHour, end: effectiveClockWindow.endHour })
          : null}
        focusRange={highlightBands[0] ?? null}
        onPointSelect={(data, idx) => setSelectedSample(chartSamples[idx])}
        selectedPoint={selectedSample ? { value: selectedSample.averageBpm } : null}
        emptyText={isFa ? 'داده‌ای برای این روز ثبت نشده است' : 'No biometric samples recorded'}
      >
        {({ coords, valToY, valToX, plotTop, plotBottom, plotWidth, plotLeft, plotRight }) => (
          <>
            {/* Event guides & top event badge icons */}
            {range === 'day' &&
              events.map(ev => {
                const startPct = windowPct(ev.startHour, clockWindow)
                const endPct = windowPct(ev.endHour, clockWindow)
                const startX = valToX(startPct)
                const endX = valToX(endPct)
                const isSelected = selectedEventId === ev.kind

                return (
                  <g key={`ev-guide-${ev.kind}`}>
                    {/* Vertical Guide Line */}
                    <line
                      x1={endX}
                      y1={plotTop + 14}
                      x2={endX}
                      y2={plotBottom}
                      stroke={ev.color}
                      strokeWidth={isSelected ? 1.5 : 1}
                      opacity={isSelected ? 0.72 : 0.18}
                    />

                    {/* Top Event Badge Icon */}
                    <g
                      transform={`translate(${endX}, 13)`}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedEventId(isSelected ? null : ev.kind)
                      }}
                      className="cursor-pointer group"
                    >
                      {/* Outer Selection Ring */}
                      {isSelected && (
                        <circle
                          r="15"
                          fill="none"
                          stroke={ev.color}
                          strokeWidth="1.5"
                          opacity="0.35"
                          strokeDasharray="2 2"
                        />
                      )}

                      {/* Main Badge Circle */}
                      <circle
                        r={isSelected ? 12 : 10.5}
                        fill={isSelected ? ev.color : '#FFFFFF'}
                        stroke={ev.color}
                        strokeWidth={isSelected ? 1.5 : 1.8}
                        className="transition-all duration-150 drop-shadow-xs"
                      />

                      {/* Centered Vector Icon */}
                      {ev.kind === 'sleep' && (
                        <g transform="translate(-6, -6) scale(0.5)">
                          <path
                            d="M19.4 14.2A7.8 7.8 0 0 1 9.8 4.6a8.2 8.2 0 1 0 9.6 9.6Z"
                            fill={isSelected ? '#FFFFFF' : ev.color}
                          />
                        </g>
                      )}
                      {ev.kind === 'exercise' && (
                        <g transform="translate(-6, -6) scale(0.5)">
                          <rect x="5.9" y="7.9" width="3.2" height="8.2" rx="1.3" fill={isSelected ? '#FFFFFF' : ev.color} stroke="none" />
                          <rect x="14.9" y="7.9" width="3.2" height="8.2" rx="1.3" fill={isSelected ? '#FFFFFF' : ev.color} stroke="none" />
                          <path d="M9.1 12h5.8M3.6 9.9v4.2M20.4 9.9v4.2" stroke={isSelected ? '#FFFFFF' : ev.color} strokeWidth="2" />
                        </g>
                      )}
                      {ev.kind === 'stress' && (
                        <path
                          d="M1 -4.5 L-3 0.2 L-0.5 0.2 L-1.5 4.5 L3.2 -0.8 L0.8 -0.8 Z"
                          fill={isSelected ? '#FFFFFF' : ev.color}
                          stroke={isSelected ? '#FFFFFF' : ev.color}
                          strokeWidth="0.4"
                          strokeLinejoin="round"
                        />
                      )}

                      {/* Event Title Label underneath */}
                      <text
                        y="22"
                        textAnchor="middle"
                        fontSize="8"
                        fontWeight="bold"
                        fill={ev.color}
                        fontFamily="IRANYekanXFaNum, system-ui, sans-serif"
                        className="select-none pointer-events-none"
                      >
                        {ev.title}
                      </text>
                    </g>

                    {/* Bottom Interval Bar at plotBottom */}
                    <line
                      x1={startX}
                      y1={plotBottom}
                      x2={endX}
                      y2={plotBottom}
                      stroke={ev.color}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      opacity={selectedEventId == null || isSelected ? 1 : 0.2}
                    />
                    <circle cx={endX} cy={plotBottom} r="2.4" fill="#FFFFFF" />
                    <circle
                      cx={endX}
                      cy={plotBottom}
                      r="2.4"
                      fill="none"
                      stroke={ev.color}
                      strokeWidth="1.25"
                    />
                  </g>
                )
              })}

            {/* Range Pillars for min/max BPM per sample */}
            {coords.map((c, idx) => {
              const sample = chartSamples[idx]
              if (!sample) return null
              const topY = valToY(sample.maxBpm)
              const bottomY = valToY(sample.minBpm)
              const height = Math.max(6, bottomY - topY)
              const width = 10
              const x = Math.max(plotLeft, Math.min(plotRight - 1, c.x - width / 2))
              const visibleWidth = Math.min(width, plotRight - x)
              const isSelected = selectedSample === sample
              const isInActiveEvent =
                activeEvent && sample.hour >= activeEvent.startHour && sample.hour <= activeEvent.endHour

              const fillColor = isSelected
                ? '#FF3636'
                : isInActiveEvent
                ? 'rgba(255, 54, 54, 0.58)'
                : selectedSample != null
                ? 'rgba(255, 205, 205, 0.35)'
                : '#FFCDCD'

              return (
                <rect
                  key={`pillar-${idx}`}
                  x={x}
                  y={topY}
                  width={visibleWidth}
                  height={height}
                  rx="5"
                  fill={fillColor}
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedSample(isSelected ? null : sample)
                  }}
                  className="cursor-pointer hover:opacity-90 transition-all"
                />
              )
            })}
          </>
        )}
      </BiometricTimelineChart>

      {/* 4. Legend Matching Skin Temperature Card (Right Aligned) */}
      <div className="flex items-center justify-end gap-5 text-[11px] text-slate-500 dark:text-slate-400 mt-3">
        <div className="flex items-center gap-1.5">
          <span>{isFa ? 'خط استراحت' : 'Resting Baseline'}</span>
          <span className="w-4 h-0 border-b border-dashed border-slate-400 inline-block" />
        </div>
        <div className="flex items-center gap-1.5">
          <span>{isFa ? 'دامنه ضربان' : 'Heart Rate Range'}</span>
          <span className="w-3.5 h-0.5 rounded-full bg-rose-500 inline-block" />
        </div>
      </div>

      {/* 5. Event Cards Matching Skin Temperature Card (2+1 Layout) */}
      {range === 'day' && (
        !hasData || events.length === 0 ? (
          <div className="mt-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-[11px] text-slate-400 dark:text-slate-500">
            {isFa ? 'رویدادی برای این روز شناسایی نشده است' : 'No heart rate events detected for this day'}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 mt-3.5">
            {/* Card 1: Sleep */}
            <button
              type="button"
              onClick={() => setSelectedEventId(selectedEventId === 'sleep' ? null : 'sleep')}
              className={`p-3 rounded-2xl border text-start flex items-center gap-3 transition-all cursor-pointer ${
                selectedEventId === 'sleep'
                  ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 shadow-xs'
                  : 'border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-800/60 hover:border-purple-300'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Icon name="moon" size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {isFa ? 'خواب' : 'Sleep'}
                </div>
                <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">
                  {isFa ? '۷.۲ ساعت' : '7.2 hours'}
                </div>
              </div>
            </button>

            {/* Card 2: Exercise */}
            <button
              type="button"
              onClick={() => setSelectedEventId(selectedEventId === 'exercise' ? null : 'exercise')}
              className={`p-3 rounded-2xl border text-start flex items-center gap-3 transition-all cursor-pointer ${
                selectedEventId === 'exercise'
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-xs'
                  : 'border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-800/60 hover:border-emerald-300'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Icon name="dumbbell" size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {isFa ? 'ورزش' : 'Workout'}
                </div>
                <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">
                  {isFa ? '۳ ساعت فعال' : '3h active'}
                </div>
              </div>
            </button>

            {/* Card 3: Stress */}
            <button
              type="button"
              onClick={() => setSelectedEventId(selectedEventId === 'stress' ? null : 'stress')}
              className={`p-3 rounded-2xl border text-start flex items-center gap-3 transition-all cursor-pointer ${
                selectedEventId === 'stress'
                  ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 shadow-xs'
                  : 'border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-800/60 hover:border-blue-300'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                <Icon name="bolt" size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {isFa ? 'استرس' : 'Stress'}
                </div>
                <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">
                  {isFa ? 'میانگین ۴۰' : 'Avg 40'}
                </div>
              </div>
            </button>
          </div>
        )
      )}

      {/* 6. AI Context Insight Matching Skin Temperature Card */}
      <div
        onClick={onInsightTap}
        className="mt-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 flex items-start gap-2.5 text-start cursor-pointer hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition-all active:scale-[0.99]"
      >
        <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-700 shadow-2xs flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0">
          <Icon name="chat" size={14} />
        </div>
        <p className="flex-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed m-0">
          {!hasData || activeSamples.length === 0
            ? (isFa
                ? 'برای تحلیل هوشمند و بررسی همبستگی ضربان با خواب و استرس، نیاز به ثبت داده‌های تله‌متری است.'
                : 'Record telemetry to generate AI insights on heart rate, sleep and stress correlations.')
            : demoData.insightText || (isFa
                ? 'تغییرات ضربان در ۲۴ ساعت گذشته با الگوی خواب و تمرین انطباق کامل داشته و هیچ نشانه غیرطبیعی از شوک یا آریتمی مشاهده نشد.'
                : 'Heart rate trends align with circadian rhythm, displaying healthy nocturnal drop and adaptive exercise peaks.')}
        </p>
        <div className="text-rose-500 shrink-0 mt-0.5">
          <Icon name="sparkles" size={15} />
        </div>
      </div>
    </div>
  )
}
