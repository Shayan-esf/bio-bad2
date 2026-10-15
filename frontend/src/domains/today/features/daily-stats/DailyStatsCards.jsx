import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import TodayWeightCard from './TodayWeightCard.jsx'

// Biometric Metric Tile with material glass gradient, glowing icon squircle, and Ever Health styling
function MetricTile({ tone, icon, badge, value, unit, label, sub }) {
  const isBlue = tone === 'blue'

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all shadow-xs border ${
        isBlue
          ? 'bg-gradient-to-br from-blue-500/[0.09] via-[var(--surface)] to-[var(--surface)] border-blue-500/25 dark:border-blue-400/20'
          : 'bg-gradient-to-br from-emerald-500/[0.09] via-[var(--surface)] to-[var(--surface)] border-emerald-500/25 dark:border-emerald-400/20'
      }`}
    >
      {/* Top Header: Glowing Gradient Icon Squircle & Pill Badge */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`flex-none flex items-center justify-center rounded-xl shadow-2xs text-white ${
            isBlue
              ? 'bg-gradient-to-tr from-blue-600 to-indigo-500'
              : 'bg-gradient-to-tr from-emerald-600 to-teal-500'
          }`}
          style={{ width: 36, height: 36 }}
        >
          <Icon name={icon} style={{ fontSize: 16 }} />
        </span>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold border ${
            isBlue
              ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
          }`}
        >
          {badge}
        </span>
      </div>

      {/* Hero Value, Unit & Labels */}
      <div>
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-[25px] font-black tabular-nums tracking-tight text-[var(--label)] leading-none">
            {value}
          </span>
          <span className="text-xs font-bold text-[var(--label-2)]">
            {unit}
          </span>
        </div>
        <p className="mt-1.5 text-xs font-black text-[var(--label)] truncate leading-tight">{label}</p>
        {sub && <p className="text-[10.5px] font-medium text-[var(--label-3)] mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  )
}

export default function DailyStatsCards({ S, nav, thisWeekStats, bwPoints, bw, delta }) {
  const isFa = baseLang(getLang()) === 'fa'
  const setsCount = thisWeekStats?.sets || 0
  const volCount = Math.round(thisWeekStats?.volume || 0)

  return (
    <div className="flex flex-col gap-3.5 mb-4">
      {/* 2-Column Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <MetricTile
          tone="blue"
          icon="dumbbell"
          badge={isFa ? 'این هفته' : t('This week')}
          value={isFa ? toPersianDigits(setsCount) : setsCount}
          unit={isFa ? 'ست' : t('sets')}
          label={isFa ? 'ست‌های تمرین‌شده' : t('Sets completed')}
          sub={isFa ? 'مجموع ست‌های ثبت‌شده' : t('Total logged sets')}
        />
        <MetricTile
          tone="green"
          icon="flame"
          badge={isFa ? 'تناژ کل' : t('Volume')}
          value={isFa ? toPersianDigits(volCount > 0 ? volCount.toLocaleString('fa-IR') : '۰') : (volCount > 0 ? volCount.toLocaleString() : '0')}
          unit={S?.unit || 'kg'}
          label={isFa ? 'حجم تمرینی هفته' : t('Weekly volume')}
          sub={isFa ? 'کل تناژ جابه‌جاشده' : t('Total weight lifted')}
        />
      </div>

      {/* Today Bodyweight & Goal Biometrics Card (synced with stats trend and goal tracking) */}
      <TodayWeightCard S={S} nav={nav} />
    </div>
  )
}
