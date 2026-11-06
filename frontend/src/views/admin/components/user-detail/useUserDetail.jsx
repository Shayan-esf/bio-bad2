import React, { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { ResetCodeSheet } from '../ResetCodeSheet.jsx'
import AdminBadgeModal from '../AdminBadgeModal.jsx'
import { useUserBadgeActions } from './useUserBadgeActions.js'

export function useUserDetail({ id, onChanged, close }) {
  const currentAdminUser = useStore(s => s.user)
  const canManageAdmins = !currentAdminUser?.adminRole || currentAdminUser.adminRole === 'super_admin'
  const canDelete = currentAdminUser?.canDelete !== false
  const [d, setD] = useState(null)
  const [tier, setTier] = useState('basic')
  const [role, setRole] = useState('athlete')
  const [durationDays, setDurationDays] = useState(30)
  const [newPassword, setNewPassword] = useState('')
  const [savingSub, setSavingSub] = useState(false)
  const [savingPw, setSavingPw] = useState(false)
  const [ghosting, setGhosting] = useState(false)
  const [ghostReason, setGhostReasonState] = useState('بررسی و رفع باگ کاربر')
  const [showGhostSheet, setShowGhostSheet] = useState(false)
  const [showBanSection, setShowBanSection] = useState(false)
  const [banReasonInput, setBanReasonInput] = useState('')
  const [savingBan, setSavingBan] = useState(false)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const reloadUser = () => {
    api('/api/admin/user?id=' + encodeURIComponent(id))
      .then(res => {
        setD(res)
        if (res?.subscription?.tier) {
          const raw = (res.subscription.tier || '').toLowerCase()
          setTier((raw === 'pro' || raw === 'premium') ? 'premium' : (raw === 'free' || raw === 'basic') ? 'basic' : raw)
        }
        if (res?.user?.role) {
          setRole(res.user.role)
        } else if (res?.user?.isCoach) {
          setRole('coach')
        }
        if (res?.user?.banReason) setBanReasonInput(res.user.banReason)
      })
      .catch(e => toast(e.message))
  }

  useEffect(() => {
    reloadUser()
  }, [id])

  const u = d?.user
  const sub = d?.subscription || {}
  const workouts = ((d?.workouts || []).filter(w => w && Array.isArray(w.entries) && w.entries.every(e => e && Array.isArray(e.sets))))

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
        body: JSON.stringify({
          id: u.id,
          tier,
          role,
          durationDays: Number(durationDays),
        }),
      })
      if (res?.ok) {
        const tierName = tier === 'basic' ? 'پایه (رایگان)' : tier === 'plus' ? 'پلاس' : 'پریمیوم'
        const roleName = role === 'coach' ? 'مربی' : role === 'gym_owner' ? 'مدیر باشگاه' : 'ورزشکار'
        toast(`اشتراک به «${tierName}» و رول به «${roleName}» تغییر یافت ✅`)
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

  const { handleSaveBadge, handleRemoveBadge } = useUserBadgeActions({
    u,
    currentAdminUser,
    toast,
    onChanged,
    reloadUser,
  })

  const openBadgeModal = () => {
    openSheet(close => (
      <AdminBadgeModal
        user={u}
        currentBadge={u.badge}
        onSave={handleSaveBadge}
        onRemove={handleRemoveBadge}
        onClose={close}
      />
    ), { kind: 'center' })
  }

  const pwInstance = typeof u?.password === 'boolean'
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

  return {
    d,
    u,
    sub,
    workouts,
    tier,
    setTier,
    role,
    setRole,
    durationDays,
    setDurationDays,
    newPassword,
    setNewPassword,
    savingSub,
    savingPw,
    ghosting,
    ghostReason,
    setGhostReasonState,
    showGhostSheet,
    setShowGhostSheet,
    openBadgeModal,
    showBanSection,
    setShowBanSection,
    banReasonInput,
    setBanReasonInput,
    savingBan,
    canManageAdmins,
    canDelete,
    pwInstance,
    reloadUser,
    exportUser,
    doDelete,
    setDisabled,
    handleToggleAdmin,
    handleSaveSubscription,
    handleSetDirectPassword,
    handleStartGhostMode,
    resetPassword,
  }
}