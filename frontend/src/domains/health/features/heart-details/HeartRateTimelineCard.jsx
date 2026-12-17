import { useState, useMemo, useEffect } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import HeartCardHeader, { HeartCardTabs } from './HeartCardHeader.jsx'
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
    <section className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start">
      {/* 1. Standardized Card Header with Accessible Range Tabs */}
      <HeartCardHeader
        icon="heartPulse"
        tone="rose"
        title={isFa ? 'دامنه و روند ضربان قلب' : 'Heart Rate Timeline'}
        controls={
          <HeartCardTabs
            fullWidth
            tone="rose"
            ariaLabel={isFa ? 'بازه نمودار ضربان قلب' : 'Heart rate chart period'}
            value={range}
            onChange={(nextRange) => {
              setRange(nextRange)
              setSelectedSample(null)
              setSelectedEventId(null)
            }}
            options={[
              { id: 'day', label: isFa ? 'روز' : 'Day' },
              { id: 'week', label: isFa ? 'هفته' : 'Week' },
              { id: 'month', label: isFa ? 'ماه' : 'Month' },
            ]}
          />
        }
      />

      {/* 2. Clean Biometric Metric Lockup (no nested gradient box or duplicate icon) */}
      <div className="mb-3.5 pb-3 border-b border-slate-100 dark:border-white/6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-[30px] sm:text-[32px] font-black text-[var(--label)] leading-none tracking-tight tabular-nums">
              {displayBpm != null ? toPersianDigits(displayBpm) : '--'}
            </span>
            <span className="text-[12px] font-semibold text-slate-400 dark:text-slate-500 uppercase">bpm</span>

            {displayBpm != null && restingBpm != null && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold inline-flex items-center gap-1 ${
                  displayBpm - restingBpm > 0
                    ? 'bg-rose-50 dark:bg-rose-500/12 text-rose-700 dark:text-rose-300'
                    : 'bg-emerald-50 dark:bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                <span dir="ltr">{displayBpm - restingBpm > 0 ? '+' : ''}{toPersianDigits(displayBpm - restingBpm)}</span>
                <span className="opacity-80">{isFa ? 'از استراحت' : 'vs resting'}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1">
            <Icon name="clock" size={11} className="shrink-0" />
            <span className="truncate">
              {selectedSample
                ? (isFa ? `ساعت ${displayTimeRange}` : `Time: ${displayTimeRange}`)
                : (activeEvent ? activeEvent.title : (range === 'day' ? (isFa ? 'آخرین سنجش ثبت‌شده' : 'Latest reading') : (isFa ? 'میانگین بازه انتخابی' : 'Period average')))}
            </span>
          </div>
        </div>

        {/* End side: Selected Range or Active Event */}
        <div className="flex flex-col items-end gap-0.5 shrink-0 text-end">
          {selectedSample && selectedSample.minBpm != null && selectedSample.maxBpm != null ? (
            <>
              <div className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[13px] font-extrabold text-[var(--label)] whitespace-nowrap">
                {isFa
                  ? `${toPersianDigits(selectedSample.minBpm)} تا ${toPersianDigits(selectedSample.maxBpm)}`
                  : `${selectedSample.minBpm} - ${selectedSample.maxBpm}`}
                <span className="text-[10px] text-slate-400 ms-1">bpm</span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                {isFa ? 'دامنه بازه' : 'Range'}
              </span>
            </>
          ) : activeEvent ? (
            <>
              <div
                className="px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap"
                style={{
                  backgroundColor: `${activeEvent.color}16`,
                  color: activeEvent.color,
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeEvent.color }} />
                <span>{activeEvent.title}</span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                {activeEvent.timeRangeLabel}
              </span>
            </>
          ) : null}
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

      {/* 5. Balanced 3-Column Event Chips */}
      {range === 'day' && (
        !hasData || events.length === 0 ? (
          <div className="mt-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-[11px] text-slate-400 dark:text-slate-500">
            {isFa ? 'رویدادی برای این روز شناسایی نشده است' : 'No heart rate events detected for this day'}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 mt-3.5">
            {/* Card 1: Sleep */}
            <button
              type="button"
              onClick={() => setSelectedEventId(selectedEventId === 'sleep' ? null : 'sleep')}
              data-tone="purple"
              className={`card-header-core mb-0! relative overflow-hidden p-3 rounded-2xl border text-start flex flex-col items-stretch gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
                selectedEventId === 'sleep'
                  ? 'border-purple-400/80 bg-gradient-to-br from-purple-500/12 via-purple-50/80 to-white dark:from-purple-500/20 dark:via-purple-950/30 dark:to-slate-900 shadow-sm'
                  : 'border-slate-200/75 dark:border-white/10 bg-gradient-to-br from-purple-500/[0.06] via-slate-50/70 to-white dark:from-purple-500/10 dark:via-slate-800/50 dark:to-slate-900 hover:border-purple-300/80'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="card-header-squircle card-header-squircle--sm" aria-hidden="true">
                  <IllustratedIcon name="moon" className="card-header-glyph" />
                </span>
                <span className="text-[12px] font-extrabold text-slate-800 dark:text-slate-100">
                  {isFa ? 'خواب' : 'Sleep'}
                </span>
              </div>
              <div className="text-[12px] font-bold text-purple-700 dark:text-purple-300">
                {isFa ? '۷.۲ ساعت' : '7.2 hours'}
              </div>
            </button>

            {/* Card 2: Exercise */}
            <button
              type="button"
              onClick={() => setSelectedEventId(selectedEventId === 'exercise' ? null : 'exercise')}
              data-tone="mint"
              className={`card-header-core mb-0! relative overflow-hidden p-3 rounded-2xl border text-start flex flex-col items-stretch gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
                selectedEventId === 'exercise'
                  ? 'border-emerald-400/80 bg-gradient-to-br from-emerald-500/12 via-emerald-50/80 to-white dark:from-emerald-500/20 dark:via-emerald-950/30 dark:to-slate-900 shadow-sm'
                  : 'border-slate-200/75 dark:border-white/10 bg-gradient-to-br from-emerald-500/[0.06] via-slate-50/70 to-white dark:from-emerald-500/10 dark:via-slate-800/50 dark:to-slate-900 hover:border-emerald-300/80'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="card-header-squircle card-header-squircle--sm" aria-hidden="true">
                  <IllustratedIcon name="dumbbell" className="card-header-glyph" />
                </span>
                <span className="text-[12px] font-extrabold text-slate-800 dark:text-slate-100">
                  {isFa ? 'ورزش' : 'Workout'}
                </span>
              </div>
              <div className="text-[12px] font-bold text-emerald-700 dark:text-emerald-300">
                {isFa ? '۳ ساعت فعال' : '3h active'}
              </div>
            </button>

            {/* Card 3: Stress */}
            <button
              type="button"
              onClick={() => setSelectedEventId(selectedEventId === 'stress' ? null : 'stress')}
              data-tone="blue"
              className={`card-header-core mb-0! relative overflow-hidden p-3 rounded-2xl border text-start flex flex-col items-stretch gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
                selectedEventId === 'stress'
                  ? 'border-sky-400/80 bg-gradient-to-br from-sky-500/12 via-sky-50/80 to-white dark:from-sky-500/20 dark:via-sky-950/30 dark:to-slate-900 shadow-sm'
                  : 'border-slate-200/75 dark:border-white/10 bg-gradient-to-br from-sky-500/[0.06] via-slate-50/70 to-white dark:from-sky-500/10 dark:via-slate-800/50 dark:to-slate-900 hover:border-sky-300/80'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="card-header-squircle card-header-squircle--sm" aria-hidden="true">
                  <IllustratedIcon name="bolt" className="card-header-glyph" />
                </span>
                <span className="text-[12px] font-extrabold text-slate-800 dark:text-slate-100">
                  {isFa ? 'استرس' : 'Stress'}
                </span>
              </div>
              <div className="text-[12px] font-bold text-sky-700 dark:text-sky-300">
                {isFa ? 'میانگین ۴۰' : 'Avg 40'}
              </div>
            </button>
          </div>
        )
      )}

    </section>
  )
}
