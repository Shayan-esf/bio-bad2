import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { calculateMembershipStats } from '../../../../lib/membership/membership-model.js'
import { useUI } from '../../../../store/ui/useUI.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import QrCanvas from '../../../../components/qr/QrCanvas.jsx'
import GymCoachNoteCard from './GymCoachNoteCard.jsx'
import GymMembershipExpiryAlert from '../../../../views/today/components/GymMembershipExpiryAlert.jsx'
import MembershipRenewSheet from '../../../../views/today/sheets/MembershipRenewSheet.jsx'
import MembershipAttendanceSheet from '../../../../views/today/sheets/MembershipAttendanceSheet.jsx'

export default function GymMembershipCard({ S }) {
  const nav = useNavigate()
  const openSheet = useUI(s => s.openSheet)
  const isFa = baseLang(getLang()) === 'fa'
  const [showQuickQr, setShowQuickQr] = useState(false)

  const stats = useMemo(() => calculateMembershipStats(S, null, todayISO(), false), [S])

  const openRenewModal = () => {
    openSheet(close => <MembershipRenewSheet close={close} mode="renew" />)
  }

  const openAttendanceModal = e => {
    e?.stopPropagation?.()
    openSheet(close => <MembershipAttendanceSheet close={close} />)
  }

  if (!stats.hasMembership) {
    return (
      <section className="mb-4">
        <div
          className="card purple"
          onClick={() => nav('/membership')}
          style={{
            padding: '16px 16px',
            cursor: 'pointer',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CardIcon name="trophy" tone="purple" size="md" />
              <div>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--label)' }}>
                  {isFa ? 'عضویت و کارت باشگاه' : 'Gym Membership & Pass'}
                </h3>
                <div className="muted small" style={{ fontSize: 12, marginTop: 2 }}>
                  {isFa ? 'بدون اشتراک فعال · ثبت خوداظهاری یا تایید مربی' : 'No active pass · Self-declare or coach activation'}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: '6px 12px',
                borderRadius: 'var(--r-sm)',
                background: 'var(--purple)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
              }}
              onClick={e => {
                e.stopPropagation()
                nav('/membership')
              }}
            >
              {isFa ? 'ثبت کارت' : 'Add Pass'}
            </button>
          </div>
        </div>
      </section>
    )
  }

  const { membership } = stats
  const isCoachIssued = membership.issuedBy === 'coach'

  const statusColor = stats.isExpired
    ? 'var(--red)'
    : stats.isExpiringSoon
      ? 'var(--amber)'
      : 'var(--green)'

  const statusLabel = stats.isExpired
    ? (isFa ? 'منقضی شده' : 'Expired')
    : stats.isExpiringSoon
      ? (isFa ? 'درحال اتمام' : 'Expiring soon')
      : (isFa ? 'فعال و معتبر' : 'Active')

  return (
    <section className="mb-4">
      {/* Expiry / Depletion Alert Banner */}
      <GymMembershipExpiryAlert stats={stats} onRenew={openRenewModal} compact />

      <div
        className="card purple"
        onClick={() => nav('/membership')}
        style={{
          padding: '16px 16px',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          transition: 'transform 0.15s ease',
        }}
        onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
        onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
      >
        {/* Top Header Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <CardIcon name="trophy" tone="purple" size="md" />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: 15,
                    fontWeight: 700,
                    color: 'var(--label)',
                    letterSpacing: '-0.02em',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {membership.gymName}
                </h3>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: 999,
                    background: `color-mix(in srgb, ${statusColor} 12%, transparent)`,
                    color: statusColor,
                    border: `1px solid color-mix(in srgb, ${statusColor} 30%, transparent)`,
                  }}
                >
                  <span
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      background: statusColor,
                    }}
                  />
                  {statusLabel}
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 700,
                    padding: '1.5px 6px',
                    borderRadius: 6,
                    background: isCoachIssued
                      ? 'color-mix(in srgb, var(--green) 12%, transparent)'
                      : 'color-mix(in srgb, var(--blue) 12%, transparent)',
                    color: isCoachIssued ? 'var(--green)' : 'var(--blue)',
                    border: `1px solid ${isCoachIssued ? 'color-mix(in srgb, var(--green) 25%, transparent)' : 'color-mix(in srgb, var(--blue) 25%, transparent)'}`,
                  }}
                >
                  {isCoachIssued
                    ? (isFa ? 'تأیید مربی ✦' : 'Coach')
                    : (isFa ? 'خوداظهاری' : 'Self')}
                </span>
              </div>
              <div
                className="muted small"
                style={{
                  fontSize: 12,
                  marginTop: 2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {membership.planName}
              </div>
            </div>
          </div>

          {/* Quick QR button */}
          <button
            type="button"
            className="iconbtn"
            onClick={e => {
              e.stopPropagation()
              setShowQuickQr(!showQuickQr)
            }}
            title={isFa ? 'کد QR ورود' : 'Turnstile QR'}
            style={{
              background: showQuickQr ? 'var(--purple)' : 'var(--surface-2)',
              color: showQuickQr ? '#FFFFFF' : 'var(--purple)',
              width: 36,
              height: 36,
              borderRadius: 'var(--r-sm)',
              flexShrink: 0,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            }}
          >
            <Icon name="qr" />
          </button>
        </div>

        {/* Quick QR Drawer if toggled */}
        {showQuickQr && (
          <div
            onClick={e => e.stopPropagation()}
            style={{
              marginTop: 14,
              padding: '14px 12px',
              borderRadius: 'var(--r-card)',
              background: '#FFFFFF',
              color: '#0F172A',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              border: '1px solid var(--sep)',
            }}
          >
            <QrCanvas value={membership.cardCode || 'BP-8842'} size={150} />
            <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, letterSpacing: '0.06em' }}>
              {membership.cardCode || 'BP-8842'}
            </div>
            <div style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>
              {isFa ? 'اسکن بارکد در گیت ورودی باشگاه' : 'Scan at gym entrance gate'}
            </div>
          </div>
        )}

        {/* Progress & Sessions Bar */}
        <div
          style={{ marginTop: 14 }}
          onClick={openAttendanceModal}
          title={isFa ? 'مشاهده تاریخچه و لاگ جلسات مصرف‌شده' : 'View session attendance log'}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--label)' }}>
                {stats.isUnlimited
                  ? (isFa ? 'مصرف جلسات (نامحدود)' : 'Unlimited Sessions')
                  : (isFa
                      ? `${toPersianDigits(stats.attendedCount)} از ${toPersianDigits(stats.totalSessions)} جلسه مصرف‌شده`
                      : `${stats.attendedCount} of ${stats.totalSessions} sessions used`)}
              </span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: 6,
                  background: 'color-mix(in srgb, var(--purple) 15%, transparent)',
                  color: 'var(--purple)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <Icon name="calendar" style={{ fontSize: 11 }} />
                <span>{isFa ? 'تاریخچه' : 'Log'}</span>
              </span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--purple)' }}>
              {stats.isUnlimited
                ? (isFa ? `${toPersianDigits(stats.attendedCount)} جلسه` : `${stats.attendedCount} done`)
                : (isFa ? `${toPersianDigits(stats.remainingSessions)} جلسه مانده` : `${stats.remainingSessions} left`)}
            </span>
          </div>

          <div
            style={{
              height: 7,
              width: '100%',
              background: 'var(--surface-2)',
              borderRadius: 999,
              overflow: 'hidden',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                width: `${stats.sessionProgressPct}%`,
                height: '100%',
                background: stats.isExpired
                  ? 'var(--red)'
                  : stats.isExpiringSoon
                    ? 'linear-gradient(90deg, var(--amber), var(--purple))'
                    : 'linear-gradient(90deg, var(--purple), var(--blue))',
                borderRadius: 999,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        {/* Coach Dedicated Note Pill */}
        {membership.coachNote && (
          <div style={{ marginTop: 12 }}>
            <GymCoachNoteCard membership={membership} compact />
          </div>
        )}

        {/* Compact 3-Pill Bottom Info */}
        <div
          style={{
            marginTop: 14,
            paddingTop: 10,
            borderTop: '1px solid var(--sep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 11,
            color: 'var(--label-muted)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Icon name="calendar" style={{ fontSize: 13, color: 'var(--purple)' }} />
            <span>
              {isFa
                ? `${toPersianDigits(stats.daysRemaining)} روز اعتبار`
                : `${stats.daysRemaining} days left`}
            </span>
          </div>

          {membership.lockerNumber && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon name="shield" style={{ fontSize: 13, color: 'var(--blue)' }} />
              <span>
                {isFa ? `کمد ${toPersianDigits(membership.lockerNumber)}` : `Locker ${membership.lockerNumber}`}
              </span>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: 'var(--purple)', fontWeight: 600 }}>
            <span>{isFa ? 'کارت و آمار کامل' : 'Full Pass'}</span>
            <Icon name="chevronLeft" style={{ fontSize: 12 }} />
          </div>
        </div>
      </div>
    </section>
  )
}
