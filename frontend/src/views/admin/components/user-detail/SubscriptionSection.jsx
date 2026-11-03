import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function SubscriptionSection({
  u,
  sub = {},
  tier = 'basic',
  setTier,
  role = 'athlete',
  setRole,
  durationDays = 30,
  setDurationDays,
  savingSub,
  handleSaveSubscription,
}) {
  const currentTier = (sub?.tier || 'basic').toLowerCase()
  const isCurrentPremium = currentTier === 'premium' || currentTier === 'pro'
  const isCurrentPlus = currentTier === 'plus'
  const isCurrentBasic = !isCurrentPremium && !isCurrentPlus

  const currentTierBadge = isCurrentPremium
    ? { title: 'پریمیوم (Premium)', bg: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }
    : isCurrentPlus
      ? { title: 'پلاس (Plus)', bg: 'rgba(2, 132, 199, 0.15)', color: '#0284c7' }
      : { title: 'پایه (رایگان)', bg: 'var(--surface-3)', color: 'var(--label-2)' }

  const currentRole = (u?.role || (u?.isCoach ? 'coach' : 'athlete')).toLowerCase()
  const currentRoleBadge = currentRole === 'coach'
    ? { title: 'مربی رسمی', bg: 'rgba(245, 158, 11, 0.15)', color: '#d97706' }
    : currentRole === 'gym_owner'
      ? { title: 'مدیر باشگاه', bg: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }
      : { title: 'ورزشکار', bg: 'var(--surface-3)', color: 'var(--label-3)' }

  const isFreePlanSelected = tier === 'basic' || tier === 'free'

  return (
    <div
      style={{
        marginTop: 16,
        padding: '16px',
        borderRadius: 14,
        background: 'var(--surface-2)',
        border: '1px solid var(--sep)',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      {/* 1. Header with Current Status Badges */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Icon name="crown" size={16} style={{ color: currentTierBadge.color }} />
          <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>
            مدیریت اشتراک و رول کاربر
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {u?.admin && (
            <span
              className="adm-pill"
              style={{ background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', fontWeight: 800 }}
            >
              مدیر سیستم
            </span>
          )}
          <span
            className="adm-pill"
            style={{ background: currentRoleBadge.bg, color: currentRoleBadge.color, fontWeight: 700 }}
          >
            {currentRoleBadge.title}
          </span>
          <span
            className="adm-pill"
            style={{ background: currentTierBadge.bg, color: currentTierBadge.color, fontWeight: 800 }}
          >
            {currentTierBadge.title}
            {!isCurrentBasic && sub?.daysLeft > 0 ? ` (${toPersianDigits(sub.daysLeft)} روز باقی‌مانده)` : ''}
          </span>
        </div>
      </div>

      {/* 2. Grid Controls: Plan Tier & Duration */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
            پلن اشتراک (Subscription Tier)
          </label>
          <select
            value={tier}
            onChange={e => setTier(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface)',
              color: 'var(--label)',
              fontSize: 12.5,
              fontWeight: 700,
              outline: 'none',
              cursor: 'pointer',
              boxSizing: 'border-box',
            }}
          >
            <option value="basic">پایه (رایگان) — Basic</option>
            <option value="plus">پلاس — Plus (پایش سلامت و ساعت هوشمند)</option>
            <option value="premium">پریمیوم — Premium (مربی واقعی و AI نامحدود)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
            مدت اعتبار اشتراک (دوره اعطا)
          </label>
          <select
            value={durationDays}
            onChange={e => setDurationDays(Number(e.target.value))}
            disabled={isFreePlanSelected}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: isFreePlanSelected ? 'var(--surface-3)' : 'var(--surface)',
              color: isFreePlanSelected ? 'var(--label-3)' : 'var(--label)',
              fontSize: 12.5,
              fontWeight: 700,
              outline: 'none',
              cursor: isFreePlanSelected ? 'not-allowed' : 'pointer',
              boxSizing: 'border-box',
            }}
          >
            <option value="7">۷ روزه (تستی / هدیه)</option>
            <option value="14">۱۴ روزه (دو هفته)</option>
            <option value="30">۳۰ روزه (۱ ماه)</option>
            <option value="60">۶۰ روزه (۲ ماه)</option>
            <option value="90">۹۰ روزه (۳ ماه)</option>
            <option value="180">۱۸۰ روزه (۶ ماه)</option>
            <option value="365">۳۶۵ روزه (۱ سال کامل)</option>
            <option value="730">۷۳۰ روزه (۲ سال)</option>
          </select>
        </div>
      </div>

      {/* 3. Grid Control: Platform Role & Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'flex-end' }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
            رول و دسترسی در پلتفرم (Platform Role)
          </label>
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface)',
              color: 'var(--label)',
              fontSize: 12.5,
              fontWeight: 700,
              outline: 'none',
              cursor: 'pointer',
              boxSizing: 'border-box',
            }}
          >
            <option value="athlete">ورزشکار عادی (Athlete)</option>
            <option value="coach">مربی رسمی پلتفرم (Coach — دسترسی به پنل مربی و شاگردان)</option>
            <option value="gym_owner">مدیر باشگاه و مجموعه ورزشی (Gym Owner)</option>
          </select>
        </div>

        <button
          type="button"
          className="btn primary"
          onClick={handleSaveSubscription}
          disabled={savingSub}
          style={{
            padding: '9px 18px',
            borderRadius: 10,
            fontSize: 12.5,
            fontWeight: 800,
            cursor: savingSub ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            height: 38,
            boxSizing: 'border-box',
          }}
        >
          {savingSub && <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
          <span>{savingSub ? 'در حال ثبت…' : 'ذخیره اشتراک و رول'}</span>
        </button>
      </div>

      {/* Quick helper hint */}
      <div style={{ fontSize: 11, color: 'var(--label-3)', lineHeight: 1.4 }}>
        با تغییر رول به «مربی»، کاربر می‌تواند به پنل مربیگری و مدیریت شاگردان دسترسی داشته باشد.
      </div>
    </div>
  )
}
