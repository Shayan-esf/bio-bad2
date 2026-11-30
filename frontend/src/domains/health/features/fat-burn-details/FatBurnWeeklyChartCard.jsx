import { useMemo, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricBarChart } from '@shared/ui/charts/index.js'

export default function FatBurnWeeklyChartCard({ weekly = [], hasData = true }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedDayId, setSelectedDayId] = useState(null)
  const targetDailyMinutes = 45

  const totalWeeklyMinutes = weekly.reduce((sum, d) => sum + (d.fatBurnMinutes || 0), 0)

  const chartItems = useMemo(() => {
    return weekly.map((d, i) => {
      const isTargetMet = (d.fatBurnMinutes || 0) >= targetDailyMinutes
      return {
        id: `fat-burn-day-${i}`,
        value: d.fatBurnMinutes || 0,
        label: isFa ? d.dayFa.slice(0, 2) : d.dayEn,
        color: isTargetMet ? '#10B981' : '#14B8A6'
      }
    })
  }, [weekly, isFa])

  return (
    <div className="card p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
            {isFa ? 'روند هفتگی پایبندی به زون ۲' : 'Weekly Zone 2 Aerobic Adherence'}
          </h4>
          <span className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500">
            {isFa ? 'هدف بهداشت جهانی: حداقل ۱۵۰ دقیقه در هفته در زون ۲' : 'Target: 150+ min weekly in Zone 2 aerobic base'}
          </span>
        </div>
        <div className="text-end">
          <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
            {hasData ? toPersianDigits(totalWeeklyMinutes) : '--'}{' '}
            <span className="text-[10px] font-normal">{isFa ? 'دقیقه/هفته' : 'min/wk'}</span>
          </span>
        </div>
      </div>

      {/* Unified Biometric Bar Chart */}
      {!hasData || chartItems.length === 0 ? (
        <div className="h-36 rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {isFa ? 'داده فعالیت برای این هفته ثبت نشده است' : 'No activity logged for this week'}
          </span>
          <span className="text-[10px] text-slate-400 mt-1">
            {isFa ? 'با ساعت هوشمند به ثبت دقایق هوازی بپردازید' : 'Log aerobic workouts with your smartwatch'}
          </span>
        </div>
      ) : (
        <BiometricBarChart
          items={isFa ? [...chartItems].reverse() : chartItems}
          maxScale={60}
          minScale={0}
          guidelines={[
            { value: 60, label: '۶۰' },
            { value: 45, label: '۴۵', dashed: true, color: '#10B981' },
            { value: 30, label: '۳۰' },
            { value: 0, label: '۰' }
          ]}
          selectedId={selectedDayId}
          onSelect={(item) => setSelectedDayId(item.id)}
          barWidth={18}
          unit={isFa ? 'دقیقه' : 'min'}
          height={150}
        />
      )}

      {/* Footer Summary */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <Icon name="check" size={13} className="text-emerald-500" />
          <span>{isFa ? 'مجموع دقایق زون ۲ این هفته:' : 'Weekly Zone 2 Total:'}</span>
        </span>
        <span className="font-bold text-slate-800 dark:text-slate-200">
          {hasData ? `${toPersianDigits(totalWeeklyMinutes)} ${isFa ? 'دقیقه (هدف ۱۵۰ دقیقه)' : 'min (150 min goal)'}` : '--'}
        </span>
      </div>
    </div>
  )
}
