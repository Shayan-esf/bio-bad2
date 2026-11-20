import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calculateMembershipStats,
  calculateAllTimeMembershipStats,
  calculateMembershipBadges,
} from '../../../membership/lib/membership-model.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import QrCanvas from '@shared/ui/qr/QrCanvas.jsx'
import { GymCoachNoteCard } from '../../../today/index.js'

export default function GymMembershipStatsCard({ S, nav: navProp }) {
  const routerNav = useNavigate()
  const nav = navProp || routerNav
  const isFa = baseLang(getLang()) === 'fa'
  const [showQr, setShowQr] = useState(false)

  // Use fallback=false to detect true empty state when user has not declared or received a membership
  const stats = useMemo(() => calculateMembershipStats(S, null, todayISO(), false), [S])
  const allTimeStats = useMemo(() => calculateAllTimeMembershipStats(S), [S])
  const badgesResult = useMemo(
    () => calculateMembershipBadges(S, stats, allTimeStats),
    [S, stats, allTimeStats]
  )

  if (!stats.hasMembership) {
    return (
      <div
        className="card purple card-spec"
        onClick={() => nav('/membership')}
        style={{
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          transition: 'transform 0.15s ease',
        }}
        onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
        onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
        title={isFa ? 'ثبت و تنظیم کارت عضویت باشگاه' : 'Set up Gym Membership'}
      >
        <div className="card-spec-header">
          <div className="card-spec-header-right">
            <CardIcon name="trophy" tone="purple" size="md" />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <h2 className="card-spec-title" style={{ margin: 0 }}>
                  {isFa ? 'عضویت و کارت باشگاه' : 'Gym Membership & Pass'}
                </h2>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '1.5px 7px',
                    borderRadius: 999,
                    background: 'color-mix(in srgb, var(--purple) 14%, transparent)',
                    color: 'var(--purple)',
                    border: '1px solid color-mix(in srgb, var(--purple) 28%, transparent)',
                    letterSpacing: '-0.01em',
                    flexShrink: 0,
                  }}
                >
                  {isFa ? 'بدون اشتراک فعال' : 'No Active Pass'}
                </span>
              </div>
              <div className="card-spec-sub">
                {isFa ? 'ثبت خوداظهاری یا فعال‌سازی توسط مربی' : 'Self-declaration or Coach activation'}
              </div>
            </div>
          </div>

          <button
            className="card-circle-open-btn"
            type="button"
            onClick={e => {
              e.stopPropagation()
              nav('/membership')
            }}
            aria-label={isFa ? 'تنظیم کارت باشگاه' : 'Set up Pass'}
            title={isFa ? 'تنظیم کارت باشگاه' : 'Set up Pass'}
          >
            <span className="sr-only">{isFa ? 'تنظیم' : 'Setup'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
          </button>
        </div>

        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 14,
            padding: '12px 14px',
            border: '1px dashed color-mix(in srgb, var(--purple) 30%, var(--sep))',
            margin: '8px 0 12px',
            fontSize: 12.5,
            lineHeight: 1.6,
            color: 'var(--label-2)',
          }}
        >
          {isFa
            ? 'اشتراک باشگاهی برای شما فعال نیست. می‌توانید به صورت خوداظهاری کارت باشگاه خود را بسازید تا جلسات با انجام تمرین به طور خودکار کسر شوند، یا منتظر صدور کارت توسط مربی باشید.'
            : 'No active gym membership found. You can self-declare your gym pass to auto-deduct sessions upon workouts, or wait for your coach to issue one.'}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{
              flex: 1,
              height: 38,
              fontSize: 12.5,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              background: 'var(--purple)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--r-sm)',
              cursor: 'pointer',
            }}
            onClick={e => {
              e.stopPropagation()
              nav('/membership')
            }}
          >
            <Icon name="plus" style={{ fontSize: 14 }} />
            <span>{isFa ? 'ثبت خوداظهاری کارت باشگاه' : 'Declare Gym Pass'}</span>
          </button>
        </div>
      </div>
    )
  }

  const { membership } = stats
  const { unlockedCount, totalCount } = badgesResult
  const isCoachIssued = membership.issuedBy === 'coach'

  const statusColor = stats.isExpired
    ? 'var(--red)'
    : stats.isExpiringSoon
      ? 'var(--amber)'
      : 'var(--green)'

  const statusLabel = stats.isExpired
    ? (isFa ? 'منقضی' : 'Expired')
    : stats.isExpiringSoon
      ? (isFa ? 'رو به اتمام' : 'Expiring')
      : (isFa ? 'معتبر' : 'Active')

  return (
    <div
      className="card purple card-spec"
      onClick={() => nav('/membership')}
      style={{
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s ease',
      }}
      onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
      onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
      title={isFa ? 'مشاهده و مدیریت کارت عضویت باشگاه' : 'Gym Membership & Pass'}
    >
      {/* 1. Standardized Card Spec Header */}
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <CardIcon name="trophy" tone="purple" size="md" />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <h2 className="card-spec-title" style={{ margin: 0 }}>
                {membership.gymName || (isFa ? 'عضویت باشگاه' : 'Gym Membership')}
              </h2>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '1.5px 7px',
                  borderRadius: 999,
                  background: `color-mix(in srgb, ${statusColor} 14%, transparent)`,
                  color: statusColor,
                  border: `1px solid color-mix(in srgb, ${statusColor} 28%, transparent)`,
                  letterSpacing: '-0.01em',
                  flexShrink: 0,
                }}
              >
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
                  letterSpacing: '-0.01em',
                  flexShrink: 0,
                }}
              >
                {isCoachIssued
                  ? (isFa ? 'تأیید مربی ✦' : 'Coach Issued')
                  : (isFa ? 'خوداظهاری' : 'Self Declared')}
              </span>
            </div>
            <div className="card-spec-sub">
              {membership.planName || (isFa ? 'کارت هوشمند و مدیریت جلسات' : 'Smart Pass & Sessions')}
            </div>
          </div>
        </div>

        {/* Standard Circle Open Button */}
        <button
          className="card-circle-open-btn"
          type="button"
          onClick={e => {
            e.stopPropagation()
            nav('/membership')
          }}
          aria-label={isFa ? 'باز کردن کارت باشگاه' : 'Open Membership'}
          title={isFa ? 'باز کردن کارت باشگاه' : 'Open Membership'}
        >
          <span className="sr-only">{isFa ? 'باز کردن' : 'Open'}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
        </button>
      </div>

      {/* 2. Digital Gym Pass / Smart Session Progress Pill */}
      <div
        style={{
          background: 'gradient(to bottom, var(--surface-2), color-mix(in srgb, var(--purple) 4%, var(--surface-2)))',
          backgroundColor: 'var(--surface-2)',
          borderRadius: 16,
          padding: '12px 14px',
          border: '1px solid color-mix(in srgb, var(--purple) 18%, var(--sep))',
          margin: '4px 0 12px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle Ambient Violet Corner Glow */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 80,
            height: 80,
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
              {stats.isUnlimited
                ? (isFa ? `${toPersianDigits(stats.attendedCount)} جلسه (نامحدود)` : `${stats.attendedCount} sessions (unlimited)`)
                : (isFa
                    ? `${toPersianDigits(stats.attendedCount)} رفته · ${toPersianDigits(stats.remainingSessions)} باقی‌مانده (از ${toPersianDigits(stats.totalSessions)})`
                    : `${stats.attendedCount} attended · ${stats.remainingSessions} left of ${stats.totalSessions}`)}
            </span>
            {!stats.isUnlimited && (
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--purple)' }}>
                ({toPersianDigits(Math.round(stats.sessionProgressPct))}٪)
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: stats.isExpired ? 'var(--red)' : stats.isExpiringSoon ? 'var(--amber)' : 'var(--label-2)',
              }}
            >
              {stats.isExpired
                ? (isFa ? 'پایان دوره' : 'Expired')
                : (isFa ? `${toPersianDigits(stats.daysRemaining)} روز اعتبار` : `${stats.daysRemaining}d left`)}
            </span>

            {/* Gate QR Fast Access Button */}
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                setShowQr(!showQr)
              }}
              style={{
                background: showQr
                  ? 'color-mix(in srgb, var(--purple) 22%, var(--surface))'
                  : 'color-mix(in srgb, var(--purple) 10%, var(--surface))',
                border: '1px solid color-mix(in srgb, var(--purple) 25%, transparent)',
                borderRadius: 8,
                padding: '3px 7px',
                color: 'var(--purple)',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                transition: 'background 0.15s ease',
              }}
              title={isFa ? 'نمایش بارکد ورود به باشگاه' : 'Gate QR Code'}
            >
              <Icon name="qr" style={{ fontSize: 13 }} />
              <span style={{ fontSize: 10.5 }}>{isFa ? 'گیت' : 'QR'}</span>
            </button>
          </div>
        </div>

        {/* Tactile Glowing Progress Track */}
        <div
          style={{
            height: 7,
            background: 'rgba(0, 0, 0, 0.08)',
            backgroundColor: 'var(--surface)',
            borderRadius: 999,
            overflow: 'hidden',
            padding: 1,
            position: 'relative',
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: `${Math.min(100, Math.max(0, stats.sessionProgressPct))}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #8B5CF6, #A855F7 60%, #10B981)',
              borderRadius: 999,
              boxShadow: '0 0 8px rgba(168, 85, 247, 0.45)',
              transition: 'width 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </div>

        <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, color: 'var(--label-muted)' }}>
          <span>{isFa ? '✓ کسر خودکار با هر جلسه تمرین' : '✓ Auto-deducted with each logged workout'}</span>
          {!stats.isUnlimited && (
            <span>{isFa ? `${toPersianDigits(stats.remainingSessions)} جلسه باقیمانده` : `${stats.remainingSessions} left`}</span>
          )}
        </div>

        {/* Quick Gate QR Expansion */}
        {showQr && (
          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: '1px solid var(--sep)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              position: 'relative',
              zIndex: 1,
            }}
            onClick={e => e.stopPropagation()}
          >
            <div
              style={{
                background: '#FFFFFF',
                padding: 8,
                borderRadius: 12,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(0, 0, 0, 0.05)',
              }}
            >
              <QrCanvas value={membership.cardCode || 'BP-8842'} size={110} />
            </div>
            <span
              style={{
                fontSize: 11,
                fontFamily: 'monospace',
                fontWeight: 700,
                color: 'var(--label-2)',
                letterSpacing: '0.05em',
                marginTop: 2,
              }}
            >
              {membership.cardCode || 'BP-8842'}
            </span>
          </div>
        )}
      </div>

      {/* 2.5 Coach Dedicated Gym Note Component */}
      {membership.coachNote && (
        <div style={{ marginBottom: 12 }}>
          <GymCoachNoteCard membership={membership} compact />
        </div>
      )}

      {/* 3. 4 Tactile Lifetime Metric Tiles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 7,
        }}
      >
        {/* Metric 1: Total Sessions */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 12,
            padding: '8px 5px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div className="muted small" style={{ fontSize: 9.5, fontWeight: 600 }}>
            {isFa ? 'کل جلسات' : 'Sessions'}
          </div>
          <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--label)', marginTop: 3 }}>
            {toPersianDigits(allTimeStats.allTimeWorkoutsCount)}
          </div>
        </div>

        {/* Metric 2: Tenure */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 12,
            padding: '8px 5px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div className="muted small" style={{ fontSize: 9.5, fontWeight: 600 }}>
            {isFa ? 'سابقه' : 'Tenure'}
          </div>
          <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--label)', marginTop: 3 }}>
            {allTimeStats.tenureMonths >= 1
              ? (isFa ? `${toPersianDigits(allTimeStats.tenureMonths)} ماه` : `${allTimeStats.tenureMonths}m`)
              : (isFa ? `${toPersianDigits(allTimeStats.tenureDays)} روز` : `${allTimeStats.tenureDays}d`)}
          </div>
        </div>

        {/* Metric 3: Monthly Average */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 12,
            padding: '8px 5px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div className="muted small" style={{ fontSize: 9.5, fontWeight: 600 }}>
            {isFa ? 'میانگین' : 'Avg/mo'}
          </div>
          <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--label)', marginTop: 3 }}>
            {toPersianDigits(allTimeStats.monthlyAvgWorkouts)}
          </div>
        </div>

        {/* Metric 4: Badges */}
        <div
          style={{
            background: 'color-mix(in srgb, var(--purple) 8%, var(--surface-2))',
            borderRadius: 12,
            padding: '8px 5px',
            textAlign: 'center',
            border: '1px solid color-mix(in srgb, var(--purple) 22%, var(--sep))',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div className="muted small" style={{ fontSize: 9.5, fontWeight: 600 }}>
            {isFa ? 'نشان‌ها' : 'Badges'}
          </div>
          <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--amber)', marginTop: 3 }}>
            {toPersianDigits(unlockedCount)}/{toPersianDigits(totalCount)}
          </div>
        </div>
      </div>
    </div>
  )
}
