import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { HEALTH_WEEK_AXIS, HEALTH_WEEK_TICKS_FA, healthWeekDates } from '../../lib/health-week.js'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import { generatePeriodOxygenData } from '../../lib/oxygen/oxygen-helper.js'

/**
 * Replicates Figma node 133-5133 (Blood Oxygen Trends / Variation)
 * Weekly, Monthly, and 6-Month smooth curves with secondary Day/Night selector,
 * 95% baseline reference, point scrubbing, and contextual clinical insights.
 */
export default function OxygenVariationCard({
  lastCalculatedTime = '۱۲:۴۵',
  backendSummaries = null,
  selectedDate,
  sample = true,
  hasData = true,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedSecondaryPeriod, setSelectedSecondaryPeriod] = useState('روزانه') // 'روزانه' | 'شبانه'
  const [selectedPeriod, setSelectedPeriod] = useState('هفتگی') // 'هفتگی' | 'ماهانه' | 'شش ماهه'
  const [selectedPoint, setSelectedPoint] = useState(null)

  const isNightMode = selectedSecondaryPeriod === 'شبانه'

  // Map interval key
  const intervalKey = useMemo(() => {
    switch (selectedPeriod) {
      case 'ماهانه': return 'monthly'
      case 'شش ماهه': return 'sixMonths'
      default: return 'weekly'
    }
  }, [selectedPeriod])

  const calendarWeek = isFa && !sample && selectedDate && intervalKey === 'weekly'
  // Derive series: prioritize real backend summaries if enough exist, else realistic biometric variation
  const chartData = useMemo(() => {
    if (!hasData) return []
    if (sample) return generatePeriodOxygenData(intervalKey, isNightMode)
    const days = { weekly: 7, monthly: 30, sixMonths: 180 }[intervalKey]
    const dates = calendarWeek ? healthWeekDates(selectedDate) : null
    return (backendSummaries ?? []).filter(summary => dates || !selectedDate || summary.date <= selectedDate).slice(-days).flatMap(summary => {
      const hour = dates?.indexOf(summary.date)
      if (hour === -1) return []
      const value = isNightMode ? summary.minNightSpo2 : summary.oxygenSaturation ?? summary.spo2
      return value > 0 && value <= 100 && summary.date ? [{ label: summary.date.slice(5), value: Number(value), hour }] : []
    })
  }, [backendSummaries, intervalKey, isNightMode, hasData, sample, selectedDate, calendarWeek])

  const averageSubtitle = useMemo(() => {
    if (isNightMode) {
      switch (selectedPeriod) {
        case 'ماهانه': return isFa ? 'میانگین شبانه تغییرات روزانه این ماه' : 'Monthly nocturnal average'
        case 'شش ماهه': return isFa ? 'میانگین شبانه تغییرات روزانه در ۶ ماه اخیر' : '6-month nocturnal average'
        default: return isFa ? 'میانگین شبانه تغییرات روزانه این هفته' : 'Weekly nocturnal average'
      }
    }
    switch (selectedPeriod) {
      case 'ماهانه': return isFa ? 'میانگین تغییرات روزانه این ماه' : 'Monthly daily average'
      case 'شش ماهه': return isFa ? 'میانگین تغییرات روزانه در ۶ ماه اخیر' : '6-month daily average'
      default: return isFa ? 'میانگین تغییرات روزانه این هفته' : 'Weekly daily average'
    }
  }, [isNightMode, selectedPeriod, isFa])

  const periodInsight = useMemo(() => {
    if (isNightMode) {
      return isFa
        ? 'اکسیژن خونت در طول شب پایدار بوده و افت کوتاهی در میانه خواب دیده می‌شود.'
        : 'Overnight saturation stayed steady with brief dip in mid-sleep.'
    }
    switch (selectedPeriod) {
      case 'ماهانه':
        return isFa
          ? 'میانگین این ماه نزدیک به الگوی همیشگی‌ات بوده، با یک کاهش کوتاه در میانه ماه.'
          : 'Monthly average tracked usual baseline with brief dip mid-month.'
      case 'شش ماهه':
        return isFa
          ? 'در ۶ ماه اخیر، اکسیژن خونت پایدار و نزدیک به الگوی همیشگی‌ات بوده.'
          : 'Over past 6 months, blood oxygen remained stable near baseline.'
      default:
        return isFa
          ? 'میانگین این هفته نزدیک به الگوی همیشگی‌ات بوده، با یک کاهش کوتاه در میانه هفته.'
          : 'Weekly average aligned closely with usual baseline, with brief dip mid-week.'
    }
  }, [isNightMode, selectedPeriod, isFa])

  // Compute period average
  const periodAvg = useMemo(() => {
    if (!chartData || chartData.length === 0) return 96
    const sum = chartData.reduce((acc, d) => acc + (d.value || 0), 0)
    return Math.round((sum / chartData.length) * 10) / 10
  }, [chartData])

  const displayValue = !hasData ? '--' : (selectedPoint ? selectedPoint.value : periodAvg)
  const xTicks = useMemo(() => chartData.map(d => d.label), [chartData])

  return (
    <div dir="rtl" className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-right">
      {/* 1. Header Row: Title on Right, Secondary Pills on Left */}
      <div className="flex items-start justify-between gap-2 mb-3">
        {/* Right: Title & Note */}
        <div className="text-right">
          <h4 className="text-[14px] font-bold text-[#0A090A] dark:text-white m-0 leading-tight">
            {isFa ? 'روند تغییرات' : 'Variation Trends'}
          </h4>
          <span className="text-[10px] text-[#777677] dark:text-slate-400 mt-1 block">
            {isFa ? `آخرین محاسبه در ${lastCalculatedTime}` : `Last measured at ${lastCalculatedTime}`}
          </span>
        </div>

        {/* Left: Secondary pills روزانه / شبانه */}
        <div className="p-0.5 rounded-full bg-[#F4F4F4] dark:bg-slate-800 flex items-center shrink-0">
          {['روزانه', 'شبانه'].map(p => {
            const isSelected = selectedSecondaryPeriod === p
            return (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setSelectedSecondaryPeriod(p)
                  setSelectedPoint(null)
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white dark:bg-slate-700 text-[#0A090A] dark:text-white shadow-xs'
                    : 'text-[#777677] dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {p}
              </button>
            )
          })}
        </div>
      </div>

      {/* Interval Selector Tabs along top right */}
      <div className="flex items-center justify-start gap-1 mb-3">
        {['هفتگی', 'ماهانه', 'شش ماهه'].map(period => {
          const isSelected = selectedPeriod === period
          return (
            <button
              key={period}
              type="button"
              onClick={() => {
                setSelectedPeriod(period)
                setSelectedPoint(null)
              }}
              className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30'
                  : 'text-[#777677] dark:text-slate-400 hover:text-[#0A090A]'
              }`}
            >
              {period}
            </button>
          )
        })}
      </div>

      {/* 2. Big summary metric and subtitle on Right */}
      <div className="mb-2 text-right">
        <div className="flex items-baseline justify-start font-mono">
          <span className="text-[24px] font-black text-[#0A090A] dark:text-white leading-none">
            {toPersianDigits(displayValue)}
          </span>
          <span className="text-[12px] font-bold text-[#BFBFBF] ms-1">
            ٪
          </span>
        </div>
        <div className="text-[10px] text-[#777677] dark:text-slate-400 mt-0.5 text-right">
          {!hasData ? (isFa ? 'داده‌ای ثبت نشده است' : 'No recorded data') : (selectedPoint ? selectedPoint.label : averageSubtitle)}
        </div>
      </div>

      {/* 3. Kit Chart Canvas */}
      {!hasData ? (
        <div className="h-[145px] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <span className="text-[11px] font-bold text-slate-900 dark:text-white">
            {isFa ? 'داده‌ای برای این دوره ثبت نشده است' : 'No oxygen variation data for this period'}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
            {isFa ? 'دسترسی حسگر اکسیژن را در تنظیمات ساعت فعال کنید' : 'Enable oxygen sensor access in wearable settings'}
          </span>
        </div>
      ) : (
        <BiometricTimelineChart
          data={chartData}
          minVal={88}
          maxVal={100}
          guidelines={[
            { value: 100, label: '۱۰۰٪' },
            { value: 95, label: '۹۵٪', dashed: true, color: '#9E9E9E' },
            { value: 90, label: '۹۰٪' }
          ]}
          baseline={{ value: 95, label: '۹۵٪', dashed: true, color: '#9E9E9E' }}
          lineColor="#41B0F1"
          gradientId="variationGradient"
          xTicks={calendarWeek ? HEALTH_WEEK_TICKS_FA : xTicks}
          xDomain={calendarWeek ? HEALTH_WEEK_AXIS : undefined}
          scrollable={calendarWeek ? false : undefined}
          reverseXAxis={isFa && (intervalKey === 'weekly' || intervalKey === 'monthly')}
          selectedPoint={selectedPoint}
          onPointSelect={setSelectedPoint}
          height={145}
          unit="٪"
        />
      )}

      {/* 4. AI Insight Box */}
      <div className="mt-3 p-3 rounded-2xl bg-[#F7F7F7] dark:bg-slate-800/60 border border-slate-200/40 dark:border-white/5 flex items-start gap-2.5 text-right">
        <Icon name="sparkles" size={14} className="text-cyan-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-[#0A090A] dark:text-slate-300 leading-[1.6] m-0 text-right">
          {!hasData || chartData.length === 0
            ? (isFa
                ? 'برای تحلیل هوشمند تغییرات اکسیژن، نیاز به ثبت داده‌های مداوم است.'
                : 'Continuous monitoring is required for variation insights.')
            : periodInsight}
        </p>
      </div>
    </div>
  )
}
