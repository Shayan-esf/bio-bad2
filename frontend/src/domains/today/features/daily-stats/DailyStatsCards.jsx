import { motion } from 'framer-motion'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import TodayWeightCard from './TodayWeightCard.jsx'

// Biometric Metric Tile with refined visual hierarchy, clean priority, and cohesive glass styling
function MetricTile({ tone, icon, badge, value, unit, label, sub }) {
  const isBlue = tone === 'blue'

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`relative overflow-hidden rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between transition-all shadow-xs border ${
        isBlue
          ? 'bg-gradient-to-br from-blue-500/[0.08] via-[var(--surface)] to-[var(--surface)] border-blue-500/20 dark:border-blue-400/20'
          : 'bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface)] to-[var(--surface)] border-emerald-500/20 dark:border-emerald-400/20'
      }`}
    >
      {/* 1. Header: Soft Icon Squircle & Context Badge */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <CardIcon
          name={icon}
          tone={isBlue ? 'blue' : 'mint'}
          size="sm"
        />

        {badge && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold border ${
              isBlue
                ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      {/* 2. Content: Label -> Big Hero Metric & Unit -> Grounded Subtitle */}
      <div className="flex flex-col">
        <span className="text-[11.5px] font-bold text-[var(--label-2)] leading-none truncate block">
          {label}
        </span>

        <div className="mt-2 flex items-baseline gap-1.5" dir="rtl">
          <span className="text-[26px] sm:text-[28px] font-black tabular-nums tracking-tight text-[var(--label)] leading-none">
            {value}
          </span>
          <span className="text-xs font-bold text-[var(--label-2)]">
            {unit}
          </span>
        </div>

        {sub && (
          <p className="text-[10.5px] font-medium text-[var(--label-3)] mt-2.5 pt-2 border-t border-black/5 dark:border-white/5 truncate leading-tight">
            {sub}
          </p>
        )}
      </div>
    </motion.div>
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
          label={isFa ? 'ست‌های تمرین' : t('Sets completed')}
          sub={isFa ? 'مجموع ست‌های ثبت‌شده' : t('Total logged sets')}
        />
        <MetricTile
          tone="green"
          icon="flame"
          badge={isFa ? 'این هفته' : t('This week')}
          value={isFa ? toPersianDigits(volCount > 0 ? volCount.toLocaleString('fa-IR') : '۰') : (volCount > 0 ? volCount.toLocaleString() : '0')}
          unit={S?.unit || 'kg'}
          label={isFa ? 'حجم کل تمرین' : t('Weekly volume')}
          sub={isFa ? 'کل بار جابه‌جاشده' : t('Total weight lifted')}
        />
      </div>

      {/* Today Bodyweight & Goal Biometrics Card (synced with stats trend and goal tracking) */}
      <TodayWeightCard S={S} nav={nav} />
    </div>
  )
}
