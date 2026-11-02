import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function FatBurnMiniMetricsRow({ data }) {
  const isFa = baseLang(getLang()) === 'fa'
  const hasData = data?.hasData
  const z2Mins = data?.fatBurnMinutes || 0
  const aerobicCalories = data?.totalFatCalories || Math.round(z2Mins * 5.2)

  const metrics = [
    {
      id: 'z2Time',
      title: isFa ? 'زمان زون ۲' : 'Zone 2 Time',
      value: hasData ? toPersianDigits(z2Mins) : '--',
      unit: isFa ? 'دقیقه' : 'min',
      icon: 'stopwatch',
      toneColor: 'text-emerald-500 bg-emerald-500/10'
    },
    {
      id: 'targetBpm',
      title: isFa ? 'محدوده بهینه' : 'Target Zone',
      value: isFa ? `${toPersianDigits(110)}-${toPersianDigits(135)}` : '110-135',
      unit: 'BPM',
      icon: 'heartPulse',
      toneColor: 'text-teal-500 bg-teal-500/10'
    },
    {
      id: 'aerobicCal',
      title: isFa ? 'کالری هوازی' : 'Aerobic Energy',
      value: hasData ? toPersianDigits(aerobicCalories) : '--',
      unit: 'kcal',
      icon: 'flame',
      toneColor: 'text-orange-500 bg-orange-500/10'
    }
  ]

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full">
      {metrics.map(m => (
        <div
          key={m.id}
          className="bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-200/70 dark:border-white/10 shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${m.toneColor}`}>
              <Icon name={m.icon} size={14} />
            </div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
              {m.unit}
            </span>
          </div>

          <div>
            <div className="text-[10.5px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate mb-0.5">
              {m.title}
            </div>
            <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {m.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
