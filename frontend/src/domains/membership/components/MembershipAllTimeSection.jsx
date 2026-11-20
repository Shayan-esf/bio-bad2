import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import { formatCurrencyToman } from '../lib/membership-model.js'

export default function MembershipAllTimeSection({
  allTimeStats,
  isFa,
}) {
  return (
    <div className="card p-4 mb-5">
      {/* Header */}
      <div className="flex items-start gap-2.5 mb-4">
        <CardIcon name="figureStrength" tone="purple" size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[var(--label)] m-0 leading-snug">
                {isFa ? 'آمار کل فعالیت و سابقه عضویت' : 'All-Time Activity & Club Tenure'}
              </h3>
              <div className="text-[11px] text-[var(--label-3)] mt-0.5 leading-snug">
                {isFa
                  ? `عضویت از ${formatPersianDateShort(allTimeStats.firstJoinDate)}`
                  : `Member since ${formatPersianDateShort(allTimeStats.firstJoinDate)}`}
              </div>
            </div>
            <span
              className="text-[11px] font-bold text-[var(--purple)] border border-[var(--sep)] rounded-full px-2 py-0.5 shrink-0"
              style={{ background: 'var(--surface-2)' }}
            >
              {isFa
                ? `${toPersianDigits(allTimeStats.totalRenewalsCount)} تمدید`
                : `${allTimeStats.totalRenewalsCount} periods`}
            </span>
          </div>
        </div>
      </div>

      {/* 4 Lifetime Summary Cells */}
      <div className="grid grid-cols-2 gap-2">
        {/* Cell 1: Total Gym Sessions */}
        <div className="rounded-[var(--r-card)] p-3 border border-[var(--sep)]" style={{ background: 'var(--surface-2)' }}>
          <div className="text-[11px] text-[var(--label-3)] mb-1 leading-snug">
            {isFa ? 'کل جلسات باشگاه' : 'Lifetime Sessions'}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-[var(--label)]">
              {toPersianDigits(allTimeStats.allTimeWorkoutsCount)}
            </span>
            <span className="text-[11px] text-[var(--label-3)]">
              {isFa ? 'جلسه' : 'workouts'}
            </span>
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-1">
            {isFa
              ? `در ${toPersianDigits(allTimeStats.distinctMonthsCount || 1)} ماه فعال`
              : `Across ${allTimeStats.distinctMonthsCount || 1} active months`}
          </div>
        </div>

        {/* Cell 2: Tenure Duration */}
        <div className="rounded-[var(--r-card)] p-3 border border-[var(--sep)]" style={{ background: 'var(--surface-2)' }}>
          <div className="text-[11px] text-[var(--label-3)] mb-1 leading-snug">
            {isFa ? 'مدت عضویت' : 'Membership Tenure'}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-[var(--label)]">
              {allTimeStats.tenureMonths >= 1
                ? toPersianDigits(allTimeStats.tenureMonths)
                : toPersianDigits(allTimeStats.tenureDays)}
            </span>
            <span className="text-[11px] text-[var(--label-3)]">
              {allTimeStats.tenureMonths >= 1 ? (isFa ? 'ماه' : 'months') : (isFa ? 'روز' : 'days')}
            </span>
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-1">
            {isFa
              ? `معادل ${toPersianDigits(allTimeStats.tenureDays)} روز`
              : `${allTimeStats.tenureDays} days total`}
          </div>
        </div>

        {/* Cell 3: Monthly Workout Frequency */}
        <div className="rounded-[var(--r-card)] p-3 border border-[var(--sep)]" style={{ background: 'var(--surface-2)' }}>
          <div className="text-[11px] text-[var(--label-3)] mb-1 leading-snug">
            {isFa ? 'میانگین ماهانه' : 'Monthly Avg'}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-[var(--label)]">
              {toPersianDigits(allTimeStats.monthlyAvgWorkouts)}
            </span>
            <span className="text-[11px] text-[var(--label-3)]">
              {isFa ? 'جلسه/ماه' : 'sessions/mo'}
            </span>
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-1">
            {isFa ? 'نظم تمرینی' : 'Workout pace'}
          </div>
        </div>

        {/* Cell 4: Total Fees Invested */}
        <div className="rounded-[var(--r-card)] p-3 border border-[var(--sep)]" style={{ background: 'var(--surface-2)' }}>
          <div className="text-[11px] text-[var(--label-3)] mb-1 leading-snug">
            {isFa ? 'کل سرمایه‌گذاری' : 'Total Invested'}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-extrabold text-[var(--label)] leading-tight">
              {formatCurrencyToman(allTimeStats.totalInvestedFee, isFa)}
            </span>
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-1">
            {isFa ? 'مجموع شهریه‌های دوره‌ای' : 'Sum of all fees'}
          </div>
        </div>
      </div>
    </div>
  )
}
