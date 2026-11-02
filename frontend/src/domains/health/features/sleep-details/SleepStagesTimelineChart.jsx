import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  generateHypnogramStages,
  SLEEP_STAGES_CONFIG,
} from '../../lib/sleep/sleep-stages-helper.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * Formats duration into Persian Figma notation:
 * e.g. 85 mins -> "۱:۲۵’", 37 mins -> "۳۷’"
 */
function formatStageDuration(minutes, isFa = true) {
  if (minutes == null || isNaN(minutes) || minutes <= 0) {
    return isFa ? `${toPersianDigits(0)}’` : "0'"
  }
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h > 0) {
    const formatted = `${h}:${String(m).padStart(2, '0')}’`
    return isFa ? toPersianDigits(formatted) : `${h}:${String(m).padStart(2, '0')}'`
  }
  return isFa ? `${toPersianDigits(m)}’` : `${m}'`
}

/**
 * 4-Stage Polysomnography Hypnogram Timeline Chart.
 * Matches Figma nodes 136:5322, 136:5395, 136:5467, 136:5539, 136:5611, 136:5683:
 * - 4 vertical stage levels (Awake, REM, Light, Deep)
 * - 160px canvas with horizontal guide lines & stepped connectors
 * - 2x2 stage duration chips with interactive stage-focus filter
 * - Segment click drill-down with vertical highlight band & detailed interval chip
 */
export default function SleepStagesTimelineChart({
  bedTime = '23:30',
  wakeTime = '07:15',
  rawStages = null,
  totalDurationMinutes = null,
  deepMinutes = null,
  remMinutes = null,
  lightMinutes = null,
  awakeMinutes = null,
  hasData = true,
  onSegmentClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [focusedStage, setFocusedStage] = useState(null)
  const [selectedSegmentId, setSelectedSegmentId] = useState(null)

  const hypno = useMemo(() => {
    return generateHypnogramStages({
      bedTime,
      wakeTime,
      rawStages,
      totalDurationMinutes,
    })
  }, [bedTime, wakeTime, rawStages, totalDurationMinutes])

  const { segments, timelineMinutes, totals } = hypno

  // Resolve stage durations from props (backend data) or fallback to hypnogram totals
  const stageDurations = useMemo(() => ({
    deep: deepMinutes != null && deepMinutes > 0 ? deepMinutes : totals.deep,
    light: lightMinutes != null && lightMinutes > 0 ? lightMinutes : totals.light,
    rem: remMinutes != null && remMinutes > 0 ? remMinutes : totals.rem,
    awake: awakeMinutes != null && awakeMinutes > 0 ? awakeMinutes : totals.awake,
  }), [deepMinutes, remMinutes, lightMinutes, awakeMinutes, totals])

  const selectedSegment = useMemo(() => {
    return segments.find(s => s.id === selectedSegmentId) || null
  }, [segments, selectedSegmentId])

  // Y coordinate helpers for 160px canvas (4 rows of 40px each)
  const getStageRowY = stageKey => {
    switch (stageKey) {
      case 'awake': return 10
      case 'rem':   return 50
      case 'light': return 90
      case 'deep':  return 130
      default:      return 90
    }
  }

  const getStageCenterY = stageKey => {
    switch (stageKey) {
      case 'awake': return 20
      case 'rem':   return 60
      case 'light': return 100
      case 'deep':  return 140
      default:      return 100
    }
  }

  // Toggle stage focus (dim others to 15%)
  const handleToggleStageFocus = stageKey => {
    setSelectedSegmentId(null)
    setFocusedStage(prev => (prev === stageKey ? null : stageKey))
  }

  // Select individual segment
  const handleSelectSegment = seg => {
    setFocusedStage(null)
    const nextId = selectedSegmentId === seg.id ? null : seg.id
    setSelectedSegmentId(nextId)
    if (onSegmentClick) onSegmentClick(seg)
  }

  // Clear segment drill-down
  const handleClearSegment = () => {
    setSelectedSegmentId(null)
  }

  return (
    <div
      className="relative overflow-hidden mb-3 rounded-2xl bg-white dark:bg-[#151221] border border-slate-200/60 dark:border-white/5 shadow-xs transition-all duration-200"
      style={{ padding: '12px 14px' }}
    >
      {/* Signature Atmospheric Corner Glow (Ever Health Design System) */}
      <div
        className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-purple-500/5 dark:bg-purple-500/10 blur-3xl select-none"
        aria-hidden="true"
      />

      {/* 1. Header */}
      <div className="relative flex items-center justify-between gap-3 mb-2">
        <h3 className="m-0 text-[14px] sm:text-[15px] font-bold text-slate-900 dark:text-white">
          {isFa ? 'مراحل خواب' : 'Sleep Stages'}
        </h3>
      </div>

      {!hasData ? (
        <div className="h-44 w-full rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <Icon name="moon" style={{ fontSize: 24 }} className="text-purple-500 opacity-40 mb-1.5" />
          <span className="text-[12px] font-bold text-slate-800 dark:text-slate-200">
            {isFa ? 'داده‌ای برای مراحل خواب این روز ثبت نشده است' : 'No hypnogram data recorded for this day'}
          </span>
          <span className="text-[10.5px] text-[var(--label-2)] mt-0.5">
            {isFa ? 'برای ثبت فازهای چهارگانه خواب، ساعت هوشمند را متصل کنید' : 'Wear your tracker during sleep to record sleep stages'}
          </span>
        </div>
      ) : (
        <>
          {/* 2. Hypnogram Chart Canvas */}
          <div className="relative select-none" dir="ltr">
            <div className="flex gap-2 items-stretch h-[145px]">
              {/* Y-axis Labels */}
              <div className="w-11 shrink-0 flex flex-col justify-between py-1 text-[10.5px] font-medium text-slate-400 dark:text-slate-500 text-right select-none pointer-events-none">
                <span className="h-5 flex items-center justify-end leading-none">{isFa ? 'بیداری' : 'Awake'}</span>
                <span className="h-5 flex items-center justify-end leading-none">REM</span>
                <span className="h-5 flex items-center justify-end leading-none">{isFa ? 'سبک' : 'Light'}</span>
                <span className="h-5 flex items-center justify-end leading-none">{isFa ? 'عمیق' : 'Deep'}</span>
              </div>

              {/* Chart Plot Area */}
              <div className="relative flex-1 h-[145px] overflow-hidden">
                {/* 5 Horizontal Guide Lines (at y = 0, 40, 80, 120, 160) */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  <div className="w-full border-b border-dashed border-slate-200 dark:border-white/[0.07]" />
                  <div className="w-full border-b border-dashed border-slate-200 dark:border-white/[0.07]" />
                  <div className="w-full border-b border-dashed border-slate-200 dark:border-white/[0.07]" />
                  <div className="w-full border-b border-dashed border-slate-200 dark:border-white/[0.07]" />
                  <div className="w-full border-b border-dashed border-slate-200 dark:border-white/[0.07]" />
                </div>

                {/* SVG Bars, Connectors & Highlights */}
                <svg
                  className="absolute inset-0 w-full h-full"
                  viewBox="0 0 1000 160"
                  preserveAspectRatio="none"
                >
                  {/* Vertical Highlight Column for Selected Segment */}
                  {selectedSegment && (() => {
                    const hlX = (selectedSegment.startMinute / timelineMinutes) * 1000
                    const hlW = Math.max(10, ((selectedSegment.endMinute - selectedSegment.startMinute) / timelineMinutes) * 1000)
                    return (
                      <rect
                        x={hlX}
                        y={0}
                        width={hlW}
                        height={160}
                        rx={6}
                        fill="rgba(144, 96, 245, 0.12)"
                        stroke="rgba(144, 96, 245, 0.28)"
                        strokeWidth="1"
                        className="animate-in fade-in duration-150"
                      />
                    )
                  })()}

                  {/* Step Connector Lines between Adjacent Segments */}
                  {segments.map((seg, idx) => {
                    if (idx === 0) return null
                    const prev = segments[idx - 1]
                    const x = (seg.startMinute / timelineMinutes) * 1000
                    const y1 = getStageCenterY(prev.stage)
                    const y2 = getStageCenterY(seg.stage)
                    const isDimmed = focusedStage && focusedStage !== seg.stage && focusedStage !== prev.stage

                    return (
                      <line
                        key={`conn-${seg.id}`}
                        x1={x}
                        y1={y1}
                        x2={x}
                        y2={y2}
                        stroke="currentColor"
                        className={`text-slate-300 dark:text-white/20 transition-opacity duration-150 ${isDimmed ? 'opacity-15' : 'opacity-60'}`}
                        strokeWidth="1.5"
                      />
                    )
                  })}

                  {/* Stage Interval Rectangles */}
                  {segments.map(seg => {
                    const x1 = (seg.startMinute / timelineMinutes) * 1000
                    const x2 = (seg.endMinute / timelineMinutes) * 1000
                    const width = Math.max(6, x2 - x1)
                    const y = getStageRowY(seg.stage)
                    const color = SLEEP_STAGES_CONFIG[seg.stage]?.color || '#9060F5'

                    const isFocused = !focusedStage || focusedStage === seg.stage
                    const isSelected = selectedSegmentId === seg.id

                    return (
                      <rect
                        key={`bar-${seg.id}`}
                        x={x1}
                        y={y}
                        width={width}
                        height={20}
                        rx={10}
                        fill={color}
                        className={`cursor-pointer transition-opacity duration-150 ${
                          isSelected
                            ? 'opacity-100'
                            : isFocused
                              ? 'opacity-100 hover:opacity-90'
                              : 'opacity-15'
                        }`}
                        onClick={() => handleSelectSegment(seg)}
                      />
                    )
                  })}
                </svg>

                {/* Invisible Click Targets for Touch Accessibility */}
                {segments.map(seg => {
                  const left = (seg.startMinute / timelineMinutes) * 100
                  const width = Math.max(2, ((seg.endMinute - seg.startMinute) / timelineMinutes) * 100)
                  const top = (getStageRowY(seg.stage) / 160) * 100
                  const height = (24 / 160) * 100

                  return (
                    <button
                      key={`touch-${seg.id}`}
                      type="button"
                      onClick={() => handleSelectSegment(seg)}
                      className="absolute rounded-lg cursor-pointer focus:outline-hidden"
                      style={{
                        left: `${left}%`,
                        width: `${width}%`,
                        top: `${Math.max(0, top - 1)}%`,
                        height: `${height}%`,
                      }}
                      aria-label={`${seg.stage} (${seg.startTimeStr} - ${seg.endTimeStr})`}
                    />
                  )
                })}
              </div>
            </div>

            {/* Time X-Axis */}
            <div className="ms-13 flex items-center justify-between mt-1 text-[11px] font-bold text-slate-400 dark:text-slate-500 select-none">
              <span>{isFa ? toPersianDigits(bedTime) : bedTime}</span>
              <span>{isFa ? toPersianDigits(wakeTime) : wakeTime}</span>
            </div>
          </div>

          {/* 3. Bottom Chips: Either 2x2 Grid OR Single Drill-Down Chip */}
          <div className="mt-2">
            {selectedSegment ? (
              /* Segment Drill-down State (Figma node 136:5683) */
              <div
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/60 dark:border-white/5 flex items-center justify-between gap-2.5 animate-in fade-in duration-150"
                dir="rtl"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: SLEEP_STAGES_CONFIG[selectedSegment.stage]?.color }}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                    <span className="text-[13px] font-bold text-slate-800 dark:text-slate-200">
                      {isFa ? SLEEP_STAGES_CONFIG[selectedSegment.stage]?.labelFa : selectedSegment.stage}
                    </span>
                    <span className="text-[11.5px] font-medium text-slate-400 dark:text-slate-500">
                      {isFa
                        ? `${toPersianDigits(selectedSegment.startTimeStr)} - ${toPersianDigits(selectedSegment.endTimeStr)}`
                        : `${selectedSegment.startTimeStr} - ${selectedSegment.endTimeStr}`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[14px] font-black text-slate-900 dark:text-white">
                    {formatStageDuration(selectedSegment.durationMinutes, isFa)}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearSegment}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                    aria-label={isFa ? 'بستن' : 'Close'}
                  >
                    <Icon name="x" style={{ fontSize: 14 }} />
                  </button>
                </div>
              </div>
            ) : (
              /* 2x2 Grid of Stage Chips (Figma nodes 136:5322, 136:5395, 136:5467, 136:5539, 136:5611) */
              <div className="grid grid-cols-2 gap-2" dir="rtl">
                {/* 1. Deep Sleep (عمیق) */}
                <button
                  type="button"
                  onClick={() => handleToggleStageFocus('deep')}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/5 cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                    focusedStage === 'deep'
                      ? 'ring-1.5 ring-purple-500/50 bg-purple-50/50 dark:bg-purple-950/20 opacity-100'
                      : focusedStage
                        ? 'opacity-30'
                        : 'opacity-100 hover:bg-slate-100/70 dark:hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: SLEEP_STAGES_CONFIG.deep.color }}
                    />
                    <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200">
                      {isFa ? 'عمیق' : 'Deep'}
                    </span>
                  </div>
                  <span className="text-[12px] font-black text-slate-900 dark:text-white">
                    {formatStageDuration(stageDurations.deep, isFa)}
                  </span>
                </button>

                {/* 2. Light Sleep (سبک) */}
                <button
                  type="button"
                  onClick={() => handleToggleStageFocus('light')}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/5 cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                    focusedStage === 'light'
                      ? 'ring-1.5 ring-purple-500/50 bg-purple-50/50 dark:bg-purple-950/20 opacity-100'
                      : focusedStage
                        ? 'opacity-30'
                        : 'opacity-100 hover:bg-slate-100/70 dark:hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: SLEEP_STAGES_CONFIG.light.color }}
                    />
                    <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200">
                      {isFa ? 'سبک' : 'Light'}
                    </span>
                  </div>
                  <span className="text-[12px] font-black text-slate-900 dark:text-white">
                    {formatStageDuration(stageDurations.light, isFa)}
                  </span>
                </button>

                {/* 3. REM Sleep (REM) */}
                <button
                  type="button"
                  onClick={() => handleToggleStageFocus('rem')}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/5 cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                    focusedStage === 'rem'
                      ? 'ring-1.5 ring-purple-500/50 bg-purple-50/50 dark:bg-purple-950/20 opacity-100'
                      : focusedStage
                        ? 'opacity-30'
                        : 'opacity-100 hover:bg-slate-100/70 dark:hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: SLEEP_STAGES_CONFIG.rem.color }}
                    />
                    <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200">
                      REM
                    </span>
                  </div>
                  <span className="text-[12px] font-black text-slate-900 dark:text-white">
                    {formatStageDuration(stageDurations.rem, isFa)}
                  </span>
                </button>

                {/* 4. Awake (بیداری) */}
                <button
                  type="button"
                  onClick={() => handleToggleStageFocus('awake')}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/5 cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                    focusedStage === 'awake'
                      ? 'ring-1.5 ring-purple-500/50 bg-purple-50/50 dark:bg-purple-950/20 opacity-100'
                      : focusedStage
                        ? 'opacity-30'
                        : 'opacity-100 hover:bg-slate-100/70 dark:hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: SLEEP_STAGES_CONFIG.awake.color }}
                    />
                    <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200">
                      {isFa ? 'بیداری' : 'Awake'}
                    </span>
                  </div>
                  <span className="text-[12px] font-black text-slate-900 dark:text-white">
                    {formatStageDuration(stageDurations.awake, isFa)}
                  </span>
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
