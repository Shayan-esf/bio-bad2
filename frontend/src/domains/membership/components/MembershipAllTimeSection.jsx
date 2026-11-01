import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import { formatCurrencyToman } from '../lib/membership-model.js'

export default function MembershipAllTimeSection({
  allTimeStats,
  isFa,
}) {
  return (
    <div className="card" style={{ padding: 18, marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CardIcon name="figureStrength" tone="purple" size="sm" />
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              {isFa ? 'آمار کل فعالیت و سابقه عضویت' : 'All-Time Activity & Club Tenure'}
            </h3>
            <div className="muted small" style={{ marginTop: 2 }}>
              {isFa
                ? `عضویت از ${formatPersianDateShort(allTimeStats.firstJoinDate)} · مجموع تعهد به تمرین`
                : `Member since ${formatPersianDateShort(allTimeStats.firstJoinDate)} · Lifetime commitment`}
            </div>
          </div>
        </div>
        <div
          style={{
            padding: '3px 8px',
            borderRadius: 999,
            background: 'var(--surface-2)',
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--purple)',
            border: '1px solid var(--sep)',
          }}
        >
          {isFa
            ? `${toPersianDigits(allTimeStats.totalRenewalsCount)} دوره تمدید`
            : `${allTimeStats.totalRenewalsCount} periods`}
        </div>
      </div>

      {/* 4 Lifetime Summary Cells */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 10,
        }}
      >
        {/* Cell 1: Total Gym Sessions */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-card)',
            padding: '12px 14px',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 11, marginBottom: 4 }}>
            {isFa ? 'کل جلسات تمرین در باشگاه' : 'Lifetime Gym Sessions'}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)' }}>
              {toPersianDigits(allTimeStats.allTimeWorkoutsCount)}
            </span>
            <span className="muted small" style={{ fontSize: 12 }}>
              {isFa ? 'جلسه تمرینی' : 'workouts'}
            </span>
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
            {isFa
              ? `در ${toPersianDigits(allTimeStats.distinctMonthsCount || 1)} ماه تقویمی فعال`
              : `Across ${allTimeStats.distinctMonthsCount || 1} active months`}
          </div>
        </div>

        {/* Cell 2: Tenure Duration */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-card)',
            padding: '12px 14px',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 11, marginBottom: 4 }}>
            {isFa ? 'مدت زمان عضویت باشگاه' : 'Membership Tenure'}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)' }}>
              {allTimeStats.tenureMonths >= 1
                ? toPersianDigits(allTimeStats.tenureMonths)
                : toPersianDigits(allTimeStats.tenureDays)}
            </span>
            <span className="muted small" style={{ fontSize: 12 }}>
              {allTimeStats.tenureMonths >= 1 ? (isFa ? 'ماه' : 'months') : (isFa ? 'روز' : 'days')}
            </span>
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
            {isFa
              ? `معادل ${toPersianDigits(allTimeStats.tenureDays)} روز همراهی مستمر`
              : `${allTimeStats.tenureDays} days total`}
          </div>
        </div>

        {/* Cell 3: Monthly Workout Frequency */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-card)',
            padding: '12px 14px',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 11, marginBottom: 4 }}>
            {isFa ? 'میانگین تمرین ماهانه' : 'Monthly Frequency'}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)' }}>
              {toPersianDigits(allTimeStats.monthlyAvgWorkouts)}
            </span>
            <span className="muted small" style={{ fontSize: 12 }}>
              {isFa ? 'جلسه در ماه' : 'sessions/mo'}
            </span>
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
            {isFa ? 'سرعت و نظم تمرینی' : 'Workout pace'}
          </div>
        </div>

        {/* Cell 4: Total Fees Invested */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 'var(--r-card)',
            padding: '12px 14px',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 11, marginBottom: 4 }}>
            {isFa ? 'کل شهریه سرمایه‌گذاری‌شده' : 'Total Tuition Invested'}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {formatCurrencyToman(allTimeStats.totalInvestedFee, isFa)}
            </span>
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
            {isFa ? 'مجموع فاکتورهای دوره‌ای' : 'Sum of all subscription fees'}
          </div>
        </div>
      </div>
    </div>
  )
}
