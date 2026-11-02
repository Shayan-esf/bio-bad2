import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * Replicates Flutter's _OxygenMiniMetrics with vibrant glassmorphic gradients
 * 3 compact cards with soft radial ambient glow, glass borders, and distinct thematic gradients.
 */
export default function OxygenMiniMetricsRow({
  durationUnder90 = 0,
  dropsCount = 0,
  minToday = 93
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const metrics = [
    {
      id: 'duration',
      title: isFa ? 'کمتر از ۹۰٪ امروز' : '< 90% Today',
      value: durationUnder90 != null
        ? (durationUnder90 > 0
          ? (isFa ? `${toPersianDigits(durationUnder90)} دقیقه` : `${durationUnder90} min`)
          : (isFa ? '۰ دقیقه' : '0 min'))
        : '--',
      icon: 'clock',
      gradient: 'from-amber-500/12 via-amber-500/[0.04] to-white dark:from-amber-500/20 dark:via-slate-900/95 dark:to-slate-900',
      border: 'border-amber-500/25 dark:border-amber-500/20',
      glow: 'bg-amber-400/30 dark:bg-amber-500/20',
      iconBg: 'bg-amber-500/15 dark:bg-amber-500/25 text-amber-600 dark:text-amber-400 border border-amber-500/25',
      valueColor: durationUnder90 > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-[#0A090A] dark:text-white'
    },
    {
      id: 'drops',
      title: isFa ? 'دفعات کاهش امروز' : 'Today Drops',
      value: dropsCount != null
        ? (dropsCount > 0
          ? (isFa ? `${toPersianDigits(dropsCount)} بار` : `${dropsCount} times`)
          : (isFa ? 'بدون افت' : 'None'))
        : '--',
      icon: 'trendingDown',
      gradient: 'from-rose-500/12 via-rose-500/[0.04] to-white dark:from-rose-500/20 dark:via-slate-900/95 dark:to-slate-900',
      border: 'border-rose-500/25 dark:border-rose-500/20',
      glow: 'bg-rose-400/30 dark:bg-rose-500/20',
      iconBg: 'bg-rose-500/15 dark:bg-rose-500/25 text-rose-600 dark:text-rose-400 border border-rose-500/25',
      valueColor: dropsCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[#0A090A] dark:text-white'
    },
    {
      id: 'min',
      title: isFa ? 'کمترین امروز' : 'Today Minimum',
      value: minToday != null
        ? `${toPersianDigits(minToday)}٪`
        : '--',
      icon: 'arrowDown',
      gradient: 'from-cyan-500/15 via-sky-500/[0.04] to-white dark:from-cyan-500/20 dark:via-slate-900/95 dark:to-slate-900',
      border: 'border-cyan-500/25 dark:border-cyan-500/20',
      glow: 'bg-cyan-400/30 dark:bg-cyan-500/20',
      iconBg: 'bg-cyan-500/15 dark:bg-cyan-500/25 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25',
      valueColor: 'text-cyan-600 dark:text-cyan-400'
    }
  ]

  return (
    <div dir="rtl" className="grid grid-cols-3 gap-2 text-right">
      {metrics.map(m => (
        <div
          key={m.id}
          className={`relative overflow-hidden h-[86px] p-2.5 pb-2 rounded-[18px] bg-gradient-to-br ${m.gradient} border ${m.border} shadow-[0_2px_14px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)] flex flex-col justify-between items-start transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] select-none`}
        >
          {/* Ambient Glow Corner */}
          <div
            className={`pointer-events-none absolute -top-4 -start-4 w-12 h-12 rounded-full blur-md opacity-60 ${m.glow}`}
            aria-hidden="true"
          />

          {/* Top Row: Icon badge */}
          <div className="w-full flex items-center justify-between relative z-10">
            <div className={`w-7 h-7 rounded-xl ${m.iconBg} flex items-center justify-center shrink-0 shadow-xs`}>
              <Icon name={m.icon} size={13} />
            </div>
          </div>

          {/* Bottom Titles & Value */}
          <div className="w-full relative z-10 text-right">
            <div className="text-[9.5px] font-medium text-[#777677] dark:text-slate-400 truncate w-full">
              {m.title}
            </div>
            <div className={`text-[12px] font-black ${m.valueColor} truncate w-full mt-0.5 font-mono leading-tight`}>
              {m.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
