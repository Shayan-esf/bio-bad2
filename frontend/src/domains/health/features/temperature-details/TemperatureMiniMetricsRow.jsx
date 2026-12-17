import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import '@shared/ui/card-header.css'

export default function TemperatureMiniMetricsRow({
  baselineDiff = 0.05,
  nightAvg = 0.28,
  dayAvg = -0.05
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const metrics = [
    {
      id: 'range',
      title: isFa ? 'پایه' : 'Baseline',
      value: baselineDiff != null
        ? `${baselineDiff > 0 ? '+' : ''}${toPersianDigits(baselineDiff.toFixed(2))}`
        : '--',
      unit: '°C',
      icon: 'sliders',
      tone: 'peach',
      cardSurface:
        'bg-gradient-to-br from-orange-500/[0.08] via-white to-white dark:from-orange-500/15 dark:via-slate-900 dark:to-slate-900 border-orange-200/70 dark:border-orange-500/20',
    },
    {
      id: 'night',
      title: isFa ? 'شب' : 'Night',
      value: nightAvg != null
        ? `${nightAvg > 0 ? '+' : ''}${toPersianDigits(nightAvg.toFixed(2))}`
        : '--',
      unit: '°C',
      icon: 'moon',
      tone: 'purple',
      cardSurface:
        'bg-gradient-to-br from-purple-500/[0.08] via-white to-white dark:from-purple-500/15 dark:via-slate-900 dark:to-slate-900 border-purple-200/70 dark:border-purple-500/20',
    },
    {
      id: 'day',
      title: isFa ? 'روز' : 'Day',
      value: dayAvg != null
        ? `${dayAvg > 0 ? '+' : ''}${toPersianDigits(dayAvg.toFixed(2))}`
        : '--',
      unit: '°C',
      icon: 'today',
      tone: 'amber',
      cardSurface:
        'bg-gradient-to-br from-amber-500/[0.08] via-white to-white dark:from-amber-500/15 dark:via-slate-900 dark:to-slate-900 border-amber-200/70 dark:border-amber-500/20',
    }
  ]

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {metrics.map(m => (
        <div
          key={m.id}
          data-tone={m.tone}
          className={`card-header-core mb-0! relative overflow-hidden p-3.5 rounded-3xl border shadow-xs flex flex-col items-stretch justify-between text-start select-none ${m.cardSurface}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="card-header-squircle card-header-squircle--sm" aria-hidden="true">
              <IllustratedIcon name={m.icon} className="card-header-glyph" />
            </span>
            <span className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {m.title}
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-[20px] sm:text-[22px] font-black text-[var(--label)] leading-none tracking-tight tabular-nums" dir="ltr">
              {m.value}
            </span>
            <span className="text-[10.5px] font-semibold text-slate-400 dark:text-slate-500">
              {m.unit}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
