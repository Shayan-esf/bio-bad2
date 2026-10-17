import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { TRAINER_KPI_STATS } from '../../../lib/trainer/trainer-defaults.js'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

/**
 * CoachKpiRibbon — Ever Health Luminescent Telemetry Ribbon
 * High-precision coaching retention & KPI hub with atmospheric glows,
 * CardIcon squircles, native Persian typography, and micro-interactions.
 */
export default function CoachKpiRibbon({ stats = TRAINER_KPI_STATS }) {
  const activeStats = stats || TRAINER_KPI_STATS

  const cards = [
    {
      id: 'active_trainees',
      label: 'شاگردان فعال و تحت‌نظر',
      value: toPersianDigits(activeStats.activeTrainees),
      unit: 'نفر',
      sub: `${toPersianDigits(activeStats.vipPrivateTrainees)} خصوصی VIP • ${toPersianDigits(activeStats.semiPrivateTrainees)} نیمه‌خصوصی`,
      icon: 'users',
      tone: 'amber',
      accentColor: 'var(--amber, #f59e0b)',
      trend: '+۱۲٪ این ماه',
      trendType: 'positive',
    },
    {
      id: 'retention',
      label: 'نرخ ماندگاری و وفاداری',
      value: `${toPersianDigits(activeStats.retentionRatePct)}٪`,
      unit: '',
      sub: 'شاخص وفاداری و استمرار عالی',
      icon: 'shield',
      tone: 'mint',
      accentColor: 'var(--green, #10b981)',
      trend: '+۴.۲٪ عالی',
      trendType: 'positive',
    },
    {
      id: 'churn_rate',
      label: 'ریزش و هشدار انصراف',
      value: `${toPersianDigits(activeStats.churnRatePct)}٪`,
      unit: '',
      sub: `${toPersianDigits(activeStats.atRiskTraineesCount)} شاگرد در خطر ترک (>۷ روز)`,
      icon: 'warning',
      tone: 'rose',
      accentColor: 'var(--red, #ef4444)',
      trend: '-۱.۵٪ بهبود',
      trendType: 'positive_inverse',
    },
    {
      id: 'classes',
      label: 'سانس‌های کلاسی امروز',
      value: toPersianDigits(activeStats.todayClasses || activeStats.todayClassesCount || 3),
      unit: 'کلاس',
      sub: '۲ سالن بدنسازی و کراس‌فیت',
      icon: 'dumbbell',
      tone: 'blue',
      accentColor: 'var(--teal, #0284c7)',
      trend: 'ظرفیت تکمیل',
      trendType: 'neutral',
    },
    {
      id: 'renewals',
      label: 'نیازمند تمدید و بازبینی',
      value: toPersianDigits(activeStats.pendingPlanUpdates || activeStats.pendingRenewalsCount || 4),
      unit: 'پرونده',
      sub: 'پایان سهمیه جلسات یا دوره',
      icon: 'clock',
      tone: 'peach',
      accentColor: '#f97316',
      trend: 'اقدام فوری',
      trendType: 'warning',
    },
    {
      id: 'adherence',
      label: 'پایبندی و ثبت تمرین',
      value: `${toPersianDigits(activeStats.adherenceRate || activeStats.averageAdherencePct || 89)}٪`,
      unit: '',
      sub: `${toPersianDigits(activeStats.weeklyCheckIns || activeStats.weeklyCheckinsCompleted || 38)} چک‌این ورزشی هفتگی`,
      icon: 'checkCircle',
      tone: 'purple',
      accentColor: '#8b5cf6',
      trend: '+۸٪ صعودی',
      trendType: 'positive',
    },
  ]

  return (
    <section className="space-y-3 mb-6" aria-label="خلاصه شاخص‌های عملکرد مربی">
      {/* 1. Ribbon Header with Live Telemetry Pulse & Total Sessions Badge */}
      <div className="flex items-center justify-between px-1 flex-wrap gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
            <span className="absolute w-4 h-4 rounded-full bg-emerald-500/35 animate-ping pointer-events-none" />
          </div>
          <div className="flex items-center gap-2">
            <h2 className="text-xs sm:text-sm font-black text-[var(--label)] m-0 tracking-tight">
              داشبورد تحلیلی و مانیتورینگ عملکرد مربی
            </h2>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              همگام‌سازی زنده
            </span>
          </div>
        </div>

        {/* Total Sessions In Rotation Badge */}
        <div className="flex items-center gap-2 text-xs">
          <div className="px-3 py-1 rounded-xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center gap-2 font-bold text-[var(--label-2)]">
            <span className="text-[11px] text-[var(--label-3)]">کل جلسات در گردش:</span>
            <span className="font-extrabold text-[var(--label)] text-xs tabular-nums">
              {toPersianDigits(activeStats.totalSessionsRemaining || 142)} جلسه
            </span>
          </div>
        </div>
      </div>

      {/* 2. Responsive Telemetry Metric Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3">
        {cards.map(card => {
          const isWarning = card.trendType === 'warning'
          const isPositive = card.trendType === 'positive' || card.trendType === 'positive_inverse'

          return (
            <motion.div
              key={card.id}
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              className="relative overflow-hidden rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between transition-all bg-[var(--surface)] border border-[var(--sep)] shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_22px_rgba(0,0,0,0.06)] hover:border-[var(--sep-2)]"
              style={{
                backgroundImage: `radial-gradient(circle at 100% 0%, color-mix(in srgb, ${card.accentColor} 8%, transparent) 0%, transparent 70%)`,
              }}
            >
              {/* Top Row: Squircle CardIcon + Refined Trend Chip */}
              <div className="flex items-center justify-between gap-1 mb-2.5">
                <CardIcon
                  name={card.icon}
                  tone={card.tone}
                  size="sm"
                />

                <span
                  className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 border shrink-0 ${
                    isWarning
                      ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/25'
                      : isPositive
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                      : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                  }`}
                >
                  {isPositive && <Icon name="trendingUp" size={10} />}
                  {isWarning && <Icon name="warning" size={10} />}
                  <span>{card.trend}</span>
                </span>
              </div>

              {/* Middle: Label & Hero Metric */}
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-[var(--label-2)] leading-snug line-clamp-1 block" title={card.label}>
                  {card.label}
                </span>

                <div className="mt-1.5 flex items-baseline gap-1" dir="rtl">
                  <span className="text-[22px] sm:text-[24px] font-black tabular-nums tracking-tight text-[var(--label)] leading-none">
                    {card.value}
                  </span>
                  {card.unit && (
                    <span className="text-[11px] font-bold text-[var(--label-3)]">
                      {card.unit}
                    </span>
                  )}
                </div>

                {/* Bottom Context / Subtitle */}
                <p className="text-[10px] font-medium text-[var(--label-3)] mt-2 pt-1.5 border-t border-[var(--sep)] line-clamp-1 leading-tight m-0" title={card.sub}>
                  {card.sub}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
