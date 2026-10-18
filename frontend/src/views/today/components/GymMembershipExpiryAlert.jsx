import { useState } from 'react'
import { baseLang, getLang } from '../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { notifyMembershipExpiry } from '../../../lib/membership/membership-api.js'
import { useUI } from '../../../store/ui/useUI.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function GymMembershipExpiryAlert({ stats, onRenew, compact = false }) {
  const isFa = baseLang(getLang()) === 'fa'
  const toast = useUI(s => s.toast)
  const [sendingPush, setSendingPush] = useState(false)
  const [pushSent, setPushSent] = useState(false)

  if (!stats || !stats.hasMembership) return null
  if (!stats.isExpired && !stats.isExpiringSoon) return null

  const isExpired = stats.isExpired
  const { membership } = stats

  const handleSendReminder = async e => {
    e.stopPropagation()
    setSendingPush(true)
    try {
      const res = await notifyMembershipExpiry({
        gymName: membership?.gymName || (isFa ? 'باشگاه' : 'Gym'),
        daysRemaining: stats.daysRemaining,
        remainingSessions: stats.remainingSessions,
      })
      if (res?.ok) {
        setPushSent(true)
        toast(isFa ? 'نوتیفیکیشن هشدار انقضا با موفقیت ارسال شد' : 'Expiry push notification sent')
      } else {
        toast(isFa ? 'ارسال هشدار با خطا مواجه شد' : 'Failed to send notification')
      }
    } catch {
      toast(isFa ? 'خطا در ارسال نوتیفیکیشن' : 'Notification error')
    } finally {
      setSendingPush(false)
    }
  }

  const bgColor = isExpired
    ? 'color-mix(in srgb, var(--red) 12%, var(--surface))'
    : 'color-mix(in srgb, var(--amber) 12%, var(--surface))'

  const borderColor = isExpired
    ? 'color-mix(in srgb, var(--red) 35%, var(--sep))'
    : 'color-mix(in srgb, var(--amber) 35%, var(--sep))'

  const accentColor = isExpired ? 'var(--red)' : 'var(--amber)'

  return (
    <div
      style={{
        marginBottom: compact ? 10 : 16,
        padding: compact ? '10px 12px' : '14px 16px',
        borderRadius: 'var(--r-card, 16px)',
        background: bgColor,
        border: `1px solid ${borderColor}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: compact ? 26 : 30,
              height: compact ? 26 : 30,
              borderRadius: '50%',
              background: accentColor,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: compact ? 13 : 15,
              flexShrink: 0,
            }}
          >
            <Icon name="warning" />
          </div>
          <div>
            <div style={{ fontSize: compact ? 13 : 14, fontWeight: 800, color: accentColor }}>
              {isExpired
                ? (isFa ? 'اشتراک باشگاه منقضی شده است' : 'Gym Membership Expired')
                : (isFa ? 'هشدار اتمام مهلت یا جلسات اشتراک' : 'Gym Pass Expiring Soon')}
            </div>
            <div style={{ fontSize: compact ? 11 : 12, color: 'var(--label)', marginTop: 2 }}>
              {isExpired
                ? (isFa
                    ? 'اعتبار زمانی یا کل جلسات این دوره به اتمام رسیده است.'
                    : 'Validity period or total sessions reached 0.')
                : (isFa
                    ? `تنها ${toPersianDigits(stats.daysRemaining)} روز و ${stats.isUnlimited ? 'نامحدود' : `${toPersianDigits(stats.remainingSessions)} جلسه`} باقی مانده است.`
                    : `Only ${stats.daysRemaining} days and ${stats.remainingSessions} sessions left.`)}
            </div>
          </div>
        </div>

        {/* Action button: Quick Renew */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {onRenew && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={e => {
                e.stopPropagation()
                onRenew()
              }}
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '6px 12px',
                borderRadius: 'var(--r-sm)',
                background: accentColor,
                color: '#FFFFFF',
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {isFa ? 'تمدید سریع' : 'Renew Pass'}
            </button>
          )}

          {!isExpired && (
            <button
              type="button"
              onClick={handleSendReminder}
              disabled={sendingPush || pushSent}
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '6px 10px',
                borderRadius: 'var(--r-sm)',
                background: 'var(--surface)',
                color: pushSent ? 'var(--green)' : 'var(--label)',
                border: '1px solid var(--sep)',
                cursor: pushSent ? 'default' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                whiteSpace: 'nowrap',
              }}
              title={isFa ? 'ارسال پوش نوتیفیکیشن یادآور' : 'Send push reminder'}
            >
              <Icon name={pushSent ? 'check' : 'notification'} style={{ fontSize: 13 }} />
              <span>
                {pushSent
                  ? (isFa ? 'ارسال شد' : 'Sent')
                  : sendingPush
                    ? (isFa ? 'درحال ارسال...' : 'Sending...')
                    : (isFa ? 'ارسال پیامک/پوش' : 'Alert')}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
