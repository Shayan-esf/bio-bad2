import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import ActivityRing3dSvg from '../../components/ActivityRing3dSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

export default function StepsActivityCard({
  steps = 7420,
  goal = 10000,
  distanceMeters = 5200,
  activeMinutes = 48,
  hasData = steps != null,
  emptyMessage,
  source = null,
  liveCadenceSpm = 0,
  phoneStatus = null,
  onRequestPhonePermission = null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && steps != null
  const pct = isAvailable ? Math.min(100, Math.round((steps / goal) * 100)) : null
  const distanceKm = isAvailable && distanceMeters != null ? (distanceMeters / 1000).toFixed(1) : null
  const activeMin = isAvailable && activeMinutes != null ? activeMinutes : null
  const canEnablePhoneSensor = !isAvailable && Boolean(phoneStatus?.hasStepCounter && !phoneStatus?.granted && onRequestPhonePermission)

  const insightText = !isAvailable
    ? (canEnablePhoneSensor
        ? (isFa ? 'با فعال‌سازی دسترسی فعالیت بدنی، گام‌های گوشی خودکار ثبت می‌شوند' : 'Allow Physical Activity to count steps directly from your phone')
        : (isFa ? 'داده‌های تحرک و گام‌شمار پس از همگام‌سازی ساعت نمایش داده می‌شوند' : 'Step telemetry will appear once wearable syncs'))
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
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Standard Header Row */}
      <CardHeader
        showSubtitle
        title={isFa ? 'گام‌شمار' : 'Steps'}
        subtitle={
          isAvailable
            ? (isFa
                ? `${toPersianDigits(steps.toLocaleString())} از ${toPersianDigits(goal.toLocaleString())} گام`
                : `${steps.toLocaleString()} / ${goal.toLocaleString()} steps`)
            : (emptyMessage ?? (isFa ? 'داده‌ای ثبت نشده' : 'No steps yet'))
        }
        icon="steps"
        tone="amber"
        openLabel={isFa ? 'مشاهده جزئیات تحرک' : 'View mobility details'}
        onOpen={onClick}
      />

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
            {isAvailable && source === 'phone_sensor' && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '2px 7px',
                  borderRadius: 999,
                  fontSize: 10,
                  fontWeight: 700,
                  backgroundColor: liveCadenceSpm > 0 ? 'rgba(16, 185, 129, 0.14)' : 'var(--surface-2)',
                  color: liveCadenceSpm > 0 ? '#10B981' : 'var(--label-2)',
                  border: '1px solid var(--border)',
                }}
              >
                {liveCadenceSpm > 0 && (
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#10B981',
                    }}
                  />
                )}
                {liveCadenceSpm > 0
                  ? (isFa ? `${toPersianDigits(liveCadenceSpm)} گام/دق` : `${liveCadenceSpm} spm`)
                  : (isFa ? 'حسگر گوشی' : 'Phone sensor')}
              </span>
            )}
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

          {canEnablePhoneSensor && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onRequestPhonePermission()
              }}
              style={{
                marginTop: 8,
                padding: '6px 10px',
                borderRadius: 10,
                backgroundColor: 'rgba(245, 158, 11, 0.16)',
                color: '#D97706',
                border: '1px solid rgba(245, 158, 11, 0.32)',
                fontSize: 11,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <Icon name="steps" size={12} />
              <span>{isFa ? 'فعال‌سازی گام‌شمار گوشی (فعالیت بدنی)' : 'Enable Phone Pedometer (Physical Activity)'}</span>
            </button>
          )}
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
