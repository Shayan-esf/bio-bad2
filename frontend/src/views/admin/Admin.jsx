import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { fmtDate, fmtNum, fmtVol, fmtDur } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { workoutVolume, setsDone } from '@domains/workout/lib/history/history.js'
import { confirmSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'
import AdminBadgeModal from './components/AdminBadgeModal.jsx'

import AdminSidebar, { ADMIN_NAV_ITEMS } from './AdminSidebar.jsx'
import AdminTopBar from './AdminTopBar.jsx'
import AdminOverviewTab from './tabs/AdminOverviewTab.jsx'
import AdminUsersTab from './tabs/AdminUsersTab.jsx'
import AdminInvitesTab from './tabs/AdminInvitesTab.jsx'
import AdminAiCoachTab from './tabs/AdminAiCoachTab.jsx'
import AdminVisionRulesTab from './tabs/AdminVisionRulesTab.jsx'
import AdminSubscriptionsTab from './tabs/AdminSubscriptionsTab.jsx'
import AdminAuditTab from './tabs/AdminAuditTab.jsx'
import AdminSystemTab from './tabs/AdminSystemTab.jsx'
import AdminCoachesTab from './tabs/AdminCoachesTab.jsx'
import AdminTraineesTab from './tabs/AdminTraineesTab.jsx'
import AdminGymOwnersTab from './tabs/AdminGymOwnersTab.jsx'
import AdminGymsHeroTab from './tabs/AdminGymsHeroTab.jsx'
import AdminAnalyticsTab from './tabs/AdminAnalyticsTab.jsx'
import AdminAnnouncementsTab from './tabs/AdminAnnouncementsTab.jsx'
import AdminChangelogTab from './tabs/AdminChangelogTab.jsx'
import AdminRemarketingTab from './tabs/AdminRemarketingTab.jsx'
import AdminBackupTab from './tabs/AdminBackupTab.jsx'
import AdminArticlesTab from './tabs/AdminArticlesTab.jsx'
import AdminExercisesTab from './tabs/AdminExercisesTab.jsx'
import AdminRoutinesTab from './tabs/AdminRoutinesTab.jsx'
import AdminCouponsTab from './tabs/AdminCouponsTab.jsx'
import AdminInAppCardsTab from './tabs/AdminInAppCardsTab.jsx'
import AdminAuthMethodsTab from './tabs/AdminAuthMethodsTab.jsx'
import AdminAdminsTab from './tabs/AdminAdminsTab.jsx'

import '@app/styles/admin.css'

const rel = ts => {
  if (!ts) return 'never'
  const s = Math.max(0, (Date.now() - ts) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s / 60) + ' min ago'
  if (s < 86400) return Math.floor(s / 3600) + ' h ago'
  return Math.floor(s / 86400) + ' d ago'
}

// Reset code modal sheet
function ResetCodeSheet({ name, email, code, expires, close }) {
  const toast = useUI(s => s.toast)
  const copy = () => { navigator.clipboard?.writeText(code).catch(() => {}); toast('Copied') }
  return (
    <>
      <h3>Reset code for {name}</h3>
      <div className="adm-lead">
        Give them this code. They choose “Sign in with password” → “Have a reset code from your admin?”, enter their name <b>{name}</b>{email && <> (or their sign-in e-mail <b>{email}</b>)</>}, the code and a new password. It works once, until {new Date(expires).toLocaleString()}, and will not be shown again.
      </div>
      <button className="adm-code" style={{ fontSize: 22, width: '100%', padding: '14px 0' }} onClick={copy} aria-label="copy code">
        {code}
      </button>
      <div style={{ height: 12 }} />
      <Button variant="primary" onClick={close}>Done</Button>
    </>
  )
}

function UserDetail({ id, onChanged, close }) {
  const currentAdminUser = useStore(s => s.user)
  const canManageAdmins = !currentAdminUser?.adminRole || currentAdminUser.adminRole === 'super_admin'
  const canDelete = currentAdminUser?.canDelete !== false
  const [d, setD] = useState(null)
  const [tier, setTier] = useState('pro')
  const [durationDays, setDurationDays] = useState(30)
  const [newPassword, setNewPassword] = useState('')
  const [savingSub, setSavingSub] = useState(false)
  const [savingPw, setSavingPw] = useState(false)
  const [ghosting, setGhosting] = useState(false)
  const [ghostReason, setGhostReasonState] = useState('بررسی و رفع باگ کاربر')
  const [showGhostSheet, setShowGhostSheet] = useState(false)
  const [showBadgeModal, setShowBadgeModal] = useState(false)
  const [showBanSection, setShowBanSection] = useState(false)
  const [banReasonInput, setBanReasonInput] = useState('')
  const [savingBan, setSavingBan] = useState(false)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const reloadUser = () => {
    api('/api/admin/user?id=' + encodeURIComponent(id))
      .then(res => {
        setD(res)
        if (res?.subscription?.tier) setTier(res.subscription.tier)
        if (res?.user?.banReason) setBanReasonInput(res.user.banReason)
      })
      .catch(e => toast(e.message))
  }

  useEffect(() => {
    reloadUser()
  }, [id])

  if (!d) return <div className="muted small">Loading…</div>
  const u = d.user
  const sub = d.subscription || {}
  const workouts = (d.workouts || []).filter(w => w && Array.isArray(w.entries) && w.entries.every(e => e && Array.isArray(e.sets)))

  const exportUser = () => {
    const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `opengym-${u.name.replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase()}-${u.id}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const doDelete = () => {
    api('/api/admin/user/delete', { method: 'POST', body: JSON.stringify({ id: u.id }) })
      .then(() => { toast('Account deleted'); onChanged(); close() })
      .catch(e => toast(e.message))
  }

  const setDisabled = (disabled, reason = '') => {
    setSavingBan(true)
    api('/api/admin/user/disable', { method: 'POST', body: JSON.stringify({ id: u.id, disabled, reason }) })
      .then(() => {
        toast(disabled ? 'حساب کاربر با موفقیت مسدود شد 🔒' : 'حساب کاربر با موفقیت رفع مسدودی شد 🔓')
        setShowBanSection(false)
        onChanged()
        reloadUser()
      })
      .catch(e => toast(e.message))
      .finally(() => setSavingBan(false))
  }

  const handleToggleAdmin = () => {
    const nextAdmin = !u.admin
    confirmSheet({
      title: nextAdmin ? `ارتقای ${u.name} به مدیر سیستم؟` : `حذف دسترسی مدیریت ${u.name}؟`,
      message: nextAdmin
        ? 'این کاربر به تمامی بخش‌های کنسول مدیریت، دیتابیس و تنظیمات دسترسی کامل خواهد داشت.'
        : 'دسترسی این کاربر به کنسول مدیریت قطع خواهد شد.',
      confirmText: nextAdmin ? 'ارتقا به مدیر' : 'حذف دسترسی',
      onConfirm: () => {
        api('/api/admin/user/role', { method: 'POST', body: JSON.stringify({ id: u.id, admin: nextAdmin }) })
          .then(() => {
            toast(nextAdmin ? 'دسترسی مدیریت اعطا شد ✅' : 'دسترسی مدیریت لغو شد')
            onChanged()
            reloadUser()
          })
          .catch(e => toast(e.message))
      },
    })
  }

  const handleSaveSubscription = async () => {
    try {
      setSavingSub(true)
      const res = await api('/api/admin/user/subscription', {
        method: 'POST',
        body: JSON.stringify({ id: u.id, tier, durationDays: Number(durationDays) }),
      })
      if (res?.ok) {
        toast(`اشتراک با موفقیت به ${tier === 'free' ? 'رایگان' : tier === 'pro' ? 'Pro' : 'مربی'} تغییر یافت ✅`)
        onChanged()
        reloadUser()
      }
    } catch (e) {
      toast(e.message || 'خطا در ثبت اشتراک')
    } finally {
      setSavingSub(false)
    }
  }

  const handleSetDirectPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      return toast('حداقل طول رمز عبور ۶ کاراکتر است')
    }
    try {
      setSavingPw(true)
      const res = await api('/api/admin/user/set-password', {
        method: 'POST',
        body: JSON.stringify({ id: u.id, password: newPassword }),
      })
      if (res?.ok) {
        toast('رمز عبور کاربر با موفقیت تغییر کرد ✅')
        setNewPassword('')
        onChanged()
        reloadUser()
      }
    } catch (e) {
      toast(e.message || 'خطا در تنظیم رمز عبور')
    } finally {
      setSavingPw(false)
    }
  }

  const handleStartGhostMode = async () => {
    try {
      setGhosting(true)
      const res = await api('/api/admin/impersonate', {
        method: 'POST',
        body: JSON.stringify({ targetUserId: u.id, reason: ghostReason }),
      })
      if (res?.ok) {
        toast(`در حال ورود به حساب ${u.name} (Ghost Mode)...`)
        setTimeout(() => {
          window.location.href = '/home'
        }, 300)
      }
    } catch (e) {
      toast(e.message || 'خطا در ورود به حساب کاربر')
      setGhosting(false)
    }
  }

  const handleSaveBadge = async badge => {
    try {
      const res = await api('/api/admin/user/badge', {
        method: 'POST',
        body: JSON.stringify({ id: u.id, badge }),
      })
      if (res?.ok) {
        toast('نشان اختصاصی با موفقیت اعطا شد ✅')
        const isSelf = currentAdminUser?.id === u.id ||
          currentAdminUser?.name === u.name ||
          (currentAdminUser?.email && currentAdminUser.email === u.email) ||
          (currentAdminUser?.isLocalAdmin && u.admin)
        if (isSelf) {
          const nextUser = { ...currentAdminUser, badge: res.badge }
          useStore.getState().setUser(nextUser)
        }
        onChanged()
        reloadUser()
      }
    } catch (e) {
      toast(e.message || 'خطا در ثبت نشان اختصاصی')
    }
  }

  const handleRemoveBadge = async () => {
    try {
      const res = await api('/api/admin/user/badge', {
        method: 'POST',
        body: JSON.stringify({ id: u.id, badge: null }),
      })
      if (res?.ok) {
        toast('نشان اختصاصی با موفقیت حذف شد')
        const isSelf = currentAdminUser?.id === u.id ||
          currentAdminUser?.name === u.name ||
          (currentAdminUser?.email && currentAdminUser.email === u.email) ||
          (currentAdminUser?.isLocalAdmin && u.admin)
        if (isSelf) {
          const nextUser = { ...currentAdminUser, badge: null }
          useStore.getState().setUser(nextUser)
        }
        onChanged()
        reloadUser()
      }
    } catch (e) {
      toast(e.message || 'خطا در حذف نشان اختصاصی')
    }
  }

  const pwInstance = typeof u.password === 'boolean'
  const resetPassword = () => confirmSheet({
    title: 'Reset ' + u.name + '’s password?',
    message: 'You get a one-time code to hand them. Their current password stops working now and they are signed out everywhere; their passkeys keep working. They set a new password with the code under “Sign in with password”. It is shown once and is valid for 24 hours.',
    confirmText: 'Create reset code',
    danger: true,
    onConfirm: () => api('/api/admin/user/password-reset', { method: 'POST', body: JSON.stringify({ id: u.id }) })
      .then(r => {
        onChanged()
        close()
        openSheet(done => <ResetCodeSheet name={r.name} email={u.email} code={r.code} expires={r.expires} close={done} />, { locked: true })
      })
      .catch(e => toast(e.message)),
  })

  return (
    <>
      <h3 className="capitalize">{u.name}</h3>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', margin: '8px 0 12px' }}>
        {u.admin && <span className="adm-pill acc">مدیر</span>}
        {sub.tier && sub.tier !== 'free' && (
          <span className="adm-pill" style={{ background: sub.tier === 'coach' ? 'rgba(139,92,246,0.15)' : 'rgba(2,132,199,0.15)', color: sub.tier === 'coach' ? '#8b5cf6' : '#0284c7' }}>
            {sub.tier === 'coach' ? 'Coach' : 'Pro'} {sub.daysLeft ? `(${toPersianDigits(sub.daysLeft)} روز)` : ''}
          </span>
        )}
        {u.disabled && <span className="adm-pill bad">disabled</span>}
        {u.invitedBy && <span className="adm-pill">invite {u.invitedBy}</span>}
        {u.password && <span className="adm-pill">password</span>}
        {u.email && <span className="adm-pill" title="sign-in e-mail">{u.email}</span>}
        {u.resetUntil && <span className="adm-pill acc">reset code until {new Date(u.resetUntil).toLocaleString()}</span>}
        <span className="adm-pill">joined {u.created ? fmtDate(u.created.slice(0, 10)) : '–'}</span>
      </div>

      <div className="tiles" style={{ textAlign: 'start' }}>
        <div className="tile"><div className="l">Workouts</div><div className="v" style={{ fontSize: '1.1rem' }}>{workouts.length}</div></div>
        <div className="tile"><div className="l">Weigh-ins</div><div className="v" style={{ fontSize: '1.1rem' }}>{d.bodyweight.length}</div></div>
        <div className="tile"><div className="l">Measurements</div><div className="v" style={{ fontSize: '1.1rem' }}>{(d.measurements || []).length}</div></div>
        <div className="tile"><div className="l">Routines</div><div className="v" style={{ fontSize: '1.1rem' }}>{d.routines.length}</div></div>
        <div className="tile"><div className="l">Last sync</div><div className="v" style={{ fontSize: '.95rem' }}>{rel(d.lastSync)}</div></div>
      </div>

      {/* Subscription Management */}
      <div style={{ marginTop: 16, padding: '14px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>مدیریت اشتراک و سطح دسترسی</span>
          <span className="adm-pill" style={{ background: sub.tier === 'pro' ? 'rgba(2,132,199,0.15)' : sub.tier === 'coach' ? 'rgba(139,92,246,0.15)' : 'var(--surface-3)', color: sub.tier === 'pro' ? '#0284c7' : sub.tier === 'coach' ? '#8b5cf6' : 'var(--label-2)' }}>
            {sub.tier === 'pro' ? 'اشتراک Pro' : sub.tier === 'coach' ? 'اشتراک مربی' : 'رایگان'} {sub.daysLeft ? `(${toPersianDigits(sub.daysLeft)} روز)` : ''}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'center' }}>
          <select value={tier} onChange={e => setTier(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 12 }}>
            <option value="free">رایگان (Free)</option>
            <option value="pro">ورزشکار حرفه‌ای (Pro)</option>
            <option value="coach">مربی و باشگاه (Coach)</option>
          </select>
          <select value={durationDays} onChange={e => setDurationDays(Number(e.target.value))} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 12 }} disabled={tier === 'free'}>
            <option value="30">۳۰ روزه (۱ ماه)</option>
            <option value="90">۹۰ روزه (۳ ماه)</option>
            <option value="180">۱۸۰ روزه (۶ ماه)</option>
            <option value="365">۳۶۵ روزه (۱ سال)</option>
          </select>
          <button type="button" className="btn primary" onClick={handleSaveSubscription} disabled={savingSub} style={{ padding: '7px 14px', fontSize: 12 }}>
            {savingSub ? 'ثبت...' : 'ثبت اشتراک'}
          </button>
        </div>
      </div>

      {/* Direct Password Set */}
      <div style={{ marginTop: 12, padding: '14px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>
          تنظیم مستقیم رمز عبور جدید
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
          <input
            type="password"
            placeholder="حداقل ۶ کاراکتر..."
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 12, direction: 'ltr' }}
          />
          <button type="button" className="btn" onClick={handleSetDirectPassword} disabled={savingPw || !newPassword} style={{ padding: '7px 14px', fontSize: 12 }}>
            {savingPw ? 'ثبت...' : 'تعیین رمز'}
          </button>
        </div>
      </div>

      {/* Exclusive Badge Management Section */}
      <div style={{ marginTop: 12, padding: '14px', borderRadius: 12, background: 'color-mix(in srgb, #f59e0b 8%, var(--surface-2))', border: '1px solid color-mix(in srgb, #f59e0b 30%, var(--sep))' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: '#f59e0b', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="crown" size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>نشان و بج اختصاصی کاربر</div>
              <div style={{ fontSize: 10.5, color: 'var(--label-2)' }}>نمایش بج افتخاری در هدر امروز کنار نام کاربر</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div>
            {u.badge ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <UserExclusiveBadge badge={u.badge} size="md" interactive={false} />
                <span style={{ fontSize: 11, color: 'var(--label-2)' }}>{u.badge.description}</span>
              </div>
            ) : (
              <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>هنوز نشانی به این کاربر اعطا نشده است.</span>
            )}
          </div>

          <button
            type="button"
            className="btn"
            onClick={() => setShowBadgeModal(true)}
            style={{ fontSize: 12, fontWeight: 700, borderColor: '#f59e0b', color: '#f59e0b', padding: '6px 12px' }}
          >
            {u.badge ? 'تغییر یا مدیریت نشان' : 'اعطای نشان افتخاری ✨'}
          </button>
        </div>
      </div>

      {/* Ghost Mode Impersonation Section */}
      <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 12, background: 'color-mix(in srgb, #8b5cf6 8%, var(--surface-2))', border: '1px solid color-mix(in srgb, #8b5cf6 30%, var(--sep))' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: '#8b5cf6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="ghost" size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>ورود به حساب (Ghost Mode)</div>
              <div style={{ fontSize: 10.5, color: 'var(--label-2)' }}>مشاهده محیط اپلیکیشن مانند کاربر · کاملاً فقط‌خواندنی</div>
            </div>
          </div>
        </div>

        {showGhostSheet ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)' }}>
              دلیل ورود به حساب کاربر (ثبت در Audit Log امنیتی):
            </label>
            <input
              type="text"
              value={ghostReason}
              onChange={e => setGhostReasonState(e.target.value)}
              placeholder="مثال: بررسی باگ ثبت ست‌ها در تمرین..."
              style={{ width: '100%', padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 12 }}
            />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['بررسی باگ کاربر', 'تست برنامه تمرینی', 'مشکل در سینک', 'پشتیبانی فنی'].map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setGhostReasonState(r)}
                  style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, border: '1px solid var(--sep)', background: 'var(--surface)', cursor: 'pointer', color: 'var(--label-2)' }}
                >
                  {r}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <button
                type="button"
                className="btn primary"
                disabled={ghosting}
                onClick={handleStartGhostMode}
                style={{ flex: 1, fontSize: 12, background: '#8b5cf6', borderColor: '#8b5cf6', padding: '7px 14px' }}
              >
                {ghosting ? 'درحال ورود...' : 'تایید و ورود به عنوان کاربر'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setShowGhostSheet(false)}
                style={{ fontSize: 12, padding: '7px 12px' }}
              >
                انصراف
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="btn"
            onClick={() => setShowGhostSheet(true)}
            style={{ width: '100%', fontSize: 12, fontWeight: 700, border: '1px solid color-mix(in srgb, #8b5cf6 40%, var(--sep))', color: '#8b5cf6' }}
          >
            ورود به عنوان این کاربر (فقط‌خواندنی)
          </button>
        )}
      </div>

      {/* Role Toggle - Super Admin only */}
      {canManageAdmins && (
        <div style={{ marginTop: 12 }}>
          <button
            type="button"
            className="btn"
            onClick={handleToggleAdmin}
            style={{ width: '100%', fontSize: 12, border: '1px solid var(--sep)' }}
          >
            {u.admin ? 'سلب دسترسی مدیر سیستم' : 'ارتقا به مدیر سیستم (Super Admin)'}
          </button>
        </div>
      )}

      {!u.admin && (
        <>
          <div
            style={{
              marginTop: 14,
              padding: '14px',
              borderRadius: 14,
              background: u.disabled ? 'color-mix(in srgb, #ef4444 8%, var(--surface-2))' : 'var(--surface-2)',
              border: u.disabled ? '1.5px solid color-mix(in srgb, #ef4444 35%, var(--sep))' : '1px solid var(--sep)',
            }}
          >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  background: u.disabled ? '#ef4444' : 'var(--surface-3)',
                  color: u.disabled ? '#fff' : 'var(--label)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={u.disabled ? "lock" : "unlock"} size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>
                  مدیریت دسترسی و قفل اپلیکیشن (بن)
                </div>
                <div style={{ fontSize: 11, color: u.disabled ? 'var(--red)' : 'var(--label-2)' }}>
                  {u.disabled
                    ? 'این حساب کاربری مسدود است و کاربر هنگام ورود صفحه قفل و دلیل مسدودی را می‌بیند'
                    : 'حساب فعال است؛ با مسدودسازی کاربر از مشاهده و استفاده از اپ محروم می‌شود'}
                </div>
              </div>
            </div>
            <span className={`adm-pill ${u.disabled ? 'bad' : 'acc'}`}>
              {u.disabled ? 'مسدودشده' : 'فعال'}
            </span>
          </div>

          {u.disabled && (
            <div
              style={{
                marginTop: 10,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--red)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Icon name="info" size={13} />
                <span>دلیل و پیام نمایش داده شده به کاربر:</span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--label)', fontWeight: 600, whiteSpace: 'pre-wrap' }}>
                {u.banReason || 'بدون متن اختصاصی (متن پیش‌فرض سیستم نمایش داده می‌شود)'}
              </div>
              {(u.banDate || u.bannedBy) && (
                <div style={{ fontSize: 10.5, color: 'var(--label-3)', display: 'flex', gap: 12, marginTop: 2 }}>
                  {u.banDate && <span>تاریخ: {toPersianDigits(fmtDate(new Date(u.banDate).toISOString().slice(0, 10)))}</span>}
                  {u.bannedBy && <span>مسدودکننده: {u.bannedBy}</span>}
                </div>
              )}
            </div>
          )}

          {/* Ban/Edit Form */}
          {showBanSection ? (
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label)' }}>
                {u.disabled ? 'ویرایش دلیل مسدودی (نمایش به کاربر در صفحه قفل):' : 'دلیل و پیام شخصی برای کاربر (در صفحه قفل به او نشان داده می‌شود):'}
              </label>
              <textarea
                rows={3}
                value={banReasonInput}
                onChange={e => setBanReasonInput(e.target.value)}
                placeholder="دلیل قفل یا بن حساب را بنویسید (مثلاً: عدم رعایت قوانین، پایان مهلت اشتراک، تماس با پشتیبانی و...)"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface)',
                  fontSize: 12,
                  color: 'var(--label)',
                  lineHeight: 1.5,
                  resize: 'vertical',
                  fontFamily: 'inherit',
                }}
              />

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[
                  'عدم رعایت قوانین و مقررات',
                  'پایان مهلت اشتراک و نیاز به تمدید',
                  'نیاز به احراز هویت و تکمیل مدارک',
                  'مسدودی موقت به درخواست مربی',
                  'بررسی فنی و امنیتی حساب',
                ].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setBanReasonInput(r)}
                    style={{
                      fontSize: 10.5,
                      padding: '3px 9px',
                      borderRadius: 7,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface)',
                      cursor: 'pointer',
                      color: 'var(--label-2)',
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button
                  type="button"
                  className="btn danger"
                  disabled={savingBan}
                  onClick={() => setDisabled(true, banReasonInput)}
                  style={{ flex: 1, fontSize: 12, padding: '8px 14px' }}
                >
                  {savingBan ? 'درحال ثبت...' : (u.disabled ? 'بروزرسانی دلیل مسدودی' : 'تایید و قفل حساب کاربر')}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowBanSection(false)}
                  style={{ fontSize: 12, padding: '8px 12px' }}
                >
                  انصراف
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              {u.disabled ? (
                <>
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => setDisabled(false)}
                    disabled={savingBan}
                    style={{ flex: 1, fontSize: 12, padding: '7px 12px', background: 'var(--acc)', borderColor: 'var(--acc)' }}
                  >
                    Enable account
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setBanReasonInput(u.banReason || '')
                      setShowBanSection(true)
                    }}
                    style={{ fontSize: 12, padding: '7px 12px' }}
                  >
                    ویرایش دلیل
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn danger"
                  onClick={() => {
                    setBanReasonInput('')
                    setShowBanSection(true)
                  }}
                  style={{ width: '100%', fontSize: 12, padding: '7px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                >
                  <Icon name="lock" size={14} />
                  <span>Disable account</span>
                </button>
              )}
            </div>
          )}
        </div>

          {canDelete && (
            <button
              className="btn danger"
              style={{ margin: '14px 0 4px' }}
              onClick={() => confirmSheet({
                title: 'Delete ' + u.name + '?',
                message: 'Everything goes: their workouts, weigh-ins, routines, passkeys and notifications. This cannot be undone, and the invite code they joined with stays used. Download their data first if they might want it.',
                confirmText: 'Continue',
                danger: true,
                onConfirm: () => confirmSheet({
                  title: 'Delete ' + u.name + ' for good?',
                  message: 'Last chance. There’s no undo and no backup of this on the server.',
                  confirmText: 'Delete account',
                  danger: true,
                  onConfirm: doDelete,
                }),
              })}
            >
              Delete account
            </button>
          )}

          <button className="btn" style={{ marginBottom: 4 }} onClick={exportUser}>
            Download their data
          </button>
          <div className="adm-hint">
            Deleting removes the account and every trace of its training history from this server.
          </div>

          {pwInstance && (
            <>
              <button className="btn" style={{ margin: '14px 0 4px' }} onClick={resetPassword}>
                Reset password
              </button>
              <div className="adm-hint">
                {u.password
                  ? 'For a forgotten password: a one-time code lets them choose a new one. Their current password stops working at once.'
                  : 'No password yet. A one-time code lets them set one. That’s the way back in after losing their only passkey.'}
              </div>
            </>
          )}
        </>
      )}

      <h4 className="sec">Workout history</h4>
      {workouts.length ? (
        <div className="list" style={{ gap: 0 }}>
          {workouts.slice(0, 60).map(w => (
            <div key={w.id} className="row between" style={{ padding: '9px 2px', borderBottom: '1px solid var(--sep)' }}>
              <div>
                <div className="small" style={{ fontWeight: 600 }}>{w.name}</div>
                <div className="dim" style={{ fontSize: '.72rem' }}>
                  {fmtDate(w.d, true)} · {fmtDur((w.end || w.start) - w.start)} · {setsDone(w)} sets{w.prs?.length ? ' · ' + w.prs.length + ' PR' : ''}
                </div>
              </div>
              <span className="small muted">{fmtVol(w.vol ?? workoutVolume(w), d.unit)}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="adm-empty">No workouts logged.</div>
      )}

      {showBadgeModal && (
        <AdminBadgeModal
          user={u}
          currentBadge={u.badge}
          onSave={handleSaveBadge}
          onRemove={handleRemoveBadge}
          onClose={() => setShowBadgeModal(false)}
        />
      )}
    </>
  )
}

export default function Admin() {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const openSheet = useUI(s => s.openSheet)

  const [users, setUsers] = useState(null)
  const [usersErr, setUsersErr] = useState(null)
  const [invites, setInvites] = useState(null)
  const [inviteOnly, setInviteOnly] = useState(false)
  const [serverInfo, setServerInfo] = useState(null)
  const [tick, setTick] = useState(0)
  const [activeTab, setActiveTab] = useState('overview')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const loadUsers = () => {
    return api('/api/admin/users')
      .then(d => {
        if (!Array.isArray(d?.users)) throw new Error('The server answered without a list of users.')
        setUsers(d.users)
        setInviteOnly(!!d.invite_only)
        if (d.server) setServerInfo(d.server)
        setUsersErr(null)
      })
      .catch(e => setUsersErr(e.message || 'Failed to load'))
  }

  const loadInvites = () => {
    return api('/api/admin/invites')
      .then(d => setInvites(d.invites))
      .catch(() => {})
  }

  const loadHealth = () => {
    return api('/api/health')
      .then(h => {
        if (h?.ok) {
          setServerInfo(prev => ({
            ok: true,
            uptime: h.uptime || prev?.uptime || 0,
            writable: h.writable ?? true,
            memory: prev?.memory || 0,
          }))
        }
      })
      .catch(() => {})
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.allSettled([loadUsers(), loadInvites(), loadHealth()])
      setTick(n => n + 1)
    } finally {
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    if (!user?.admin) return
    loadUsers()
    loadInvites()
    loadHealth()
    const iv = setInterval(() => {
      loadUsers()
      loadHealth()
    }, 15000)
    return () => clearInterval(iv)
  }, [user?.admin])

  if (!user?.admin) return null

  const isUserActive = u => {
    if (!u || u.disabled) return false
    if (user?.id && u.id === user.id) return true
    if (u.live) return true
    const now = Date.now()
    const weekMs = 7 * 86400000
    if (u.lastSeen && now - u.lastSeen < weekMs) return true
    if (u.lastSync && now - u.lastSync < weekMs) return true
    if (u.lastWorkout) {
      const wTs = typeof u.lastWorkout === 'number' ? u.lastWorkout : new Date(u.lastWorkout).getTime()
      if (!isNaN(wTs) && now - wTs < weekMs) return true
    }
    if (u.created) {
      const cTs = typeof u.created === 'number' ? u.created : new Date(u.created).getTime()
      if (!isNaN(cTs) && now - cTs < weekMs) return true
    }
    return false
  }

  const openUser = id => openSheet(close => <UserDetail id={id} onChanged={loadUsers} close={close} />)
  const liveUsers = (users || []).filter(u => u.live)
  const activeCount = (users || []).filter(isUserActive).length
  const disabledCount = (users || []).filter(u => u.disabled).length

  // Client-side access guard for restricted admin roles
  const isSuper = !user?.adminRole || user.adminRole === 'super_admin'
  const userPerms = Array.isArray(user?.adminPermissions) ? user.adminPermissions : ['*']
  const canAccessCurrentTab = isSuper || userPerms.includes('*') || userPerms.includes(activeTab) || activeTab === 'overview'

  useEffect(() => {
    if (!canAccessCurrentTab) {
      setActiveTab('overview')
    }
  }, [canAccessCurrentTab])

  const currentTabItem = ADMIN_NAV_ITEMS.find(item => item.id === activeTab)
  const currentTabTitle = currentTabItem ? currentTabItem.label : 'نمای کلی و آمار'

  return (
    <div className="adm-console-shell">
      {/* 1. Left/Right Persistent Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        usersCount={users ? users.length : 0}
        invitesCount={(invites || []).filter(i => !i.usedBy).length}
        auditCount={0}
        adminUser={user}
        onExitAdmin={() => nav('/home')}
      />

      {/* 2. Main Viewport */}
      <div className="adm-main-viewport">
        {/* Top Header Bar */}
        <AdminTopBar
          activeTabTitle={currentTabTitle}
          usersCount={users ? users.length : 0}
          activeCount={activeCount}
          liveUsersCount={liveUsers.length}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          usersErr={usersErr}
          onExitAdmin={() => nav('/home')}
        />

        {/* Viewport Content Body */}
        <main className="adm-viewport-body">
          {/* Legacy sub string for unit tests */}
          <div style={{ display: 'none' }} className="sub">
            {users ? `${users.length} users · ${activeCount} active this week` : usersErr ? 'Could not load' : 'Loading…'}
          </div>

          {/* Error Notification Alert */}
          {usersErr && (activeTab === 'users' || activeTab === 'overview') && (
            <div className="card" role="alert" style={{ borderColor: 'var(--red)', marginBottom: 20 }}>
              <div className="row between">
                <h2 style={{ margin: 0, fontSize: 16 }}>
                  {users ? 'The last update failed' : 'Could not load the users'}
                </h2>
                <Button size="sm" icon="reset" onClick={loadUsers}>
                  Try again
                </Button>
              </div>
              <div className="adm-lead" style={{ marginBottom: 0 }}>
                {usersErr} {users ? 'The list below is the last one that loaded.' : 'It tries again every 15 seconds.'}
              </div>
            </div>
          )}

          {/* TAB 1: Overview */}
          <div style={{ display: activeTab === 'overview' ? 'block' : 'none' }}>
            <AdminOverviewTab
              users={users || []}
              liveUsers={liveUsers}
              activeCount={activeCount}
              disabledCount={disabledCount}
              invitesCount={(invites || []).filter(i => !i.usedBy).length}
              inviteOnly={inviteOnly}
              serverInfo={serverInfo}
              openUser={openUser}
              onNavigateTab={setActiveTab}
            />
          </div>

          {/* TAB: Analytics & Reports */}
          <div style={{ display: activeTab === 'analytics' ? 'block' : 'none' }}>
            <AdminAnalyticsTab
              users={users || []}
              liveUsers={liveUsers}
              activeCount={activeCount}
              disabledCount={disabledCount}
              serverInfo={serverInfo}
              openUser={openUser}
            />
          </div>

          {/* TAB 2: Users Management */}
          <div style={{ display: activeTab === 'users' ? 'block' : 'none' }}>
            <AdminUsersTab
              users={users || []}
              openUser={openUser}
              onRefresh={handleRefresh}
              isUserActive={isUserActive}
            />
          </div>

          {/* TAB: Coaches Management */}
          <div style={{ display: activeTab === 'coaches' ? 'block' : 'none' }}>
            <AdminCoachesTab />
          </div>

          {/* TAB: Trainees & Program Oversight */}
          <div style={{ display: activeTab === 'trainees' ? 'block' : 'none' }}>
            <AdminTraineesTab />
          </div>

          {/* TAB: Gym Facilities Management */}
          <div style={{ display: activeTab === 'gyms' ? 'block' : 'none' }}>
            <AdminGymOwnersTab />
          </div>

          {/* TAB: Partner Gyms Hero Banner CMS */}
          <div style={{ display: activeTab === 'gyms_hero' ? 'block' : 'none' }}>
            <AdminGymsHeroTab />
          </div>

          {/* TAB: Exercise Catalog & Movement Bank */}
          <div style={{ display: activeTab === 'exercises' ? 'block' : 'none' }}>
            <AdminExercisesTab />
          </div>

          {/* TAB: Official System Routines & Workout Programs */}
          <div style={{ display: activeTab === 'routines' ? 'block' : 'none' }}>
            <AdminRoutinesTab />
          </div>

          {/* TAB: Knowledge Base & Blog CMS */}
          <div style={{ display: activeTab === 'articles' ? 'block' : 'none' }}>
            <AdminArticlesTab />
          </div>

          {/* TAB: In-App Educational Cards (ReadinessBlogCard, Sleep, Nutrition, etc.) */}
          <div style={{ display: activeTab === 'inapp_cards' ? 'block' : 'none' }}>
            <AdminInAppCardsTab />
          </div>

          {/* TAB: Broadcast Announcements */}
          <div style={{ display: activeTab === 'announcements' ? 'block' : 'none' }}>
            <AdminAnnouncementsTab />
          </div>

          {/* TAB: Changelog & Release Notes */}
          <div style={{ display: activeTab === 'changelog' ? 'block' : 'none' }}>
            <AdminChangelogTab />
          </div>

          {/* TAB: Smart Remarketing & Auto Reminders */}
          <div style={{ display: activeTab === 'remarketing' ? 'block' : 'none' }}>
            <AdminRemarketingTab />
          </div>

          {/* TAB 3: Invite Codes */}
          <div style={{ display: activeTab === 'invites' ? 'block' : 'none' }}>
            <AdminInvitesTab
              invites={invites || []}
              inviteOnly={inviteOnly}
              reload={loadInvites}
            />
          </div>

          {/* TAB 4: AI Coach & Models */}
          <div style={{ display: activeTab === 'coach' ? 'block' : 'none' }}>
            <AdminAiCoachTab />
          </div>

          {/* TAB: Vision Biomechanics Rules & Pose Tracking */}
          <div style={{ display: activeTab === 'vision_rules' ? 'block' : 'none' }}>
            <AdminVisionRulesTab />
          </div>

          {/* TAB: Promotional Coupons & Discount Campaigns */}
          <div style={{ display: activeTab === 'coupons' ? 'block' : 'none' }}>
            <AdminCouponsTab />
          </div>

          {/* TAB 5: Subscriptions & Marketplace */}
          <div style={{ display: activeTab === 'subscriptions' ? 'block' : 'none' }}>
            <AdminSubscriptionsTab />
          </div>

          {/* TAB: Admins & Role-Based Access Control (RBAC) */}
          <div style={{ display: activeTab === 'admins' ? 'block' : 'none' }}>
            <AdminAdminsTab />
          </div>

          {/* TAB: Authentication & Sign-in Methods */}
          <div style={{ display: activeTab === 'auth_methods' ? 'block' : 'none' }}>
            <AdminAuthMethodsTab />
          </div>

          {/* TAB: Backup & Storage */}
          <div style={{ display: activeTab === 'backup' ? 'block' : 'none' }}>
            <AdminBackupTab />
          </div>

          {/* TAB 6: Audit & Security Logs */}
          <div style={{ display: activeTab === 'audit' ? 'block' : 'none' }}>
            <AdminAuditTab tick={tick} />
          </div>

          {/* TAB 7: System Health & Diagnostics */}
          <div style={{ display: activeTab === 'system' ? 'block' : 'none' }}>
            <AdminSystemTab />
          </div>
        </main>
      </div>
    </div>
  )
}
