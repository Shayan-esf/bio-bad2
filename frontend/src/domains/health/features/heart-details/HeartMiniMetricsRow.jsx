import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function HeartMiniMetricsRow({
  maxBpm = 105,
  avgBpm = 78,
  minBpm = 62,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const items = [
    {
      id: 'max',
      title: isFa ? 'بیشترین امروز' : 'Max Today',
      subtitle: isFa ? 'اوج توان روزانه' : 'Daily Peak',
      value: maxBpm,
      icon: 'flame',
      gradientCard: 'from-rose-500/15 via-rose-500/5 to-transparent border-rose-500/25 dark:border-rose-500/35 hover:border-rose-500/40',
      badgeBg: 'bg-gradient-to-tr from-rose-600 to-rose-500 text-white shadow-xs shadow-rose-500/30',
      glowBg: 'from-rose-500 to-orange-500',
    },
    {
      id: 'avg',
      title: isFa ? 'میانگین امروز' : 'Avg Today',
      subtitle: isFa ? 'تعادل پایش ۲۴س' : '24h Balanced',
      value: avgBpm,
      icon: 'heart',
      gradientCard: 'from-purple-500/15 via-purple-500/5 to-transparent border-purple-500/25 dark:border-purple-500/35 hover:border-purple-500/40',
      badgeBg: 'bg-gradient-to-tr from-purple-600 to-purple-500 text-white shadow-xs shadow-purple-500/30',
      glowBg: 'from-purple-500 to-indigo-500',
    },
    {
      id: 'min',
      title: isFa ? 'کمترین امروز' : 'Min Today',
      subtitle: isFa ? 'ریکاوری خواب' : 'Sleep Recovery',
      value: minBpm,
      icon: 'moon',
      gradientCard: 'from-cyan-500/15 via-blue-500/5 to-transparent border-cyan-500/25 dark:border-cyan-500/35 hover:border-cyan-500/40',
      badgeBg: 'bg-gradient-to-tr from-cyan-600 to-blue-500 text-white shadow-xs shadow-cyan-500/30',
      glowBg: 'from-cyan-500 to-blue-500',
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
      {items.map(item => (
        <div
          key={item.id}
          className={`relative p-3 sm:p-3.5 rounded-2xl bg-gradient-to-br ${item.gradientCard} bg-[var(--surface-card)] border shadow-xs flex flex-col justify-between text-start overflow-hidden transition-all duration-200 hover:scale-[1.015] active:scale-[0.99] select-none`}
        >
          {/* Subtle Ambient Glow Orb */}
          <div
            className={`pointer-events-none absolute -top-8 -right-8 w-20 h-20 rounded-full blur-2xl opacity-40 dark:opacity-30 bg-gradient-to-br ${item.glowBg}`}
            aria-hidden="true"
          />

          {/* Header Row: Icon Badge + Subtitle Tag */}
          <div className="flex items-center justify-between gap-1.5 relative z-10">
            <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 ${item.badgeBg}`}>
              <Icon name={item.icon} size={15} />
            </span>
            <span className="text-[9px] sm:text-[9.5px] font-bold text-[var(--label-3)] truncate hidden xs:inline-block">
              {item.subtitle}
            </span>
          </div>

          {/* Value Row */}
          <div className="mt-2.5 relative z-10">
            <div className="text-[10.5px] sm:text-[11px] text-[var(--label-2)] truncate font-semibold">
              {item.title}
            </div>
            <div className="flex items-baseline gap-1 mt-0.5" dir="ltr">
              <span className="text-xl sm:text-2xl font-black text-[var(--label)] font-mono leading-tight tracking-tight">
                {item.value != null ? toPersianDigits(item.value) : '--'}
              </span>
              <span className="text-[10px] sm:text-[10.5px] font-bold text-[var(--label-2)] uppercase">
                bpm
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
