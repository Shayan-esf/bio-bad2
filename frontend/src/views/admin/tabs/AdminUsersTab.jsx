import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { setGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'
import { filterUsers, userFilterCounts } from './users/userFilters.js'
import UsersToolbar from './users/UsersToolbar.jsx'
import UsersTable from './users/UsersTable.jsx'
import { openUserCreate } from './users/UserCreateSheet.jsx'

function escapeCsv(val) {
  const s = String(val ?? '')
  return `"${s.replace(/"/g, '""')}"`
}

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
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])
  const [bulkBusy, setBulkBusy] = useState(false)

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
    setGhostCoach({ id: u.coachId || u.id, userId: u.id, name: u.name, phone: u.phone, email: u.email, specialty: 'مربی رسمی بیوپاد' })
    toast(`حالت گوست فعال شد: مشاهده پنل مربیگری «${u.name}»`)
    nav('/coach/trainees')
  }

  const filteredUsers = filterUsers(users, filter, search, isUserActive)
  const counts = userFilterCounts(users, isUserActive)

  const handleExportCsv = () => {
    if (!filteredUsers.length) {
      toast('کاربری برای خروجی CSV وجود ندارد.')
      return
    }
    const headers = ['شناسه', 'نام', 'ایمیل', 'شماره تماس', 'پلن', 'تعداد تمرین', 'وضعیت']
    const lines = [
      headers.map(escapeCsv).join(','),
      ...filteredUsers.map(u =>
        [
          u.id,
          u.name || '',
          u.email || '',
          u.phone || '',
          u.tier || 'free',
          u.workouts ?? 0,
          u.disabled ? 'مسدود' : 'فعال',
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ]
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `biopad-users-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast(`فایل CSV شامل ${toPersianDigits(filteredUsers.length)} کاربر دانلود شد.`)
  }

  const toggleSelectionMode = () => {
    setSelectionMode(prev => {
      if (prev) setSelectedIds([])
      return !prev
    })
  }

  const toggleSelectUser = id => {
    if (currentUser?.id && id === currentUser.id) return
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const selectableFiltered = filteredUsers.filter(u => !currentUser?.id || u.id !== currentUser.id)
  const allSelected =
    selectableFiltered.length > 0 && selectableFiltered.every(u => selectedIds.includes(u.id))

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([])
      return
    }
    setSelectedIds(selectableFiltered.map(u => u.id))
  }

  const runBulkDisabled = disabled => {
    const targets = selectedIds.filter(id => !currentUser?.id || id !== currentUser.id)
    if (!targets.length) return
    confirmSheet({
      title: disabled
        ? `مسدودسازی گروهی ${toPersianDigits(targets.length)} کاربر؟`
        : `رفع مسدودی گروهی ${toPersianDigits(targets.length)} کاربر؟`,
      message: disabled
        ? 'دسترسی کاربران انتخاب‌شده به اپلیکیشن تا زمان رفع مسدودی قفل خواهد شد.'
        : 'حساب کاربران انتخاب‌شده مجدداً فعال می‌شود.',
      confirmText: disabled ? 'مسدودسازی گروهی' : 'فعال‌سازی گروهی',
      danger: disabled,
      onConfirm: async () => {
        setBulkBusy(true)
        try {
          const results = await Promise.allSettled(
            targets.map(id =>
              api('/api/admin/user/disable', {
                method: 'POST',
                body: JSON.stringify({
                  id,
                  disabled,
                  reason: disabled ? 'مسدودسازی گروهی از کنسول مدیریت' : '',
                }),
              })
            )
          )
          const okCount = results.filter(r => r.status === 'fulfilled').length
          toast(
            disabled
              ? `${toPersianDigits(okCount)} حساب کاربری مسدود شد.`
              : `${toPersianDigits(okCount)} حساب کاربری فعال شد.`
          )
          setSelectedIds([])
          setSelectionMode(false)
          await onRefresh?.()
        } finally {
          setBulkBusy(false)
        }
      },
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <UsersToolbar
        filteredCount={filteredUsers.length}
        counts={counts}
        filter={filter}
        onFilterChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        onCreateClick={() => openUserCreate({ canManageAdmins, onCreated: onRefresh })}
        onExportCsv={handleExportCsv}
        selectionMode={selectionMode}
        onToggleSelectionMode={toggleSelectionMode}
        selectedCount={selectedIds.length}
        allSelected={allSelected}
        selectableCount={selectableFiltered.length}
        onToggleSelectAll={toggleSelectAll}
        onBulkDisable={() => runBulkDisabled(true)}
        onBulkEnable={() => runBulkDisabled(false)}
        bulkBusy={bulkBusy}
      />

      <UsersTable
        users={filteredUsers}
        openUser={openUser}
        search={search}
        onClearSearch={() => setSearch('')}
        onQuickGhost={handleQuickGhost}
        onOpenCoach={handleOpenCoachPanel}
        selectionMode={selectionMode}
        selectedIds={selectedIds}
        currentUserId={currentUser?.id}
        onToggleSelect={toggleSelectUser}
      />
    </div>
  )
}

