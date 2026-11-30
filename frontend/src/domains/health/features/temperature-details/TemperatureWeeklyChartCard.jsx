import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import { generatePeriodTemperatureData } from '../../lib/temperature/temperature-helper.js'

const PERSIAN_DAY_ABBR = {
  'شنبه': 'ش',
  'یکشنبه': 'ی',
  'دوشنبه': 'د',
  'سه‌شنبه': 'س',
  'چهارشنبه': 'چ',
  'پنج‌شنبه': 'پ',
  'جمعه': 'ج'
}

export default function TemperatureWeeklyChartCard({
  hasData = true,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeInterval, setActiveInterval] = useState('weekly') // 'weekly' | 'monthly' | 'sixMonths'
  const [isNightOnly, setIsNightOnly] = useState(true)
  const [selectedPoint, setSelectedPoint] = useState(null)

  const chartData = useMemo(() => {
    if (!hasData) return []
    return generatePeriodTemperatureData(activeInterval, isNightOnly)
  }, [hasData, activeInterval, isNightOnly])

  const average = useMemo(() => {
    if (!chartData.length) return 0
    const sum = chartData.reduce((acc, d) => acc + d.delta, 0)
    return Number((sum / chartData.length).toFixed(2))
  }, [chartData])

  const timelineData = useMemo(() => {
    return chartData.map((d, idx) => ({
      id: d.id || `temp-point-${idx}`,
      value: d.delta,
      delta: d.delta,
      label: isFa ? d.labelFa : d.labelEn,
      persianTime: isFa ? d.labelFa : d.labelEn,
      absTemp: d.absTemp
    }))
  }, [chartData, isFa])

  const xTicks = useMemo(() => {
    if (activeInterval === 'weekly' && isFa) {
      return timelineData.map(d => PERSIAN_DAY_ABBR[d.label] || d.label)
    }
    return timelineData.map(d => d.label)
  }, [activeInterval, isFa, timelineData])

  const activeVal = !hasData ? null : (selectedPoint ? selectedPoint.value : average)
  const displayValue = activeVal != null
    ? `${activeVal > 0 ? '+' : ''}${toPersianDigits(activeVal.toFixed(2))}`
    : '--'

  const subtitle = !hasData
    ? (isFa ? 'داده‌ای ثبت نشده است' : 'No recorded data')
    : selectedPoint
    ? `${selectedPoint.label} · ${isFa ? 'انحراف' : 'Deviation'}: ${selectedPoint.value > 0 ? '+' : ''}${toPersianDigits(selectedPoint.value.toFixed(2))} °C`
    : activeInterval === 'weekly'
    ? (isFa ? 'میانگین ۱۳ تا ۱۹ مرداد' : 'Average Aug 4 - Aug 10')
    : activeInterval === 'monthly'
    ? (isFa ? 'میانگین انحراف ۴ هفته اخیر' : 'Average 4-week deviation')
    : (isFa ? 'روند تغییرات فصلی ۶ ماهه' : 'Seasonal 6-month variation')

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/70 dark:border-white/10 shadow-xs relative text-start">
      {/* 1. Header with Title & Date on Start (Right in RTL) and Tabs on End (Left in RTL) */}
      <div className="flex items-center justify-between gap-3 mb-3">
        {/* Title & Date Dropdown (First Child = Start/Right in RTL) */}
        <div className="text-start">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white m-0">
            {isFa ? 'روند تغییرات' : 'Variation Trends'}
          </h4>
          <button
            type="button"
            className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mt-0.5 cursor-pointer"
          >
            <span>{isFa ? '۱۵ تا ۲۱ مرداد' : 'Aug 6 - Aug 12'}</span>
            <Icon name="chevronDown" size={12} />
          </button>
        </div>

        {/* Day / Night Filter Pill (Second Child = End/Left in RTL) */}
        <div className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/40 dark:border-white/5">
          <button
            type="button"
            onClick={() => {
              setIsNightOnly(false)
              setSelectedPoint(null)
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              !isNightOnly
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isFa ? 'روزانه' : 'Daily'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsNightOnly(true)
              setSelectedPoint(null)
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isNightOnly
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isFa ? 'شبانه' : 'Nightly'}
          </button>
        </div>
      </div>

      {/* 2. Period Selector Chips (Weekly / Monthly / 6-Month) */}
      <div className="flex items-center gap-1.5 mb-3.5">
        {[
          { id: 'weekly', labelFa: 'هفتگی', labelEn: 'Weekly' },
          { id: 'monthly', labelFa: 'ماهانه', labelEn: 'Monthly' },
          { id: 'sixMonths', labelFa: 'شش ماهه', labelEn: '6 Months' }
        ].map(tab => {
          const isActive = activeInterval === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveInterval(tab.id)
                setSelectedPoint(null)
              }}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isFa ? tab.labelFa : tab.labelEn}
            </button>
          )
        })}
      </div>

      {/* 3. Value and Subtitle on Start (Right in RTL) */}
      <div className="mb-3 text-start">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {displayValue}
          </span>
          <span className="text-xs font-bold text-slate-400">°C</span>
        </div>
        <div className="text-xs font-medium text-slate-400 dark:text-slate-500 mt-0.5">
          {subtitle}
        </div>
      </div>

      {/* 4. Kit Biometric Timeline Chart / Empty State */}
      {!hasData || timelineData.length === 0 ? (
        <div className="h-[155px] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <span className="text-[11px] font-bold text-slate-900 dark:text-white">
            {isFa ? 'داده انحراف دمای دوره‌ای برای این بازه ثبت نشده است' : 'No periodic temperature variation recorded'}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
            {isFa ? 'حسگر دما به صورت خودکار تغییرات شبانه را اندازه‌گیری می‌کند' : 'Wearable automatically logs nightly wrist deviations'}
          </span>
        </div>
      ) : (
        <>
          <BiometricTimelineChart
            data={timelineData}
            minVal={-1.5}
            maxVal={1.5}
            guidelines={[
              { value: 1.5, label: '+۱.۵' },
              { value: 1.0, label: '+۱', dashed: true, color: '#94A3B8' },
              { value: 0, label: 'مرجع', dashed: true, color: '#94A3B8', isBaseline: true },
              { value: -1.0, label: '-۱', dashed: true, color: '#94A3B8' },
              { value: -1.5, label: '-۱.۵' }
            ]}
            baseline={{ value: 0, label: 'مرجع', dashed: true, color: '#94A3B8' }}
            alertThreshold={{ high: 1.0, low: -1.0 }}
            lineColor="#FFA915"
            alertColor="#EF4444"
            gradientId="tempWeeklyGradient"
            showArea={true}
            areaBaseline={0}
            showDots={true}
            pulseLastPoint={true}
            xTicks={xTicks}
            reverseXAxis={isFa && (activeInterval === 'weekly' || activeInterval === 'monthly')}
            selectedPoint={selectedPoint}
            onPointSelect={setSelectedPoint}
            height={155}
            unit=" °C"
            emptyText={isFa ? 'داده انحراف دمای هفتگی ثبت نشده است' : 'No weekly temperature data'}
          />

          {/* 5. Legend Matching Figma (Right Aligned) */}
          <div className="flex items-center justify-end gap-5 text-[11px] text-slate-500 dark:text-slate-400 mt-3">
            <div className="flex items-center gap-1.5">
              <span>{isFa ? 'خط میانگین' : 'Baseline'}</span>
              <span className="w-4 h-0 border-b border-dashed border-slate-400 inline-block" />
            </div>
            <div className="flex items-center gap-1.5">
              <span>{isFa ? 'میانگین تغییر دمای پوست' : 'Average Skin Temp Delta'}</span>
              <span className="w-3.5 h-0.5 rounded-full bg-amber-500 inline-block" />
            </div>
          </div>
        </>
      )}

      {/* 6. AI Context Insight Matching Figma */}
      <div className="mt-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 flex items-start gap-2.5 text-start">
        <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-700 shadow-2xs flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0">
          <Icon name="chat" size={14} />
        </div>
        <p className="flex-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed m-0">
          {!hasData || timelineData.length === 0
            ? (isFa
                ? 'برای تحلیل هوشمند انحراف دمای دوره‌ای، نیاز به ثبت داده‌های مداوم است.'
                : 'Periodic temperature tracking is required for insights.')
            : (isFa
                ? 'نوسانات انحراف دما حول خط مرجع پایداری ترمودینامیک بدن را ارزیابی می‌کند؛ نقاط خارج از بازه ۱.۰± نشانه فشار فیزیکی یا تغییر ریتم شبانه‌روزی است.'
                : 'Wrist temperature deviation around baseline reflects thermal circadian stability; points exceeding ±1.0°C indicate physiological strain.')}
        </p>
        <div className="text-amber-500 shrink-0 mt-0.5">
          <Icon name="sparkles" size={15} />
        </div>
      </div>
    </div>
  )
}
