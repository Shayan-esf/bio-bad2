import { useState, useMemo, useRef, useCallback } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { generateNocturnalSignals } from '../../lib/sleep/sleep-stages-helper.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * Generates smooth SVG cubic Bezier path from a list of { x, y } points.
 */
function getSmoothPath(pts) {
  if (!pts || pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? 0 : i - 1]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

/**
 * NightBodySignalsCard - Ever Health Design System
 * Matches Figma nodes 141:6018 (HRV), 141:6088 (SpO2), 141:6148 (Heart Rate):
 * - Atmospheric sleep corner glow
 * - 3-tab segmented control (HRV, Heart Rate, SpO2)
 * - High-contrast Hero value + Denominator unit anchor
 * - Interactive chart scrubber with pointer capture & keyboard navigation
 * - Vertical scrubber guideline, active target ring & floating tooltip with caret
 * - Segmented status pill badge and AI coach insight subcard
 */
export default function NightBodySignalsCard({
  bedTime = '23:30',
  wakeTime = '07:15',
  restingBpm = 56,
  hrvMs = 43,
  spo2 = 98,
  hasData = true,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeTab, setActiveTab] = useState('hrv') // 'hrv' | 'heartRate' | 'spo2'
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [isInteracting, setIsInteracting] = useState(false)
  const plotRef = useRef(null)

  // Generate continuous telemetry data across sleep window
  const rawSignals = useMemo(() => {
    return generateNocturnalSignals({
      bedTime,
      wakeTime,
      restingBpm,
      hrvMs,
      spo2,
    })
  }, [bedTime, wakeTime, restingBpm, hrvMs, spo2])

  // SVG coordinate mapped points (viewBox: 260 x 145)
  const chartData = useMemo(() => {
    const rawList = rawSignals[activeTab]?.points || []
    const count = rawList.length

    if (activeTab === 'hrv') {
      // Y range: 30 to 70 (height 128 between y=17 and y=145)
      const mapped = rawList.map((pt, i) => {
        const x = 12 + (i / Math.max(1, count - 1)) * 236
        const y = Math.max(17, Math.min(145, 17 + ((70 - pt.value) / 40) * 128))
        return { ...pt, x, y }
      })
      return {
        points: mapped,
        path: getSmoothPath(mapped),
        avg: rawSignals.hrv.avg,
        unit: 'ms',
      }
    }

    if (activeTab === 'heartRate') {
      // Y range: 60 to 160 (height 128 between y=17 and y=145)
      const mapped = rawList.map((pt, i) => {
        const x = 12 + (i / Math.max(1, count - 1)) * 236
        const y = Math.max(25, Math.min(138, 17 + ((160 - pt.value) / 100) * 128))
        const barMinVal = Math.max(48, pt.value - 8 - (i % 2 === 0 ? 4 : 2))
        const barMaxVal = Math.min(148, pt.value + 16 + (i % 3 === 0 ? 10 : 4))
        const barMinY = Math.max(17, Math.min(145, 17 + ((160 - barMinVal) / 100) * 128))
        const barMaxY = Math.max(17, Math.min(145, 17 + ((160 - barMaxVal) / 100) * 128))
        return {
          ...pt,
          x,
          y,
          barMinVal,
          barMaxVal,
          barMinY,
          barMaxY,
        }
      })
      return {
        points: mapped,
        path: getSmoothPath(mapped),
        avg: rawSignals.heartRate.avg,
        unit: 'bpm',
      }
    }

    // SpO2: Y range: 90 to 100 (height 128 between y=17 and y=145)
    const mapped = rawList.map((pt, i) => {
      const x = 12 + (i / Math.max(1, count - 1)) * 236
      const y = Math.max(17, Math.min(145, 17 + ((100 - pt.value) / 10) * 128))
      return { ...pt, x, y }
    })
    const strokePath = getSmoothPath(mapped)
    const areaPath = mapped.length > 0
      ? `${strokePath} L ${mapped[mapped.length - 1].x} 145 L ${mapped[0].x} 145 Z`
      : ''

    return {
      points: mapped,
      path: strokePath,
      areaPath,
      avg: rawSignals.spo2.avg,
      unit: '٪',
    }
  }, [activeTab, rawSignals])

  const selectedPoint = selectedIndex != null && chartData.points[selectedIndex]
    ? chartData.points[selectedIndex]
    : null

  // Pointer interaction: snap to nearest point with pointer capture
  const handlePointerInteract = useCallback((clientX) => {
    if (!plotRef.current || chartData.points.length === 0) return
    const rect = plotRef.current.getBoundingClientRect()
    if (rect.width <= 0) return

    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const svgX = relX * 260

    let closestIdx = 0
    let minDist = Infinity
    for (let i = 0; i < chartData.points.length; i++) {
      const dist = Math.abs(chartData.points[i].x - svgX)
      if (dist < minDist) {
        minDist = dist
        closestIdx = i
      }
    }
    setSelectedIndex(closestIdx)
  }, [chartData.points])

  const handlePointerDown = (e) => {
    setIsInteracting(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    handlePointerInteract(e.clientX)
  }

  const handlePointerMove = (e) => {
    if (!isInteracting && e.buttons !== 1) return
    handlePointerInteract(e.clientX)
  }

  const handlePointerUp = (e) => {
    setIsInteracting(false)
    e.currentTarget.releasePointerCapture?.(e.pointerId)
  }

  const handlePointerCancel = (e) => {
    setIsInteracting(false)
    e.currentTarget.releasePointerCapture?.(e.pointerId)
  }

  // Keyboard accessibility: navigate points with arrow keys
  const handleKeyDown = (e) => {
    if (chartData.points.length === 0) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => (prev == null ? 0 : Math.min(chartData.points.length - 1, prev + 1)))
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => (prev == null ? chartData.points.length - 1 : Math.max(0, prev - 1)))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setSelectedIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setSelectedIndex(chartData.points.length - 1)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setSelectedIndex(null)
    }
  }

  const handleResetSelection = (e) => {
    e?.stopPropagation()
    setSelectedIndex(null)
  }

  // Metric configurations per tab
  const metricConfig = useMemo(() => {
    switch (activeTab) {
      case 'hrv': {
        const val = selectedPoint ? selectedPoint.value : (hrvMs != null && hrvMs > 0 ? hrvMs : 43)
        const isLow = val < 45
        return {
          id: 'hrv',
          titleFa: 'HRV',
          titleEn: 'HRV',
          unit: 'ms',
          heroNumber: isFa ? toPersianDigits(val) : String(val),
          heroSubtitle: selectedPoint
            ? (isFa ? `ساعت ${toPersianDigits(selectedPoint.time)}` : `At ${selectedPoint.time}`)
            : (isFa ? 'میانگین ۴۵ تا ۵۰' : 'Average 45 to 50'),
          badgeText: selectedPoint
            ? (isLow ? (isFa ? 'پایین‌تر از معمول' : 'Below Normal') : (isFa ? 'مطلوب و پایدار' : 'Optimal'))
            : (isFa ? (isLow ? 'کمی پایین‌تر از معمول' : 'مطلوب و پایدار') : (isLow ? 'Slightly low' : 'Optimal')),
          badgeDotColor: isLow ? '#EAB308' : '#10B981',
          badgeBg: isLow
            ? 'bg-[#fffcf3] dark:bg-amber-950/20 text-[#4b3d07] dark:text-amber-200 border-amber-200/50 dark:border-amber-700/30'
            : 'bg-[#f0fdf4] dark:bg-emerald-950/20 text-[#14532d] dark:text-emerald-200 border-emerald-200/50 dark:border-emerald-700/30',
          yLabels: ['70', '60', '50', '40', '30'],
          insightText: isFa
            ? 'HRV دیشب کمی پایین‌تر بود؛ یک شب به‌تنهایی نشان‌دهندهٔ روند نیست.'
            : 'Last night HRV was slightly lower; a single night does not indicate a trend.',
        }
      }
      case 'heartRate': {
        const val = selectedPoint ? selectedPoint.value : (restingBpm != null && restingBpm > 0 ? restingBpm : 56)
        return {
          id: 'heartRate',
          titleFa: 'ضربان قلب',
          titleEn: 'Heart Rate',
          unit: 'bpm',
          heroNumber: isFa ? toPersianDigits(val) : String(val),
          heroSubtitle: selectedPoint
            ? (isFa
                ? `ساعت ${toPersianDigits(selectedPoint.time)} (بازه: ${toPersianDigits(selectedPoint.barMinVal || val - 6)}-${toPersianDigits(selectedPoint.barMaxVal || val + 14)})`
                : `At ${selectedPoint.time} (${selectedPoint.barMinVal || val - 6}-${selectedPoint.barMaxVal || val + 14} bpm)`)
            : (isFa ? 'میانگین ۵۲ تا ۶۰' : 'Average 52 to 60'),
          badgeText: isFa ? 'طبیعی و آرام' : 'Normal & Restful',
          badgeDotColor: '#10B981',
          badgeBg: 'bg-[#f0fdf4] dark:bg-emerald-950/20 text-[#14532d] dark:text-emerald-200 border-emerald-200/50 dark:border-emerald-700/30',
          yLabels: ['۱۶۰', '۱۴۰', '۱۲۰', '۱۰۰', '۸۰', '۶۰'],
          insightText: isFa
            ? 'افت طبیعی ضربان قلب (Dipping) حین خواب مشاهده شد که نشان‌دهنده ریکاوری مناسب است.'
            : 'Healthy nocturnal dipping observed, indicating optimal cardiovascular rest.',
        }
      }
      case 'spo2':
      default: {
        const val = selectedPoint ? selectedPoint.value : (spo2 != null && spo2 > 0 ? spo2 : 98)
        const hasDip = val < 95
        return {
          id: 'spo2',
          titleFa: 'SpO₂',
          titleEn: 'SpO₂',
          unit: '٪',
          heroNumber: isFa ? toPersianDigits(val) : String(val),
          heroSubtitle: selectedPoint
            ? (isFa ? `ساعت ${toPersianDigits(selectedPoint.time)}` : `At ${selectedPoint.time}`)
            : (isFa ? 'میانگین ۹۵ تا ۹۹٪' : 'Average 95 to 99%'),
          badgeText: selectedPoint
            ? (hasDip ? (isFa ? 'افت اکسیژن' : 'Desaturation') : (isFa ? 'اکسیژن مطلوب' : 'Optimal'))
            : (isFa ? (hasDip ? 'افت مقطعی اکسیژن' : 'سطح اکسیژن عالی') : (hasDip ? 'Transient Drop' : 'Optimal Oxygen')),
          badgeDotColor: hasDip ? '#EF4444' : '#10B981',
          badgeBg: hasDip
            ? 'bg-[#fff1f2] dark:bg-rose-950/20 text-[#881337] dark:text-rose-200 border-rose-200/50 dark:border-rose-700/30'
            : 'bg-[#f0fdf4] dark:bg-emerald-950/20 text-[#14532d] dark:text-emerald-200 border-emerald-200/50 dark:border-emerald-700/30',
          yLabels: ['۱۰۰٪', '۹۷٪', '۹۵٪', '۹۲٪', '۹۰٪'],
          insightText: isFa
            ? 'سطح اکسیژن خون در طول خواب پایدار بوده و نشان‌دهنده کیفیت تنفس و عدم وقفه تنفسی است.'
            : 'Blood oxygen remained stable throughout the night, reflecting healthy breathing.',
        }
      }
    }
  }, [activeTab, hrvMs, restingBpm, spo2, selectedPoint, isFa])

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

      {/* 1. Header with title */}
      <div className="relative flex items-center justify-end mb-1.5">
        <h3 className="m-0 text-[13px] font-semibold text-slate-500 dark:text-slate-400">
          {isFa ? 'نشانه‌های بدن حین خواب' : 'Nocturnal Body Signals'}
        </h3>
      </div>

      {/* 2. 3-Tab Segmented Control (RTL: HRV -> ضربان قلب -> SpO₂) */}
      <div
        className="relative w-full h-8 p-0.5 rounded-xl bg-slate-100 dark:bg-white/[0.05] flex items-center mb-2 select-none"
        dir="rtl"
        role="tablist"
        aria-label={isFa ? 'انتخاب سیگنال بدنی' : 'Select body signal'}
      >
        {/* Tab 1: HRV */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'hrv'}
          onClick={() => { setActiveTab('hrv'); setSelectedIndex(null) }}
          className={`flex-1 h-7 rounded-lg text-[11px] font-bold transition-all duration-150 flex items-center justify-center cursor-pointer ${
            activeTab === 'hrv'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-[0px_0px_2px_rgba(0,0,0,0.08)]'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          HRV
        </button>

        {/* Tab 2: ضربان قلب */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'heartRate'}
          onClick={() => { setActiveTab('heartRate'); setSelectedIndex(null) }}
          className={`flex-1 h-7 rounded-lg text-[11px] font-bold transition-all duration-150 flex items-center justify-center cursor-pointer ${
            activeTab === 'heartRate'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-[0px_0px_2px_rgba(0,0,0,0.08)]'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          {isFa ? 'ضربان قلب' : 'Heart Rate'}
        </button>

        {/* Tab 3: SpO2 */}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'spo2'}
          onClick={() => { setActiveTab('spo2'); setSelectedIndex(null) }}
          className={`flex-1 h-7 rounded-lg text-[11px] font-bold transition-all duration-150 flex items-center justify-center cursor-pointer ${
            activeTab === 'spo2'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-[0px_0px_2px_rgba(0,0,0,0.08)]'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          SpO₂
        </button>
      </div>

      {!hasData ? (
        <div className="h-44 w-full rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <Icon name="heart" style={{ fontSize: 24 }} className="text-purple-500 opacity-40 mb-1.5" />
          <span className="text-[12px] font-bold text-slate-800 dark:text-slate-200">
            {isFa ? 'داده‌ای برای سیگنال‌های بدنی این شب ثبت نشده است' : 'No nocturnal body signals recorded'}
          </span>
          <span className="text-[10.5px] text-[var(--label-2)] mt-0.5">
            {isFa ? 'برای پایش ضربان و HRV، ساعت هوشمند را حین خواب متصل نگه دارید' : 'Wear your tracker during sleep to monitor biometrics'}
          </span>
        </div>
      ) : (
        <>
          {/* 3. Hero Metric Value & Status Badge Row */}
          <div className="relative flex items-center justify-between mb-1.5 px-0.5" dir="rtl">
            {/* Metric Value & Denominator Anchor with Reset button */}
            <div className="flex flex-col text-right">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[26px] font-black text-slate-900 dark:text-white leading-none tracking-tight">
                  {metricConfig.heroNumber}
                </span>
                <span className="text-[15px] font-semibold text-slate-400 dark:text-slate-500">
                  {metricConfig.unit}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {metricConfig.heroSubtitle}
                </span>
                {selectedPoint && (
                  <button
                    type="button"
                    onClick={handleResetSelection}
                    className="text-[10px] font-bold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors cursor-pointer"
                  >
                    ({isFa ? 'میانگین' : 'Reset'})
                  </button>
                )}
              </div>
            </div>

            {/* Status Pill Badge */}
            <div
              className={`px-2.5 py-1 rounded-full border flex items-center gap-1.5 transition-colors ${metricConfig.badgeBg}`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: metricConfig.badgeDotColor }}
              />
              <span className="text-[10px] font-bold leading-none">
                {metricConfig.badgeText}
              </span>
            </div>
          </div>

          {/* 4. Interactive Chart Area */}
          <div className="relative select-none" dir="ltr">
            {/* Top-left unit label */}
            <div className="text-[9px] font-bold text-slate-400 dark:text-slate-500 mb-1 ms-0.5">
              {metricConfig.unit}
            </div>

            <div className="flex gap-2 items-stretch h-[145px]">
              {/* Y-axis Labels */}
              <div className="w-8 shrink-0 flex flex-col justify-between py-1 text-[8.5px] font-medium text-slate-400 dark:text-slate-500 text-left select-none pointer-events-none">
                {metricConfig.yLabels.map((lbl, idx) => (
                  <span key={idx} className="leading-none">{isFa ? toPersianDigits(lbl) : lbl}</span>
                ))}
              </div>

              {/* SVG Plot Frame with Touch/Pointer Interaction & Keyboard support */}
              <div
                ref={plotRef}
                tabIndex={0}
                role="slider"
                aria-label={isFa ? `انتخاب زمان برای ${metricConfig.titleFa}` : `Select time for ${metricConfig.titleEn}`}
                aria-valuemin={0}
                aria-valuemax={Math.max(0, chartData.points.length - 1)}
                aria-valuenow={selectedIndex ?? 0}
                aria-valuetext={selectedPoint ? `${selectedPoint.time}: ${selectedPoint.value} ${metricConfig.unit}` : undefined}
                className="relative flex-1 h-[145px] overflow-visible cursor-crosshair touch-none focus:outline-hidden focus:ring-1 focus:ring-purple-500/40 rounded-xl"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
                onKeyDown={handleKeyDown}
              >
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 260 145"
                  preserveAspectRatio="none"
                >
                  <defs>
                    {/* SpO2 Gradient (Blue -> Red dip -> Blue) */}
                    <linearGradient id="spo2-stroke-grad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#007AFF" />
                      <stop offset="38%" stopColor="#007AFF" />
                      <stop offset="47%" stopColor="#FF3B30" />
                      <stop offset="55%" stopColor="#FF3B30" />
                      <stop offset="64%" stopColor="#007AFF" />
                      <stop offset="100%" stopColor="#007AFF" />
                    </linearGradient>

                    {/* SpO2 Area Fill Glow */}
                    <linearGradient id="spo2-area-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#007AFF" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#007AFF" stopOpacity="0.0" />
                    </linearGradient>

                    {/* SpO2 Dip Red Glow */}
                    <radialGradient id="spo2-dip-glow" cx="49%" cy="72%" r="20%">
                      <stop offset="0%" stopColor="#FF3B30" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#FF3B30" stopOpacity="0.0" />
                    </radialGradient>
                  </defs>

                  {/* 5 Horizontal Guidelines */}
                  <line x1="0" y1="17"  x2="260" y2="17"  stroke="currentColor" className="text-slate-200 dark:text-white/[0.07]" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1="0" y1="49"  x2="260" y2="49"  stroke="currentColor" className="text-slate-200 dark:text-white/[0.07]" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1="0" y1="81"  x2="260" y2="81"  stroke="currentColor" className="text-slate-200 dark:text-white/[0.07]" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1="0" y1="113" x2="260" y2="113" stroke="currentColor" className="text-slate-200 dark:text-white/[0.07]" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1="0" y1="145" x2="260" y2="145" stroke="currentColor" className="text-slate-200 dark:text-white/[0.07]" strokeDasharray="3 3" strokeWidth="1" />

                  {/* Vertical Time Marker Line at Start */}
                  <line x1="8" y1="18" x2="8" y2="145" stroke="currentColor" className="text-slate-200 dark:text-white/[0.12]" strokeWidth="1" />

                  {/* TAB 1: HRV Plot (node 141:6018) */}
                  {activeTab === 'hrv' && (
                    <g className="animate-in fade-in duration-200">
                      {/* Horizontal Mean Guideline */}
                      <line
                        x1="8"
                        y1="81"
                        x2="255"
                        y2="81"
                        stroke="#9CA3AF"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                        opacity="0.65"
                      />

                      {/* Continuous Red HRV Trajectory */}
                      <path
                        d={chartData.path}
                        fill="none"
                        stroke="#FF3B30"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}

                  {/* TAB 2: Heart Rate Plot (node 141:6148) */}
                  {activeTab === 'heartRate' && (
                    <g className="animate-in fade-in duration-200">
                      {/* Mean Guideline */}
                      <line
                        x1="8"
                        y1="81"
                        x2="255"
                        y2="81"
                        stroke="#9CA3AF"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                        opacity="0.65"
                      />

                      {/* Vertical Min-Max Pill Bars */}
                      {chartData.points.map((pt, idx) => {
                        const isBarSelected = selectedIndex === idx
                        return (
                          <rect
                            key={idx}
                            x={pt.x - 3}
                            y={pt.barMaxY}
                            width={6}
                            height={Math.max(10, pt.barMinY - pt.barMaxY)}
                            rx={3}
                            fill={isBarSelected ? '#FF3B30' : 'rgba(255, 59, 48, 0.22)'}
                            className="transition-all duration-150"
                          />
                        )
                      })}

                      {/* Solid Red HR Wave Trajectory */}
                      <path
                        d={chartData.path}
                        fill="none"
                        stroke="#FF3B30"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}

                  {/* TAB 3: SpO2 Plot (node 141:6088) */}
                  {activeTab === 'spo2' && (
                    <g className="animate-in fade-in duration-200">
                      {/* Clinical Normal Threshold Line at 95% */}
                      <line
                        x1="8"
                        y1="81"
                        x2="253"
                        y2="81"
                        stroke="#9CA3AF"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                        opacity="0.65"
                      />

                      {/* Area Fill under SpO2 curve */}
                      {chartData.areaPath && (
                        <path
                          d={chartData.areaPath}
                          fill="url(#spo2-area-grad)"
                        />
                      )}

                      {/* Radial Red Glow on Desaturation Dip */}
                      <circle cx="124" cy="108" r="32" fill="url(#spo2-dip-glow)" />

                      {/* Continuous Curve: Blue with Red dip below 95% */}
                      <path
                        d={chartData.path}
                        fill="none"
                        stroke="url(#spo2-stroke-grad)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}

                  {/* ACTIVE SCRUBBER & SELECTED POINT HIGHLIGHT */}
                  {selectedPoint && (
                    <g className="animate-in fade-in duration-100">
                      {/* Vertical Scrubber Guideline */}
                      <line
                        x1={selectedPoint.x}
                        y1={17}
                        x2={selectedPoint.x}
                        y2={145}
                        stroke="#FF3B30"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                        opacity="0.85"
                      />

                      {/* Outer Glow Halo */}
                      <circle
                        cx={selectedPoint.x}
                        cy={selectedPoint.y}
                        r="9"
                        fill="rgba(255, 59, 48, 0.2)"
                      />
                      {/* Inner Dot */}
                      <circle
                        cx={selectedPoint.x}
                        cy={selectedPoint.y}
                        r="4.5"
                        fill={activeTab === 'spo2' && selectedPoint.value < 95 ? '#FF3B30' : (activeTab === 'spo2' ? '#007AFF' : '#FF3B30')}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                    </g>
                  )}
                </svg>

                {/* FLOATING SELECTION TOOLTIP WITH CARET */}
                {selectedPoint && (() => {
                  const isNearTop = selectedPoint.y < 42
                  const leftPct = Math.min(85, Math.max(15, (selectedPoint.x / 260) * 100))
                  return (
                    <div
                      className={`absolute z-30 px-2.5 py-1 rounded-xl bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 text-[11px] font-bold shadow-lg shadow-black/10 dark:shadow-black/40 border border-white/20 dark:border-white/10 backdrop-blur-md flex items-center gap-1.5 pointer-events-none transform -translate-x-1/2 transition-all duration-75 select-none whitespace-nowrap ${
                        isNearTop ? 'translate-y-3' : '-translate-y-full -translate-y-2.5'
                      }`}
                      style={{
                        left: `${leftPct}%`,
                        top: `${(selectedPoint.y / 145) * 100}%`,
                      }}
                    >
                      <span className="text-[10.5px] opacity-80">{isFa ? toPersianDigits(selectedPoint.time) : selectedPoint.time}</span>
                      <span className="opacity-30">|</span>
                      <span className="font-black text-rose-300 dark:text-rose-600">
                        {isFa ? toPersianDigits(selectedPoint.value) : selectedPoint.value} {metricConfig.unit}
                      </span>
                      {/* Caret triangle */}
                      {isNearTop ? (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-[1px] border-solid border-b-slate-900/95 dark:border-b-white/95 border-b-[5px] border-x-transparent border-x-[5px] border-t-0" />
                      ) : (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-solid border-t-slate-900/95 dark:border-t-white/95 border-t-[5px] border-x-transparent border-x-[5px] border-b-0" />
                      )}
                    </div>
                  )
                })()}
              </div>
            </div>

            {/* Time X-Axis */}
            <div className="ms-10 flex items-center justify-between mt-1 text-[9px] font-semibold text-slate-400 dark:text-slate-500 select-none">
              <span>{isFa ? toPersianDigits(bedTime) : bedTime}</span>
              <span>{isFa ? toPersianDigits(wakeTime) : wakeTime}</span>
            </div>
          </div>

          {/* 5. Legend (for HRV / HR tabs) */}
          {activeTab === 'hrv' && (
            <div className="flex items-center justify-end gap-6 mt-2 px-1 select-none" dir="rtl">
              {/* Daily Average (Red line) */}
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                <span className="w-3.5 h-1 rounded-full bg-[#FF3B30]" />
                <span>{isFa ? 'میانگین روز' : 'Day average'}</span>
              </div>

              {/* Mean Line (Dashed grey line) */}
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                <span className="w-4 border-b border-dashed border-slate-400 dark:border-slate-500" />
                <span>{isFa ? 'خط میانگین' : 'Mean line'}</span>
              </div>
            </div>
          )}

          {/* 6. AI Assistant Insight Subcard (Figma nodes 141:6076, 141:6136, 141:6228) */}
          <div
            className="mt-2 p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/5 flex items-center justify-between gap-3 animate-in fade-in duration-150"
            dir="rtl"
          >
            {/* Sparkle Icon */}
            <div className="relative shrink-0 w-6 h-6 flex items-center justify-center" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
                  fill="url(#sparkle-grad)"
                />
                <defs>
                  <linearGradient id="sparkle-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#F43F5E" />
                    <stop offset="1" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* AI Insight Text */}
            <p className="m-0 flex-1 text-[11.5px] leading-relaxed font-medium text-slate-800 dark:text-slate-200 text-right">
              {metricConfig.insightText}
            </p>

            {/* Chat Icon Button */}
            <button
              type="button"
              className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 shadow-[0px_0px_2px_rgba(0,0,0,0.08)] flex items-center justify-center text-slate-800 dark:text-slate-100 hover:scale-105 active:scale-95 transition-transform shrink-0 cursor-pointer"
              aria-label={isFa ? 'گفتگو با مربی' : 'Chat with Coach'}
            >
              <Icon name="chat" style={{ fontSize: 15 }} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
