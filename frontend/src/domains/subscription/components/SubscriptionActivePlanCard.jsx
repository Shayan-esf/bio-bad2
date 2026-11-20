import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SubscriptionGem from './SubscriptionGem.jsx'

// The current plan, its remaining days and the one action that matters: change plan.
export default function SubscriptionActivePlanCard({
  isFa,
  tier,
  sub,
  isBasic,
  daysLeft,
  progressPct,
  onOpenPlans,
}) {
  return (
    <div
      style={{
        borderRadius: 24,
        padding: '20px 20px 22px',
        background: `radial-gradient(ellipse at top right, ${tier.color}1f, transparent 70%), var(--surface)`,
        border: `1.5px solid ${tier.color}44`,
        boxShadow: `0 8px 30px ${tier.color}18`,
        marginBottom: 20,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h2
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 900,
                color: 'var(--label)',
                letterSpacing: '-0.02em',
              }}
            >
              {isFa ? `پلن ${tier.titleFa}` : `${tier.titleEn} Plan`}
            </h2>

            {sub.isTrial && (
              <span
                style={{
                  padding: '3px 8px',
                  borderRadius: 8,
                  background: `${tier.color}22`,
                  color: tier.color,
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                {isFa ? 'دوره هدیه' : 'Gift Trial'}
              </span>
            )}

            {isBasic ? (
              <span
                style={{
                  padding: '3px 8px',
                  borderRadius: 8,
                  background: 'rgba(16, 185, 129, 0.12)',
                  color: '#059669',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {isFa ? 'رایگان برای همیشه' : 'Free Forever'}
              </span>
            ) : (
              <span
                style={{
                  padding: '3px 8px',
                  borderRadius: 8,
                  background: sub.autoRenew ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                  color: sub.autoRenew ? '#059669' : '#dc2626',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {sub.autoRenew
                  ? (isFa ? 'تمدید خودکار فعال' : 'Auto-renew ON')
                  : (isFa ? 'تمدید خودکار خاموش' : 'Auto-renew OFF')}
              </span>
            )}
          </div>

          <div className="muted small" style={{ fontSize: 12, marginTop: 4, lineHeight: 1.5 }}>
            {isFa ? tier.taglineFa : tier.taglineEn}
          </div>
        </div>

        <SubscriptionGem tier={sub.tier} size={78} interactive={true} autoRotate={true} />
      </div>

      {isBasic ? (
        <div
          style={{
            marginBottom: 16,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'var(--surface-2)',
            fontSize: 12,
            color: 'var(--label-2)',
            lineHeight: 1.6,
          }}
        >
          {isFa
            ? 'پلن رایگان فعال است. برای تحلیل هوش مصنوعی، مربی‌گری فیزیولوژیک و گزارش‌های پیشرفته، به پلاس یا پریمیوم ارتقا دهید.'
            : 'You are using the free Basic plan. Upgrade anytime to unlock AI physiological coaching and advanced analytics.'}
        </div>
      ) : (
        <div style={{ marginBottom: 16 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 6,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span style={{ color: 'var(--label)' }}>
              {isFa
                ? `${toPersianDigits(daysLeft)} روز باقی مانده تا تمدید`
                : `${daysLeft} days remaining`}
            </span>
            <span className="muted small" style={{ fontSize: 11 }}>
              {isFa
                ? `تاریخ تمدید: ${sub.renewalDate || '۲۱ فروردین'}`
                : `Renewal: ${sub.renewalDate || 'Apr 10'}`}
            </span>
          </div>

          <div style={{ height: 7, borderRadius: 99, background: 'var(--surface-3)', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${100 - progressPct}%`,
                background: `linear-gradient(90deg, ${tier.color}, #38bdf8)`,
                borderRadius: 99,
                transition: 'width 0.4s ease',
              }}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onOpenPlans}
        style={{
          width: '100%',
          padding: '11px 16px',
          background: isBasic ? '#0284c7' : tier.color,
          color: '#ffffff',
          borderRadius: 14,
          border: 'none',
          fontSize: 13.5,
          fontWeight: 800,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          boxShadow: `0 4px 14px ${isBasic ? '#0284c735' : `${tier.color}35`}`,
        }}
      >
        <Icon name="sparkles" style={{ fontSize: 15 }} />
        <span>
          {isBasic
            ? (isFa ? 'مشاهده پلن‌ها و ارتقا به پلاس' : 'View Plans & Upgrade to Plus')
            : (isFa ? 'تغییر یا ارتقای پلن اشتراک' : 'Change or Upgrade Plan')}
        </span>
      </button>
    </div>
  )
}
