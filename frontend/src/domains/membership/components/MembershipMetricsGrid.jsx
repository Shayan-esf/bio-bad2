import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatCurrencyToman } from '../lib/membership-model.js'

export default function MembershipMetricsGrid({
  stats,
  membership,
  isFa,
  openAttendanceModal,
}) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
      {/* Card 1: Attended Sessions */}
      <div
        className="card green"
        style={{ padding: '16px 14px', cursor: 'pointer' }}
        onClick={openAttendanceModal}
        title={isFa ? 'مشاهده تاریخچه و جزئیات جلسات' : 'View session history'}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span className="sub" style={{ fontSize: 12, fontWeight: 600 }}>
            {isFa ? 'جلسات مصرف‌شده' : 'Attended'}
          </span>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 'var(--r-sm)',
              background: 'rgba(34, 197, 94, 0.12)',
              color: 'var(--green)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
            }}
          >
            <Icon name="figureStrength" />
          </div>
        </div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--label)' }}>
            {toPersianDigits(stats.attendedCount)}
          </span>
          <span className="muted" style={{ fontSize: 13 }}>
            {stats.isUnlimited ? (isFa ? 'جلسه' : 'Sessions') : (isFa ? `/ ${toPersianDigits(stats.totalSessions)}` : `/ ${stats.totalSessions}`)}
          </span>
        </div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              flex: 1,
              height: 6,
              background: 'var(--surface-2)',
              borderRadius: 999,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${stats.sessionProgressPct}%`,
                height: '100%',
                background: 'var(--green)',
                borderRadius: 999,
                transition: 'width 0.4s ease',
              }}
            />
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)' }}>
            {toPersianDigits(stats.sessionProgressPct)}٪
          </span>
        </div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 3, color: 'var(--green)', fontSize: 10, fontWeight: 700 }}>
          <span>{isFa ? 'مشاهده ریز جلسات' : 'View History'}</span>
          <Icon name="chevronLeft" style={{ fontSize: 11 }} />
        </div>
      </div>

      {/* Card 2: Remaining Sessions */}
      <div className="card blue" style={{ padding: '16px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span className="sub" style={{ fontSize: 12, fontWeight: 600 }}>
            {isFa ? 'جلسات باقیمانده' : 'Remaining'}
          </span>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 'var(--r-sm)',
              background: 'rgba(59, 130, 246, 0.12)',
              color: 'var(--blue)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
            }}
          >
            <Icon name="clock" />
          </div>
        </div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--label)' }}>
            {stats.isUnlimited ? '∞' : toPersianDigits(stats.remainingSessions)}
          </span>
          <span className="muted" style={{ fontSize: 13 }}>
            {isFa ? 'جلسه معتبر' : 'Available'}
          </span>
        </div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: stats.isExpired ? 'var(--red)' : stats.isExpiringSoon ? 'var(--amber)' : 'var(--blue)',
            }}
          />
          <span style={{ fontSize: 11, color: stats.isExpired ? 'var(--red)' : stats.isExpiringSoon ? 'var(--amber)' : 'var(--label-muted)' }}>
            {stats.isExpired
              ? (isFa ? 'پایان اعتبار دوره' : 'Expired')
              : (isFa ? `${toPersianDigits(stats.daysRemaining)} روز تا انقضا` : `${stats.daysRemaining} days left`)}
          </span>
        </div>
      </div>

      {/* Card 3: Missed / Attendance Consistency */}
      <div className="card amber" style={{ padding: '16px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span className="sub" style={{ fontSize: 12, fontWeight: 600 }}>
            {isFa ? 'غیبت و جلسات معوق' : 'Absences'}
          </span>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 'var(--r-sm)',
              background: 'rgba(245, 158, 11, 0.12)',
              color: 'var(--amber)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
            }}
          >
            <Icon name="warning" />
          </div>
        </div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--label)' }}>
            {toPersianDigits(stats.missedCount)}
          </span>
          <span className="muted" style={{ fontSize: 13 }}>
            {isFa ? 'جلسه عقب‌افتاده' : 'Behind schedule'}
          </span>
        </div>
        <div style={{ marginTop: 8, fontSize: 11, color: 'var(--label-muted)' }}>
          {isFa
            ? `نرخ پیوستگی: ${toPersianDigits(stats.attendanceRate)}٪`
            : `Consistency: ${stats.attendanceRate}%`}
        </div>
      </div>

      {/* Card 4: Tuition Fee & Status */}
      <div className="card purple" style={{ padding: '16px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span className="sub" style={{ fontSize: 12, fontWeight: 600 }}>
            {isFa ? 'شهریه اشتراک' : 'Tuition Fee'}
          </span>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 'var(--r-sm)',
              background: 'rgba(168, 85, 247, 0.12)',
              color: 'var(--purple)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
            }}
          >
            <Icon name="medal" />
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 17, fontWeight: 800, color: 'var(--label)' }}>
          {formatCurrencyToman(membership.feeAmount, isFa)}
        </div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
          <span
            style={{
              display: 'inline-block',
              padding: '2px 7px',
              borderRadius: 6,
              fontSize: 10,
              fontWeight: 700,
              background: membership.feePaid ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              color: membership.feePaid ? 'var(--green)' : 'var(--red)',
            }}
          >
            {membership.feePaid ? (isFa ? 'تسویه‌شده ✦' : 'Settled') : (isFa ? 'در انتظار پرداخت' : 'Unpaid')}
          </span>
        </div>
      </div>
    </div>
  )
}
