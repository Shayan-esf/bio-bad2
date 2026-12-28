import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { isPlanExpired, isPlanExpiring, sessionQuotaOf } from './traineeListFilters.js'

const dash = value => (value == null ? '–' : toPersianDigits(value))
const positiveOrNull = value => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

// One trainee row: identity, coach, active plan, compliance, quota and the action buttons.
export default function AdminTraineeRow({ trainee: t, onEdit, onCompare, onOpenDossier, onExtend }) {
  const quota = sessionQuotaOf(t)
  const isExpiring = isPlanExpiring(t)
  const isExpired = isPlanExpired(t)
  const compliance = positiveOrNull(t.complianceRate)

  return (
    <tr
      style={{
        borderBottom: '1px solid var(--sep)',
        transition: 'background 0.15s ease',
        whiteSpace: 'nowrap',
      }}
    >
      {/* Trainee Info */}
      <td style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {(() => {
            const photo = t.photoUrl || t.avatarUrl || t.photo || (typeof t.avatar === 'string' && (t.avatar.startsWith('data:') || t.avatar.includes('/') || t.avatar.startsWith('http')) ? t.avatar : null)
            const avatarId = t.avatarId || (!photo && typeof t.avatar === 'string' && !t.avatar.includes('/') ? t.avatar : null)
            return (
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, var(--surface-3), var(--surface-2))',
                  border: '1px solid var(--sep)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 13,
                  color: 'var(--label)',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                {photo ? (
                  <img src={photo} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : avatarId ? (
                  <CharacterAvatar id={avatarId} size={38} ring={false} />
                ) : (
                  t.initials || (t.name || 'شا').slice(0, 2)
                )}
              </div>
            )
          })()}
          <div>
            <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>
              {t.name}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 10, color: 'var(--label-3)' }}>
                {t.phone || 'بدون شماره'}
              </span>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  padding: '1px 5px',
                  borderRadius: 4,
                  background: t.membershipTier === 'private' ? 'rgba(139,92,246,0.12)' : 'rgba(2,132,199,0.12)',
                  color: t.membershipTier === 'private' ? '#8b5cf6' : '#0284c7',
                }}
              >
                {t.membershipTier === 'private' ? 'خصوصی VIP' : 'نیمه‌خصوصی'}
              </span>
            </div>
          </div>
        </div>
      </td>

      {/* Coach */}
      <td style={{ padding: '12px 14px' }}>
        <div style={{ fontWeight: 600, color: 'var(--label)' }}>
          {t.coachName || 'فاقد مربی'}
        </div>
        <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
          {t.goal || 'تناسب اندام'}
        </div>
      </td>

      {/* Active Plan & Expiry Progress */}
      <td style={{ padding: '12px 14px' }}>
        <div style={{ fontWeight: 700, color: 'var(--label)' }}>
          {t.currentPlanName || 'برنامه بدنسازی'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <span style={{ fontSize: 11, color: 'var(--label-2)' }}>
            {t.split || 'اسپلیت تمرینی'}
          </span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: '1px 6px',
              borderRadius: 5,
              background: isExpired ? '#ef444420' : isExpiring ? '#f59e0b20' : '#10b98120',
              color: isExpired ? '#ef4444' : isExpiring ? '#f59e0b' : '#10b981',
            }}
          >
            {isExpired ? 'منقضی شده' : `${toPersianDigits(t.planExpiryDays || 0)} روز تا تمدید`}
          </span>
        </div>
      </td>

      {/* Compliance & Check-in */}
      <td style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div style={{ width: 60, height: 6, borderRadius: 3, background: 'var(--surface-3)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${compliance == null ? 0 : Math.min(100, compliance)}%`,
                height: '100%',
                background: compliance == null ? 'var(--surface-3)' : compliance >= 80 ? '#10b981' : '#f59e0b',
                borderRadius: 3,
              }}
            />
          </div>
          <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--label)' }}>
            {dash(compliance)}٪
          </span>
        </div>
        {t.hasPendingCheckin && (
          <span style={{ fontSize: 10, fontWeight: 700, color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Icon name="clipboard" size={11} />
            <span>دارای ارزیابی معلق</span>
          </span>
        )}
      </td>

      {/* Session Quota & Activity */}
      <td style={{ padding: '12px 14px' }}>
        <div style={{ fontSize: 11, color: 'var(--label)' }}>
          سهمیه:{' '}
          <strong>
            {toPersianDigits(quota.completedSessions)} از {toPersianDigits(quota.totalPackageSessions)} جلسه
          </strong>
        </div>
        <div style={{ fontSize: 10, color: (t.daysSinceLastSession || 0) >= 7 ? '#ef4444' : 'var(--label-3)', marginTop: 2 }}>
          آخرین تمرین: {t.daysSinceLastSession != null ? `${toPersianDigits(t.daysSinceLastSession)} روز پیش` : '–'}
          {t.churnRiskLevel === 'critical' && ' (ریسک ریزش!)'}
        </div>
      </td>

      {/* Actions */}
      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn primary"
            onClick={() => onEdit(t)}
            title="ویرایش و به‌روزرسانی برنامه"
            style={{ fontSize: 11, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <Icon name="edit" size={13} />
            <span>به‌روزرسانی برنامه</span>
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => onCompare(t)}
            title="مقایسه هوشمند با نسخه‌های قبل یا الگو"
            style={{ fontSize: 11, padding: '5px 9px', display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <Icon name="chart" size={13} />
            <span>مقایسه</span>
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => onOpenDossier(t)}
            title="مشاهده پرونده کامل، بیومتریک و پیگیری"
            style={{ fontSize: 11, padding: '5px 9px', display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <Icon name="user" size={13} />
            <span>پرونده</span>
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => onExtend(t.id)}
            title="تمدید سریع دوره (+۴ هفته)"
            style={{ fontSize: 11, padding: '5px 8px', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)' }}
          >
            + تمدید
          </button>
        </div>
      </td>
    </tr>
  )
}
