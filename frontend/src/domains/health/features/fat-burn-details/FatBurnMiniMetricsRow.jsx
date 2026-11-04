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
      badge: 'from-emerald-500 to-teal-400 shadow-emerald-500/25',
      glow: 'from-emerald-500 to-teal-400',
      accent: 'text-emerald-600 dark:text-emerald-400'
    },
    {
      id: 'targetBpm',
      title: isFa ? 'محدوده بهینه' : 'Target Zone',
      value: isFa ? `${toPersianDigits(110)}-${toPersianDigits(135)}` : '110-135',
      unit: 'BPM',
      icon: 'heartPulse',
      badge: 'from-teal-500 to-cyan-400 shadow-teal-500/25',
      glow: 'from-teal-500 to-cyan-400',
      accent: 'text-teal-600 dark:text-teal-400'
    },
    {
      id: 'aerobicCal',
      title: isFa ? 'کالری هوازی' : 'Aerobic Energy',
      value: hasData ? toPersianDigits(aerobicCalories) : '--',
      unit: 'kcal',
      icon: 'flame',
      badge: 'from-orange-500 to-amber-400 shadow-orange-500/25',
      glow: 'from-orange-500 to-amber-400',
      accent: 'text-orange-600 dark:text-orange-400'
    }
  ]

  return (
    <div className="grid grid-cols-3 gap-2 w-full">
      {metrics.map(m => (
        <div
          key={m.id}
          className="relative overflow-hidden rounded-2xl p-2.5 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start select-none"
        >
          {/* Accent glow behind the icon */}
          <div
            className={`pointer-events-none absolute -top-7 -end-7 w-16 h-16 rounded-full blur-2xl opacity-25 dark:opacity-20 bg-gradient-to-br ${m.glow}`}
            aria-hidden="true"
          />

          <div className="flex items-center gap-1.5 relative z-10">
            <span className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center text-white bg-gradient-to-tr ${m.badge} shadow-xs`}>
              <Icon name={m.icon} size={13} />
            </span>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              {m.title}
            </span>
          </div>

          <div className="flex items-baseline gap-1 mt-1.5 relative z-10">
            <span className={`text-base sm:text-lg font-black leading-none tracking-tight ${m.accent}`}>
              {m.value}
            </span>
            <span className="text-[9.5px] font-bold text-slate-400 dark:text-slate-500 uppercase">
              {m.unit}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
