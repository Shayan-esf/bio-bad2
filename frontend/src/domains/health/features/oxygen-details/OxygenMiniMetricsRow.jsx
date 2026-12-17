import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import '@shared/ui/card-header.css'

export default function OxygenMiniMetricsRow({
  durationUnder90 = 0,
  dropsCount = 0,
  minToday = 93
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const metrics = [
    {
      id: 'duration',
      title: isFa ? 'زیر ۹۰٪' : '< 90%',
      value: durationUnder90 != null
        ? (durationUnder90 > 0
          ? (isFa ? `${toPersianDigits(durationUnder90)} دقیقه` : `${durationUnder90} min`)
          : (isFa ? '۰ دقیقه' : '0 min'))
        : '--',
      icon: 'clock',
      tone: 'amber',
      cardSurface:
        'bg-gradient-to-br from-amber-500/[0.08] via-white to-white dark:from-amber-500/15 dark:via-slate-900 dark:to-slate-900 border-amber-200/70 dark:border-amber-500/20',
      valueColor: durationUnder90 > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--label)]'
    },
    {
      id: 'drops',
      title: isFa ? 'دفعات افت' : 'Drops',
      value: dropsCount != null
        ? (dropsCount > 0
          ? (isFa ? `${toPersianDigits(dropsCount)} بار` : `${dropsCount} times`)
          : (isFa ? 'بدون افت' : 'None'))
        : '--',
      icon: 'trendingDown',
      tone: 'rose',
      cardSurface:
        'bg-gradient-to-br from-rose-500/[0.08] via-white to-white dark:from-rose-500/15 dark:via-slate-900 dark:to-slate-900 border-rose-200/70 dark:border-rose-500/20',
      valueColor: dropsCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--label)]'
    },
    {
      id: 'min',
      title: isFa ? 'کمترین' : 'Min',
      value: minToday != null
        ? `${toPersianDigits(minToday)}٪`
        : '--',
      icon: 'drop',
      tone: 'cyan',
      cardSurface:
        'bg-gradient-to-br from-cyan-500/[0.08] via-white to-white dark:from-cyan-500/15 dark:via-slate-900 dark:to-slate-900 border-cyan-200/70 dark:border-cyan-500/20',
      valueColor: 'text-cyan-600 dark:text-cyan-400'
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
            <span className="text-[12px] font-extrabold text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {m.title}
            </span>
          </div>

          <div className={`mt-3 text-[16px] sm:text-[18px] font-black leading-none tracking-tight ${m.valueColor}`}>
            {m.value}
          </div>
        </div>
      ))}
    </div>
  )
}
