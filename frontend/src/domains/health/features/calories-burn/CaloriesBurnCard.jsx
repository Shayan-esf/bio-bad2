import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CalorieFlameRing3d from '../../../today/features/calories/CalorieFlameRing3d.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function CaloriesBurnCard({
  activeCalories = 620,
  basalCalories = 1750,
  goal = 800,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const totalBurn = activeCalories + basalCalories
  const pct = Math.min(100, Math.round((activeCalories / goal) * 100))

  const insightText = pct >= 100
    ? (isFa ? 'هدف کالری‌سوزی فعال روزانه تکمیل شد' : 'Active burn target reached')
    : pct >= 70
    ? (isFa ? 'مصرف انرژی فعال تمرین در بازه بهینه' : 'Active energy burn on optimal track')
    : (isFa ? 'نیاز به فعالیت بیشتر برای تکمیل هدف کالری' : 'Extra movement needed to hit calorie goal')

  return (
    <div
      className="card orange"
      data-tone="orange"
      onClick={onClick}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <CardIcon name="flame" tone="orange" size="md" />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 15,
                  fontWeight: 800,
                  color: 'var(--label)',
                  letterSpacing: '-0.02em',
                }}
              >
                {isFa ? 'کالری‌سوزی و مصرف انرژی' : 'Energy Expenditure & Burn'}
              </h3>
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: 999,
                  fontSize: 10.5,
                  fontWeight: 800,
                  backgroundColor: 'rgba(249, 115, 22, 0.12)',
                  color: '#F97316',
                  border: '1px solid rgba(249, 115, 22, 0.25)',
                }}
              >
                {toPersianDigits(pct)}٪
              </span>
            </div>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isFa
                ? `${toPersianDigits(activeCalories)} از ${toPersianDigits(goal)} کالری فعال هدف`
                : `${activeCalories} / ${goal} kcal active burn`}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (onClick) onClick()
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات مصرف انرژی' : 'View energy details'}
          aria-label={isFa ? 'مشاهده جزئیات مصرف انرژی' : 'View energy details'}
        >
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Primary Metric & Health Insight Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          margin: '4px 0 14px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: 'var(--label)',
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
              }}
            >
              {toPersianDigits(activeCalories.toLocaleString())}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              {isFa ? 'کالری فعال تمرینی' : 'Active kcal'}
            </span>
          </div>

          <div
            style={{
              marginTop: 6,
              fontSize: 12.5,
              fontWeight: 500,
              color: 'var(--label-2)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {insightText}
          </div>
        </div>

        <CalorieFlameRing3d pct={pct} size={86} />
      </div>

      {/* 4. Sub-metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
        }}
      >
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'فعال تمرین' : 'Active'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#F97316' }}>
            {toPersianDigits(activeCalories)} {isFa ? 'کالری' : 'kcal'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'متابولیسم پایه' : 'BMR'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {toPersianDigits(basalCalories)} {isFa ? 'کالری' : 'kcal'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'کل مصرف روز' : 'Total TDEE'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {toPersianDigits(totalBurn.toLocaleString())} {isFa ? 'کالری' : 'kcal'}
          </span>
        </div>
      </div>
    </div>
  )
}
