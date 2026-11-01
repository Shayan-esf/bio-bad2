import AdminBadgeModal from './AdminBadgeModal.jsx'
import Icon from '@shared/ui/Icon.jsx'
import React, { useEffect, useState } from 'react'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'
import { ResetCodeSheet } from './ResetCodeSheet.jsx'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { fmtDate, fmtVol, fmtDur } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { workoutVolume, setsDone } from '@domains/workout/lib/history/history.js'

const rel = ts => {
  if (!ts) return 'never'
  const s = Math.max(0, (Date.now() - ts) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s / 60) + ' min ago'
  if (s < 86400) return Math.floor(s / 3600) + ' h ago'
  return Math.floor(s / 86400) + ' d ago'
}

export function UserDetail({ id, onChanged, close }) {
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
