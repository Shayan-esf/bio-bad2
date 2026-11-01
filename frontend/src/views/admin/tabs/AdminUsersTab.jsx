import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { setGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'
import { filterUsers, userFilterCounts } from './users/userFilters.js'
import UsersToolbar from './users/UsersToolbar.jsx'
import UsersTable from './users/UsersTable.jsx'
import UserCreateModal from './users/UserCreateModal.jsx'

export default function AdminUsersTab({
  users = [],
  openUser,
  onRefresh,
  isUserActive,
}) {
  const toast = useUI(s => s.toast)
  const nav = useNavigate()
  const currentUser = useStore(s => s.user)
  const canManageAdmins = !currentUser?.adminRole || currentUser.adminRole === 'super_admin'
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all') // all | live | active | pro | coach | admin | disabled
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)

  // New User Form State
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newTier, setNewTier] = useState('pro')
  const [newDays, setNewDays] = useState(30)
  const [newIsAdmin, setNewIsAdmin] = useState(false)
  const [newAdminRole, setNewAdminRole] = useState('content_manager')

  const handleQuickGhost = u => {
    confirmSheet({
      title: `ورود به حساب ${u.name} (Ghost Mode)؟`,
      message: 'شما در حالت کاملاً فقط‌خواندنی (Read-Only) وارد حساب این کاربر می‌شوید تا وضعیت و باگ‌های گزارش‌شده را بررسی کنید. تمامی صفحات مشاهده‌شده در لاگ امنیتی (Audit Log) ثبت خواهد شد.',
      confirmText: 'ورود به حساب (Ghost Mode)',
      onConfirm: async () => {
        try {
          const res = await api('/api/admin/impersonate', {
            method: 'POST',
            body: JSON.stringify({ targetUserId: u.id, reason: 'بررسی سریع از پنل کاربران' }),
          })
          if (res?.ok) {
            toast(`در حال ورود به حساب ${u.name}...`)
            setTimeout(() => {
              window.location.href = '/home'
            }, 300)
          }
        } catch (e) {
          toast(e.message || 'خطا در ورود به حساب کاربر')
        }
      },
    })
  }

  const handleOpenCoachPanel = u => {
    setGhostCoach({ id: u.id, name: u.name, phone: u.phone, email: u.email, specialty: 'مربی رسمی بیوپاد' })
    toast(`حالت گوست فعال شد: مشاهده پنل مربیگری «${u.name}»`)
    nav('/coach/trainees')
  }

  const handleCreateUser = async e => {
    e?.preventDefault()
    if (!newName.trim()) return toast('نام کاربر الزامی است')
    if (newPassword && newPassword.length < 6) return toast('حداقل طول رمز عبور ۶ کاراکتر است')

    try {
      setCreating(true)
      const res = await api('/api/admin/user/create', {
        method: 'POST',
        body: JSON.stringify({
          name: newName.trim(),
          email: newEmail.trim() || undefined,
          password: newPassword || undefined,
          tier: newTier,
          daysLeft: newTier === 'free' ? 0 : Number(newDays),
          admin: newIsAdmin,
          adminRole: newIsAdmin ? newAdminRole : undefined,
        }),
      })

      if (res?.ok) {
        toast(`حساب کاربری «${res.user.name}» با موفقیت ساخته شد ✅`)
        setShowCreateModal(false)
        setNewName('')
        setNewEmail('')
        setNewPassword('')
        setNewTier('pro')
        setNewDays(30)
        setNewIsAdmin(false)
        setNewAdminRole('content_manager')
        onRefresh?.()
      }
    } catch (err) {
      toast(err.message || 'خطا در ثبت کاربر جدید')
    } finally {
      setCreating(false)
    }
  }

  const filteredUsers = filterUsers(users, filter, search, isUserActive)
  const counts = userFilterCounts(users, isUserActive)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <UsersToolbar
        filteredCount={filteredUsers.length}
        counts={counts}
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        onCreateClick={() => setShowCreateModal(true)}
      />

      <UsersTable
        users={filteredUsers}
        openUser={openUser}
        search={search}
        onClearSearch={() => setSearch('')}
        onQuickGhost={handleQuickGhost}
        onOpenCoach={handleOpenCoachPanel}
      />

      {showCreateModal && (
        <UserCreateModal
          creating={creating}
          canManageAdmins={canManageAdmins}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateUser}
          name={newName}
          onNameChange={setNewName}
          email={newEmail}
          onEmailChange={setNewEmail}
          password={newPassword}
          onPasswordChange={setNewPassword}
          tier={newTier}
          onTierChange={setNewTier}
          days={newDays}
          onDaysChange={setNewDays}
          isAdmin={newIsAdmin}
          onIsAdminChange={setNewIsAdmin}
          adminRole={newAdminRole}
          onAdminRoleChange={setNewAdminRole}
        />
      )}
    </div>
  )
}
