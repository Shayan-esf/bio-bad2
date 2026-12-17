import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { HeartCardHeader, HeartCardTabs } from '../heart-details/index.js'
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
  const [selectedPoint, setSelectedPoint] = useState(null)

  const chartData = useMemo(() => {
    if (!hasData) return []
    return generatePeriodTemperatureData(activeInterval, true)
  }, [hasData, activeInterval])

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
    <section className="w-full bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-xs relative text-start">
      {/* 1. Standardized Header with Squircle Icon & Accessible Tabs */}
      <HeartCardHeader
        icon="chart"
        tone="amber"
        title={isFa ? 'روند تغییرات دما' : 'Variation Trends'}
        controls={
          <HeartCardTabs
            fullWidth
            tone="amber"
            ariaLabel={isFa ? 'بازه روند دمای پوست' : 'Skin temperature variation period'}
            value={activeInterval}
            onChange={(nextInterval) => {
              setActiveInterval(nextInterval)
              setSelectedPoint(null)
            }}
            options={[
              { id: 'weekly', label: isFa ? 'هفته' : 'Week' },
              { id: 'monthly', label: isFa ? 'ماه' : 'Month' },
              { id: 'sixMonths', label: isFa ? '۶ ماه' : '6 Months' },
            ]}
          />
        }
      />

      {/* 2. Value and Subtitle on Start (Right in RTL) */}
      <div className="mb-3 text-start">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[30px] sm:text-[32px] font-black text-[var(--label)] leading-none tracking-tight tabular-nums" dir="ltr">
            {displayValue}
          </span>
          <span className="text-xs font-bold text-slate-400">°C</span>
        </div>
        <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1">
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

    </section>
  )
}
