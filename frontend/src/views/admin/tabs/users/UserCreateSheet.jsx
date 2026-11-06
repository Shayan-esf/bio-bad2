import React, { useState } from 'react'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import UserCreateModal from './UserCreateModal.jsx'

const EMPTY = { name: '', email: '', password: '', tier: 'pro', days: 30, isAdmin: false, adminRole: 'content_manager' }

// A sheet's body only re-renders with its own state, so the create form — and the in-flight flag
// that locks the backdrop while the POST runs — live here instead of in the users tab.
function UserCreateSheet({ canManageAdmins, onCreated, close, lock }) {
  const toast = useUI(s => s.toast)
  const [form, setForm] = useState(EMPTY)
  const [creating, setCreating] = useState(false)
  const set = key => value => setForm(f => ({ ...f, [key]: value }))

  const submit = async e => {
    e?.preventDefault()
    if (creating) return
    if (!form.name.trim()) return toast('نام کاربر الزامی است')
    if (form.password && form.password.length < 6) return toast('حداقل طول رمز عبور ۶ کاراکتر است')

    try {
      setCreating(true)
      lock(true)
      const res = await api('/api/admin/user/create', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim() || undefined,
          password: form.password || undefined,
          tier: form.tier,
          daysLeft: form.tier === 'free' ? 0 : Number(form.days),
          admin: form.isAdmin,
          adminRole: form.isAdmin ? form.adminRole : undefined,
        }),
      })

      if (res?.ok) {
        toast(`حساب کاربری «${res.user.name}» با موفقیت ساخته شد ✅`)
        setForm(EMPTY)
        onCreated?.()
        close()
      }
    } catch (err) {
      toast(err.message || 'خطا در ثبت کاربر جدید')
    } finally {
      setCreating(false)
      lock(false)
    }
  }

  return (
    <UserCreateModal
      creating={creating}
      canManageAdmins={canManageAdmins}
      onClose={close}
      onSubmit={submit}
      name={form.name}
      onNameChange={set('name')}
      email={form.email}
      onEmailChange={set('email')}
      password={form.password}
      onPasswordChange={set('password')}
      tier={form.tier}
      onTierChange={set('tier')}
      days={form.days}
      onDaysChange={set('days')}
      isAdmin={form.isAdmin}
      onIsAdminChange={set('isAdmin')}
      adminRole={form.adminRole}
      onAdminRoleChange={set('adminRole')}
    />
  )
}

export function openUserCreate({ canManageAdmins = false, onCreated } = {}) {
  const { openSheet } = useUI.getState()
  // openSheet hands the renderer only `close`, so the lock is reached through the handle it returns.
  const handle = openSheet(
    close => (
      <UserCreateSheet
        canManageAdmins={canManageAdmins}
        onCreated={onCreated}
        close={close}
        lock={v => handle.lock(v)}
      />
    ),
    { kind: 'center' }
  )
  return handle
}
