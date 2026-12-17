import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import '@shared/ui/card-header.css'

export default function HeartMiniMetricsRow({
  maxBpm = 105,
  avgBpm = 78,
  minBpm = 62,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const items = [
    {
      id: 'max',
      title: isFa ? 'بیشترین' : 'Max',
      value: maxBpm,
      icon: 'trendingUp',
      tone: 'rose',
      cardSurface:
        'bg-gradient-to-br from-rose-500/[0.08] via-white to-white dark:from-rose-500/15 dark:via-slate-900 dark:to-slate-900 border-rose-200/70 dark:border-rose-500/20',
    },
    {
      id: 'avg',
      title: isFa ? 'میانگین' : 'Average',
      value: avgBpm,
      icon: 'heartPulse',
      tone: 'purple',
      cardSurface:
        'bg-gradient-to-br from-purple-500/[0.08] via-white to-white dark:from-purple-500/15 dark:via-slate-900 dark:to-slate-900 border-purple-200/70 dark:border-purple-500/20',
    },
    {
      id: 'min',
      title: isFa ? 'کمترین' : 'Min',
      value: minBpm,
      icon: 'trendingDown',
      tone: 'blue',
      cardSurface:
        'bg-gradient-to-br from-sky-500/[0.08] via-white to-white dark:from-sky-500/15 dark:via-slate-900 dark:to-slate-900 border-sky-200/70 dark:border-sky-500/20',
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {items.map(item => (
        <div
          key={item.id}
          data-tone={item.tone}
          className={`card-header-core mb-0! relative overflow-hidden p-3.5 rounded-3xl border shadow-xs flex flex-col items-stretch justify-between text-start select-none ${item.cardSurface}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="card-header-squircle card-header-squircle--sm" aria-hidden="true">
              <IllustratedIcon name={item.icon} className="card-header-glyph" />
            </span>
            <span className="text-[12px] font-extrabold text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {item.title}
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-[24px] sm:text-[26px] font-black text-[var(--label)] leading-none tracking-tight tabular-nums">
              {item.value != null ? toPersianDigits(item.value) : '--'}
            </span>
            <span className="text-[10.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">
              bpm
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
