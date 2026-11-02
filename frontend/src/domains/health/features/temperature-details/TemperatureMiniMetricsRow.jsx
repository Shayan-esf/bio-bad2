import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function TemperatureMiniMetricsRow({
  baselineDiff = 0.05,
  nightAvg = 0.28,
  dayAvg = -0.05
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const metrics = [
    {
      id: 'range',
      title: isFa ? 'نسبت به بازه شما' : 'vs Typical Range',
      value: baselineDiff != null
        ? `${baselineDiff > 0 ? '+' : ''}${toPersianDigits(baselineDiff.toFixed(2))}`
        : '--',
      unit: '°C',
      icon: 'sliders',
      tone: 'peach',
      cardStyle: 'bg-white dark:bg-slate-900 border-amber-500/25 dark:border-amber-400/20 bg-gradient-to-b from-amber-500/[0.07] to-transparent shadow-xs'
    },
    {
      id: 'night',
      title: isFa ? 'میانگین شب' : 'Nightly Mean',
      value: nightAvg != null
        ? `${nightAvg > 0 ? '+' : ''}${toPersianDigits(nightAvg.toFixed(2))}`
        : '--',
      unit: '°C',
      icon: 'moon',
      tone: 'purple',
      cardStyle: 'bg-white dark:bg-slate-900 border-purple-500/25 dark:border-purple-400/20 bg-gradient-to-b from-purple-500/[0.07] to-transparent shadow-xs'
    },
    {
      id: 'day',
      title: isFa ? 'میانگین روز' : 'Daytime Mean',
      value: dayAvg != null
        ? `${dayAvg > 0 ? '+' : ''}${toPersianDigits(dayAvg.toFixed(2))}`
        : '--',
      unit: '°C',
      icon: 'today',
      tone: 'amber',
      cardStyle: 'bg-white dark:bg-slate-900 border-orange-500/25 dark:border-orange-400/20 bg-gradient-to-b from-orange-500/[0.07] to-transparent shadow-xs'
    }
  ]

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full">
      {metrics.map(m => (
        <div
          key={m.id}
          className={`relative overflow-hidden rounded-2xl p-3 border ${m.cardStyle} flex flex-col justify-between transition-transform active:scale-[0.98] text-start`}
        >
          <div className="flex items-center justify-between mb-2 relative z-10">
            <CardIcon name={m.icon} tone={m.tone} size="sm" />
            <span className="text-[10.5px] font-bold text-slate-400 dark:text-slate-500 font-mono">
              {m.unit}
            </span>
          </div>

          <div className="relative z-10">
            <div className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 truncate mb-0.5">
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
