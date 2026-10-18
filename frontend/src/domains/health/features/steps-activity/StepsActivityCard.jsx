import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import ActivityRing3dSvg from '../../components/ActivityRing3dSvg.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function StepsActivityCard({
  steps = 7420,
  goal = 10000,
  distanceMeters = 5200,
  activeMinutes = 48,
  hasData = steps != null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && steps != null
  const pct = isAvailable ? Math.min(100, Math.round((steps / goal) * 100)) : 0
  const distanceKm = isAvailable && distanceMeters != null ? (distanceMeters / 1000).toFixed(1) : null
  const activeMin = isAvailable && activeMinutes != null ? activeMinutes : null

  const insightText = !isAvailable
    ? (isFa ? 'داده‌های تحرک و گام‌شمار پس از همگام‌سازی ساعت نمایش داده می‌شوند' : 'Step telemetry will appear once wearable syncs')
    : pct >= 100
    ? (isFa ? 'هدف پیاده‌روی روزانه محقق شده است' : 'Daily step target reached')
    : pct >= 70
    ? (isFa ? 'تحرک روزانه در مسیر بهینه و ریکاوری فعال' : 'Optimal mobility and active recovery')
    : (isFa ? 'نیاز به گام‌های بیشتر برای تکمیل هدف روزانه' : 'Extra walking needed to hit target')

  return (
    <div
      className="card amber"
      data-tone="amber"
      onClick={onClick}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Standard Header Row */}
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
          <CardIcon name="steps" tone="amber" size="md" />
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 800,
                color: 'var(--label)',
                letterSpacing: '-0.02em',
              }}
            >
              {isFa ? 'گام‌شمار و تحرک روزانه' : 'Daily Steps & Mobility'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa
                    ? `${toPersianDigits(steps.toLocaleString())} از ${toPersianDigits(goal.toLocaleString())} گام هدف`
                    : `${steps.toLocaleString()} / ${goal.toLocaleString()} steps`)
                : (isFa ? 'هنوز داده‌ای ثبت نشده است' : 'No steps recorded today')}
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
          title={isFa ? 'مشاهده جزئیات تحرک' : 'View mobility details'}
          aria-label={isFa ? 'مشاهده جزئیات تحرک' : 'View mobility details'}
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
              {isAvailable ? toPersianDigits(steps.toLocaleString()) : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              {isFa ? 'گام' : 'steps'}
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

        <ActivityRing3dSvg pct={pct} size={86} />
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
            {isFa ? 'مسافت' : 'Distance'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && distanceKm ? `${toPersianDigits(distanceKm)} ${isFa ? 'کیلومتر' : 'km'}` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'زمان فعال' : 'Active Time'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && activeMin != null ? `${toPersianDigits(activeMin)} ${isFa ? 'دقیقه' : 'min'}` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'تحقق هدف' : 'Target'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: isAvailable ? '#F59E0B' : 'var(--label-2)' }}>
            {isAvailable ? `${toPersianDigits(pct)}٪` : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
