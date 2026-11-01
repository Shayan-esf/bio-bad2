import Icon from '@shared/ui/Icon.jsx'
import React, { useState } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { SECTION_DEFINITIONS } from '@data/admin/admin-labels.js'

export function AdminRoleModalSheet({
  close,
  roles,
  adminToEdit = null,
  currentAdmin,
  onSaved,
}) {
  const toast = useUI(s => s.toast)
  const isEditing = !!adminToEdit

  // Form states
  const [userName, setUserName] = useState(adminToEdit?.name || '')
  const [userEmail, setUserEmail] = useState(adminToEdit?.email || '')
  const [userPassword, setUserPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState(adminToEdit?.adminRole || 'content_manager')
  const [permissions, setPermissions] = useState(() => {
    if (adminToEdit?.adminPermissions) return [...adminToEdit.adminPermissions]
    const tmpl = roles[adminToEdit?.adminRole || 'content_manager']
    return tmpl ? [...tmpl.permissions] : ['overview', 'exercises', 'routines', 'articles', 'announcements']
  })
  const [canEdit, setCanEdit] = useState(adminToEdit?.canEdit ?? true)
  const [canDelete, setCanDelete] = useState(adminToEdit?.canDelete ?? false)
  const [saving, setSaving] = useState(false)

  // Handle template selection
  const handleSelectTemplate = roleKey => {
    setSelectedRole(roleKey)
    const tmpl = roles[roleKey]
    if (tmpl && roleKey !== 'custom') {
      setPermissions([...tmpl.permissions])
      setCanEdit(tmpl.canEdit)
      setCanDelete(tmpl.canDelete)
    }
  }

  const toggleSection = secId => {
    if (selectedRole !== 'custom') setSelectedRole('custom')
    setPermissions(prev => {
      if (prev.includes('*')) {
        return SECTION_DEFINITIONS.map(s => s.id).filter(id => id !== secId)
      }
      if (prev.includes(secId)) {
        return prev.filter(x => x !== secId)
      } else {
        return [...prev, secId]
      }
    })
  }

  const selectAllSections = () => {
    setSelectedRole('custom')
    setPermissions(SECTION_DEFINITIONS.map(s => s.id))
  }

  const deselectAllSections = () => {
    setSelectedRole('custom')
    setPermissions([])
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!isEditing && !userName.trim()) {
      toast('نام مدیر جدید الزامی است')
      return
    }

    try {
      setSaving(true)
      if (isEditing) {
        await api('/api/admin/user/admin-role', {
          method: 'POST',
          body: JSON.stringify({
            id: adminToEdit.id,
            admin: true,
            role: selectedRole,
            permissions: selectedRole === 'super_admin' ? ['*'] : permissions,
            canEdit,
            canDelete,
          })
        })
        toast(`نقش و مجوزهای «${adminToEdit.name}» با موفقیت بروزرسانی شد.`)
      } else {
        // Create new admin user
        const res = await api('/api/admin/user/create', {
          method: 'POST',
          body: JSON.stringify({
            name: userName.trim(),
            email: userEmail.trim() || undefined,
            password: userPassword.trim() || undefined,
            admin: true,
            adminRole: selectedRole,
            adminPermissions: selectedRole === 'super_admin' ? ['*'] : permissions,
            canEdit,
            canDelete,
          })
        })
        if (!res?.ok) throw new Error(res?.error || 'خطا در ثبت کاربر')
        toast(`مدیر جدید «${userName}» با نقش تخصصی با موفقیت ایجاد شد.`)
      }
      close()
      if (onSaved) onSaved()
    } catch (err) {
      toast(err.message || 'خطا در ثبت تغییرات دسترسی')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--sep)', paddingBottom: 12 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
            {isEditing ? `ویرایش سطح دسترسی مدیر: ${adminToEdit.name}` : 'تعریف و انتصاب مدیر جدید با نقش تخصصی'}
          </h3>
          <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
            تنظیم نقش‌های سازمانی و تعیین محدودیت دسترسی به تب‌ها و عملیات‌ها
          </div>
        </div>
      </div>

      {/* Basic Profile Inputs (only for new user) */}
      {!isEditing && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 5 }}>
              نام و نام‌خانوادگی مدیر *
            </label>
            <input
              type="text"
              required
              value={userName}
              onChange={e => setUserName(e.target.value)}
              placeholder="مثال: امیر رضایی"
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 9,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12.5,
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 5 }}>
              ایمیل (اختیاری)
            </label>
            <input
              type="email"
              value={userEmail}
              onChange={e => setUserEmail(e.target.value)}
              placeholder="admin@example.com"
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 9,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12.5,
                direction: 'ltr',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 5 }}>
              رمز عبور اولیه
            </label>
            <input
              type="password"
              value={userPassword}
              onChange={e => setUserPassword(e.target.value)}
              placeholder="حداقل ۶ کاراکتر..."
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 9,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12.5,
                direction: 'ltr',
              }}
            />
          </div>
        </div>
      )}

      {/* Role Templates Picker */}
      <div>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 800, marginBottom: 8, color: 'var(--label)' }}>
          انتخاب الگوی نقش سازمانی
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
          {Object.entries(roles).map(([key, tmpl]) => {
            const isSelected = selectedRole === key
            const roleColor = tmpl.color || '#0284c7'
            return (
              <div
                key={key}
                onClick={() => handleSelectTemplate(key)}
                style={{
                  background: isSelected ? `color-mix(in srgb, ${roleColor} 10%, var(--surface))` : 'var(--surface-2)',
                  border: `1.5px solid ${isSelected ? roleColor : 'var(--sep)'}`,
                  borderRadius: 14,
                  padding: '12px 14px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  position: 'relative',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <div style={{ fontWeight: 800, fontSize: 13, color: isSelected ? roleColor : 'var(--label)' }}>
                    {tmpl.titleFa}
                  </div>
                  {isSelected && (
                    <Icon name="check" size={14} style={{ color: roleColor }} />
                  )}
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-3)', lineHeight: 1.45 }}>
                  {tmpl.description}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Operational Flags */}
      <div
        style={{
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          borderRadius: 14,
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={canEdit}
              disabled={selectedRole === 'super_admin'}
              onChange={e => setCanEdit(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#10b981' }}
            />
            <span>مجوز ثبت و ویرایش داده‌ها (Edit)</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={canDelete}
              disabled={selectedRole === 'super_admin'}
              onChange={e => setCanDelete(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#ef4444' }}
            />
            <span style={{ color: canDelete ? '#ef4444' : 'inherit' }}>مجوز حذف دائمی رکوردها (Delete)</span>
          </label>
        </div>

        {selectedRole !== 'super_admin' && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={selectAllSections}
              style={{ background: 'transparent', border: 0, color: 'var(--acc)', fontSize: 11.5, cursor: 'pointer', fontWeight: 700 }}
            >
              انتخاب تمام بخش‌ها
            </button>
            <span style={{ color: 'var(--sep)' }}>|</span>
            <button
              type="button"
              onClick={deselectAllSections}
              style={{ background: 'transparent', border: 0, color: 'var(--label-3)', fontSize: 11.5, cursor: 'pointer' }}
            >
              حذف همه
            </button>
          </div>
        )}
      </div>

      {/* Granular Section Checkboxes */}
      {selectedRole !== 'super_admin' && (
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 800, marginBottom: 8, color: 'var(--label)' }}>
            بخش‌های مجاز برای مشاهده و دسترسی (۱۸ بخش سیستم)
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, maxHeight: 280, overflowY: 'auto', paddingRight: 4 }}>
            {SECTION_DEFINITIONS.map(sec => {
              const isChecked = permissions.includes('*') || permissions.includes(sec.id)
              return (
                <div
                  key={sec.id}
                  onClick={() => toggleSection(sec.id)}
                  style={{
                    background: isChecked ? 'color-mix(in srgb, var(--acc) 10%, var(--surface))' : 'var(--surface-2)',
                    border: `1px solid ${isChecked ? 'var(--acc)' : 'var(--sep)'}`,
                    borderRadius: 10,
                    padding: '8px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => {}}
                    style={{ width: 15, height: 15, accentColor: 'var(--acc)' }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: isChecked ? 'var(--label)' : 'var(--label-2)' }}>
                      {sec.label}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--label-3)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {sec.desc}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Submit Action */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, marginTop: 10, borderTop: '1px solid var(--sep)', paddingTop: 14 }}>
        <button
          type="button"
          onClick={close}
          className="btn"
          style={{ padding: '8px 16px', borderRadius: 10, fontSize: 12.5 }}
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={saving}
          className="btn primary"
          style={{ padding: '8px 20px', borderRadius: 10, fontSize: 12.5, fontWeight: 700 }}
        >
          {saving ? 'در حال ذخیره...' : isEditing ? 'ذخیره و اعمال تغییرات' : 'ایجاد و ثبت مدیر'}
        </button>
      </div>
    </form>
  )
}
