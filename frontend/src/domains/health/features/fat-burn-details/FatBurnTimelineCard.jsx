import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { BiometricTimelineChart, ChartLegend } from '@shared/ui/charts/index.js'
import { buildWindowTicks, formatClockHour } from '../../lib/sample-clock-window.js'

export default function FatBurnTimelineCard({ timeline = [], clockWindow = null, hasData = true }) {
  const isFa = baseLang(getLang()) === 'fa'

  const chartData = useMemo(() => {
    const slotHours = clockWindow ? clockWindow.dataHours : 6
    return timeline.map((p, i) => {
      const hour = timeline.length > 1 ? (i / (timeline.length - 1)) * slotHours : 0
      const time = clockWindow
        ? formatClockHour(clockWindow.startHour + hour, { persian: false })
        : p.time
      return {
        value: p.bpm || p.fatBurnGramsPerHour || 70,
        time,
        persianTime: toPersianDigits(time),
        ...(clockWindow ? { hour } : {})
      }
    })
  }, [timeline, clockWindow])

  const legendItems = [
    { label: isFa ? 'آستانه ورود به زون ۲ (۱۱۰ BPM)' : 'Zone 2 Threshold (110 BPM)', color: '#10B981', type: 'dashed' },
    { label: isFa ? `نوسان ضربان ${clockWindow ? '۳' : '۶'} ساعته (BPM)` : `${clockWindow ? '3' : '6'}-Hour Heart Rate (BPM)`, color: '#06B6D4', type: 'line' }
  ]

  const xTicks = buildWindowTicks(clockWindow) || ['۰۰:۰۰', '۰۱:۰۰', '۰۲:۰۰', '۰۳:۰۰', '۰۴:۰۰', '۰۵:۰۰', '۰۶:۰۰']

  return (
    <div className="card p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
            {isFa
              ? (clockWindow ? 'منحنی ۳ ساعته ضربان و ورود به زون ۲' : 'منحنی ۶ ساعته ضربان و ورود به زون ۲')
              : (clockWindow ? '3-Hour Heart Rate & Zone 2 Pacing' : '6-Hour Heart Rate & Zone 2 Pacing')}
          </h4>
          <span className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500">
            {isFa ? 'پایش پیوسته ضربان قلب با نمایش آستانه چربی‌سوزی بهینه (۱۱۰ تا ۱۳۵ BPM)' : 'Continuous heart rate tracking with Zone 2 aerobic threshold'}
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
          BPM
        </span>
      </div>

      {!hasData || chartData.length === 0 ? (
        <div className="h-[155px] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {isFa ? 'داده ضربان قلب برای ثبت منحنی ۶ ساعته کافی نیست' : 'Insufficient heart rate telemetry'}
          </span>
          <span className="text-[10px] text-slate-400 mt-1">
            {isFa ? 'ساعت هوشمند را متصل کنید تا نمودار لحظه‌ای ترسیم شود' : 'Sync smartwatch to stream continuous heart rate'}
          </span>
        </div>
      ) : (
        <>
          <BiometricTimelineChart
            data={chartData}
            minVal={50}
            maxVal={150}
            guidelines={[
              { value: 135, label: '۱۳۵' },
              { value: 110, label: '۱۱۰', dashed: true, color: '#10B981' },
              { value: 80, label: '۸۰' },
              { value: 60, label: '۶۰' }
            ]}
            baseline={{ value: 110, label: '۱۱۰ BPM', dashed: true, color: '#10B981' }}
            lineColor="#06B6D4"
            gradientId="fatBurnTimelineGradient"
            xTicks={xTicks}
            height={155}
            unit=" BPM"
            scrollable={true}
            minWidth={580}
            xDomain={clockWindow ? { start: 0, end: clockWindow.spanHours } : null}
          />
          <ChartLegend items={legendItems} className="mt-2" />
        </>
      )}
    </div>
  )
}
