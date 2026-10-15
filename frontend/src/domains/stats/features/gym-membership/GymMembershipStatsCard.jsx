import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import {
  calculateMembershipStats,
  calculateAllTimeMembershipStats,
  calculateMembershipBadges,
} from '../../../../lib/membership/membership-model.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import QrCanvas from '../../../../components/qr/QrCanvas.jsx'

export default function GymMembershipStatsCard({ S }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const [showQr, setShowQr] = useState(false)

  const stats = useMemo(() => calculateMembershipStats(S), [S])
  const allTimeStats = useMemo(() => calculateAllTimeMembershipStats(S), [S])
  const badgesResult = useMemo(
    () => calculateMembershipBadges(S, stats, allTimeStats),
    [S, stats, allTimeStats]
  )

  const { membership } = stats
  const { unlockedCount, totalCount } = badgesResult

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
      className="card purple"
      style={{
        padding: '12px 14px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header Row */}
      <div
        onClick={() => nav('/membership')}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 10,
          cursor: 'pointer',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <CardIcon name="trophy" tone="purple" size="sm" />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 14,
                  fontWeight: 700,
                  color: 'var(--label)',
                  letterSpacing: '-0.01em',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {membership.gymName || (isFa ? 'عضویت باشگاه' : 'Gym Membership')}
              </h3>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '1px 5px',
                  borderRadius: 999,
                  background: `color-mix(in srgb, ${statusColor} 12%, transparent)`,
                  color: statusColor,
                  border: `1px solid color-mix(in srgb, ${statusColor} 25%, transparent)`,
                  flexShrink: 0,
                }}
              >
                {statusLabel}
              </span>
            </div>
            <div className="muted small" style={{ fontSize: 11, marginTop: 1 }}>
              {membership.planName}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: 'var(--purple)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
          <span>{isFa ? 'کارت هوشمند' : 'Pass'}</span>
          <Icon name="chevronLeft" style={{ fontSize: 13 }} />
        </div>
      </div>

      {/* Progress & Remaining */}
      <div
        style={{
          background: 'var(--surface-2)',
          borderRadius: 'var(--r-sm)',
          padding: '8px 10px',
          border: '1px solid var(--sep)',
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, marginBottom: 5 }}>
          <span style={{ fontWeight: 600, color: 'var(--label)' }}>
            {stats.isUnlimited
              ? (isFa ? `${toPersianDigits(stats.attendedCount)} جلسه (نامحدود)` : `${stats.attendedCount} sessions`)
              : (isFa
                  ? `${toPersianDigits(stats.attendedCount)} از ${toPersianDigits(stats.totalSessions)} جلسه`
                  : `${stats.attendedCount} / ${stats.totalSessions} sessions`)}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="muted" style={{ fontSize: 10 }}>
              {stats.isExpired
                ? (isFa ? 'پایان دوره' : 'Expired')
                : (isFa ? `${toPersianDigits(stats.daysRemaining)} روز اعتبار` : `${stats.daysRemaining}d left`)}
            </span>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                setShowQr(!showQr)
              }}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'var(--purple)',
                fontSize: 11,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
              title={isFa ? 'بارکد گیت' : 'Gate QR'}
            >
              <Icon name="qr" style={{ fontSize: 13 }} />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ height: 4, background: 'var(--surface)', borderRadius: 999, overflow: 'hidden' }}>
          <div
            style={{
              width: `${stats.sessionProgressPct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--purple), var(--green))',
              borderRadius: 999,
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* Quick QR Dropdown */}
        {showQr && (
          <div
            style={{
              marginTop: 8,
              paddingTop: 8,
              borderTop: '1px solid var(--sep)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ background: '#FFFFFF', padding: 5, borderRadius: 6 }}>
              <QrCanvas value={membership.cardCode || 'BP-8842'} size={100} />
            </div>
            <span style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--label-muted)' }}>
              {membership.cardCode}
            </span>
          </div>
        )}
      </div>

      {/* 4 Compact Lifetime Metric Pills */}
      <div
        onClick={() => nav('/membership')}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 6,
          cursor: 'pointer',
        }}
      >
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 8,
            padding: '6px 4px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 9 }}>{isFa ? 'کل جلسات' : 'Sessions'}</div>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
            {toPersianDigits(allTimeStats.allTimeWorkoutsCount)}
          </div>
        </div>

        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 8,
            padding: '6px 4px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 9 }}>{isFa ? 'سابقه' : 'Tenure'}</div>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
            {allTimeStats.tenureMonths >= 1
              ? (isFa ? `${toPersianDigits(allTimeStats.tenureMonths)} ماه` : `${allTimeStats.tenureMonths}m`)
              : (isFa ? `${toPersianDigits(allTimeStats.tenureDays)} روز` : `${allTimeStats.tenureDays}d`)}
          </div>
        </div>

        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 8,
            padding: '6px 4px',
            textAlign: 'center',
            border: '1px solid var(--sep)',
          }}
        >
          <div className="muted small" style={{ fontSize: 9 }}>{isFa ? 'میانگین' : 'Avg/mo'}</div>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
            {toPersianDigits(allTimeStats.monthlyAvgWorkouts)}
          </div>
        </div>

        <div
          style={{
            background: 'color-mix(in srgb, var(--purple) 8%, var(--surface-2))',
            borderRadius: 8,
            padding: '6px 4px',
            textAlign: 'center',
            border: '1px solid color-mix(in srgb, var(--purple) 25%, var(--sep))',
          }}
        >
          <div className="muted small" style={{ fontSize: 9 }}>{isFa ? 'نشان‌ها' : 'Badges'}</div>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--amber)', marginTop: 2 }}>
            {toPersianDigits(unlockedCount)}/{toPersianDigits(totalCount)}
          </div>
        </div>
      </div>
    </div>
  )
}
