import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceDot
} from 'recharts'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { generateBodySignalsTrend, toPersianDecimal } from '../../lib/womens/womens-model.js'

/**
 * CycleBodySignalsCard
 * Visualizes diurnal Basal Temperature shift & nocturnal HRV trends across cycle days
 */
export default function CycleBodySignalsCard({
  day = 14,
  cycleLength = 28
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [metric, setMetric] = useState('temp') // 'temp' | 'hrv'

  const data = useMemo(() => {
    return generateBodySignalsTrend(cycleLength, day)
  }, [cycleLength, day])

  const currentPoint = data.find((p) => p.day === day) || data[0]

  const isTemp = metric === 'temp'
  const activeColor = isTemp ? '#FF4D6D' : '#8B5CF6'

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header with Metric Toggle */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
            {isFa ? 'سیگنال‌های زیستی در طول چرخه' : 'Physiological Biometrics'}
          </h4>
          <span className="text-[10px] text-[#777677] dark:text-slate-400 block mt-0.5">
            {isTemp
              ? (isFa ? 'نوسان دمای پایه بدن (BBT)' : 'Basal Body Temperature Shift')
              : (isFa ? 'تغییرپذیری ضربان قلب (HRV)' : 'Heart Rate Variability Trend')}
          </span>
        </div>

        {/* Metric Selector Tabs */}
        <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMetric('temp')}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
              isTemp
                ? 'bg-white dark:bg-slate-700 text-rose-500 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            {isFa ? 'دمای پایه' : 'Temp'}
          </button>
          <button
            type="button"
            onClick={() => setMetric('hrv')}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
              !isTemp
                ? 'bg-white dark:bg-slate-700 text-purple-500 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            {isFa ? 'HRV' : 'HRV'}
          </button>
        </div>
      </div>

      {/* 2. Today's Readout Value */}
      <div className="flex items-baseline gap-2 mb-2">
        <span
          className="text-[26px] font-black tracking-tight"
          style={{ color: activeColor }}
        >
          {isTemp
            ? `${toPersianDecimal(currentPoint.temp, 1)}°`
            : `${toPersianDigits(currentPoint.hrv)}`}
        </span>
        <span className="text-[11px] font-bold text-slate-500">
          {isTemp ? (isFa ? 'سانتی‌گراد (روز جاری)' : '°C (Today)') : (isFa ? 'میلی‌ثانیه' : 'ms')}
        </span>
        <span className="text-[10px] text-[#777677] dark:text-slate-400 ms-auto">
          {day >= 15
            ? (isFa ? 'انحراف ناشی از پروژسترون فاز لوتئال' : 'Luteal phase shift')
            : (isFa ? 'پایه استروژنی فاز فولیکولار' : 'Follicular baseline')}
        </span>
      </div>

      {/* 3. Recharts Area Chart */}
      <div className="w-full h-40 select-none">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={activeColor} stopOpacity={0.35} />
                <stop offset="95%" stopColor={activeColor} stopOpacity={0} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="day"
              tickFormatter={(val) => toPersianDigits(val)}
              tick={{ fontSize: 9, fill: '#777677' }}
              axisLine={false}
              tickLine={false}
              interval={4}
            />

            <YAxis
              domain={isTemp ? [36.0, 37.1] : [35, 75]}
              tickFormatter={(val) => toPersianDigits(val)}
              tick={{ fontSize: 9, fill: '#777677' }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const item = payload[0].payload
                return (
                  <div className="rounded-xl bg-white dark:bg-slate-800 shadow-md border border-slate-200/60 dark:border-white/10 p-2 text-start text-[10px]">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block">
                      {isFa ? `روز ${toPersianDigits(item.day)} چرخه` : `Day ${item.day}`}
                    </span>
                    <span className="font-extrabold mt-0.5 block" style={{ color: activeColor }}>
                      {isTemp
                        ? `${toPersianDecimal(item.temp, 2)}° سانتی‌گراد`
                        : `${toPersianDigits(item.hrv)} میلی‌ثانیه`}
                    </span>
                  </div>
                )
              }}
            />

            <Area
              type="monotone"
              dataKey={isTemp ? 'temp' : 'hrv'}
              stroke={activeColor}
              strokeWidth={2.5}
              fill="url(#metricGradient)"
            />

            {/* Current day dot on chart */}
            <ReferenceDot
              x={day}
              y={isTemp ? currentPoint.temp : currentPoint.hrv}
              r={5}
              fill="#FFFFFF"
              stroke={activeColor}
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* 4. Biological takeaway */}
      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/5 flex items-center gap-1.5 text-[10px] text-[#777677] dark:text-slate-400">
        <Icon name="check" size={13} className="text-emerald-500 shrink-0" />
        <span>
          {isTemp
            ? (isFa
                ? 'جهش ۰٫۳+ تا ۰٫۵+ درجه‌ای دما نشان‌دهنده وقوع تخمک‌گذاری موفق است.'
                : 'Thermal shift confirms post-ovulatory progesterone rise.')
            : (isFa
                ? 'کاهش نسبی HRV در نیمه دوم چرخه طبیعی است؛ ریکاوری عمیق‌تر را در اولویت بگذار.'
                : 'Slight HRV dip in luteal phase is normal; focus on hydration & recovery.')}
        </span>
      </div>
    </div>
  )
}
