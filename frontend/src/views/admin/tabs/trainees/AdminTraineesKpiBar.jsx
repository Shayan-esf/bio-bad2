import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AdminTraineesKpiBar({
  trainees = [],
  activeFilter = 'all',
  onSelectFilter = () => {},
}) {
  const totalCount = trainees.length
  const needsRenewalCount = trainees.filter(
    t => t.planStatus === 'needs_renewal' || t.planStatus === 'expired' || (t.planExpiryDays != null && t.planExpiryDays <= 7)
  ).length
  const pendingCheckinCount = trainees.filter(t => t.hasPendingCheckin).length
  const atRiskCount = trainees.filter(
    t => t.churnRiskLevel === 'critical' || t.churnRiskLevel === 'moderate' || (t.daysSinceLastSession && t.daysSinceLastSession >= 7)
  ).length
  const activeCount = trainees.filter(t => t.planStatus === 'active').length

  const recordedRates = trainees
    .map(t => Number(t.complianceRate))
    .filter(n => Number.isFinite(n) && n > 0)
  const avgAdherence = recordedRates.length
    ? Math.round(recordedRates.reduce((acc, n) => acc + n, 0) / recordedRates.length)
    : null

  const STATS = [
    {
      id: 'all',
      title: 'کل شاگردان ثبت‌شده',
      value: totalCount,
      unit: 'ورزشکار',
      icon: 'users',
      color: 'var(--acc)',
      bg: 'color-mix(in srgb, var(--acc) 12%, transparent)',
    },
    {
      id: 'needs_renewal',
      title: 'نیازمند به‌روزرسانی / تمدید',
      value: needsRenewalCount,
      unit: 'برنامه',
      icon: 'sparkles',
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.12)',
      highlight: needsRenewalCount > 0,
    },
    {
      id: 'pending_checkin',
      title: 'ارزیابی‌های منتظر بررسی',
      value: pendingCheckinCount,
      unit: 'فیدبک',
      icon: 'clipboard',
      color: '#8b5cf6',
      bg: 'rgba(139, 92, 246, 0.12)',
    },
    {
      id: 'at_risk',
      title: 'ریسک ریزش / عدم فعالیت',
      value: atRiskCount,
      unit: 'نفر',
      icon: 'alert',
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.12)',
      highlight: atRiskCount > 0,
    },
    {
      id: 'active',
      title: 'میانگین پایبندی به روتین',
      value: (avgAdherence == null ? '—' : `${toPersianDigits(avgAdherence)}٪`),
      unit: 'نرخ تعهد',
      icon: 'activity',
      color: avgAdherence == null ? 'var(--label-3)' : '#10b981',
      bg: avgAdherence == null ? 'var(--surface-3)' : 'rgba(16, 185, 129, 0.12)',
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3" style={{ direction: 'rtl' }}>
      {STATS.map(s => {
        const isSelected = activeFilter === s.id
        return (
          <div
            key={s.id}
            onClick={() => onSelectFilter(s.id)}
            role="button"
            tabIndex={0}
            style={{
              padding: '12px 14px',
              borderRadius: 14,
              background: isSelected ? 'var(--surface-3, var(--surface-2))' : 'var(--surface)',
              border: `1.5px solid ${isSelected ? s.color : 'var(--sep)'}`,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: isSelected ? `0 4px 12px color-mix(in srgb, ${s.color} 20%, transparent)` : 'none',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)' }}>
                {s.title}
              </span>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: s.bg,
                  color: s.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={s.icon} size={15} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 20, fontWeight: 900, color: 'var(--label)' }}>
                {typeof s.value === 'number' ? toPersianDigits(s.value) : s.value}
              </span>
              <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--label-3)' }}>
                {s.unit}
              </span>
            </div>

            {s.highlight && (
              <span
                style={{
                  position: 'absolute',
                  top: 6,
                  left: 6,
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: s.color,
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
