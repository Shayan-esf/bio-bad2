import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { SECTION_DEFINITIONS } from '@data/admin/admin-labels.js'
import { AdminRoleModalSheet } from './AdminRoleModalSheet.jsx'

export { SECTION_DEFINITIONS }

export default function AdminAdminsTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const [roles, setRoles] = useState({})
  const [admins, setAdmins] = useState([])
  const [currentAdmin, setCurrentAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/roles')
      if (res?.roles) setRoles(res.roles)
      if (Array.isArray(res?.admins)) setAdmins(res.admins)
      if (res?.currentAdmin) setCurrentAdmin(res.currentAdmin)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری اطلاعات مدیران')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleDemote = async (adminId, adminName) => {
    if (!currentAdmin?.isSuper) {
      toast('تنها مدیران کل سیستم اجازه سلب دسترسی ادمین را دارند.')
      return
    }
    if (adminId === currentAdmin?.id) {
      toast('امکان سلب دسترسی مدیریت از حساب خودتان وجود ندارد.')
      return
    }
    if (!confirm(`آیا از سلب دسترسی ادمین از «${adminName}» اطمینان دارید؟`)) return

    try {
      await api('/api/admin/user/admin-role', {
        method: 'POST',
        body: JSON.stringify({ id: adminId, admin: false })
      })
      toast(`دسترسی مدیریت از «${adminName}» با موفقیت سلب شد.`)
      await loadData()
    } catch (err) {
      toast(err.message || 'خطا در سلب دسترسی مدیر')
    }
  }

  const openRoleModal = (adminToEdit = null) => {
    openSheet(close => (
      <AdminRoleModalSheet
        close={close}
        roles={roles}
        adminToEdit={adminToEdit}
        currentAdmin={currentAdmin}
        onSaved={async () => {
          await loadData()
        }}
      />
    ))
  }

  const filteredAdmins = useMemo(() => {
    return admins.filter(a => {
      if (search.trim()) {
        const q = search.toLowerCase()
        const match = a.name?.toLowerCase().includes(q) || a.email?.toLowerCase().includes(q)
        if (!match) return false
      }
      if (roleFilter !== 'all') {
        const r = a.adminRole || 'super_admin'
        if (r !== roleFilter) return false
      }
      return true
    })
  }, [admins, search, roleFilter])

  const superAdminsCount = admins.filter(a => (a.adminRole || 'super_admin') === 'super_admin').length
  const scopedAdminsCount = admins.length - superAdminsCount

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Header & Quick KPI Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 12,
        }}
      >
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 16, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 12, color: 'var(--label-3)' }}>کل مدیران سیستم</div>
            <Icon name="shield" size={16} style={{ color: 'var(--acc)' }} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--label)', marginTop: 6 }}>
            {toPersianDigits(admins.length)} <span style={{ fontSize: 13, fontWeight: 500 }}>مدیر فعال</span>
          </div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 16, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 12, color: 'var(--label-3)' }}>مدیران کل (Super Admin)</div>
            <Icon name="crown" size={16} style={{ color: '#ef4444' }} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#ef4444', marginTop: 6 }}>
            {toPersianDigits(superAdminsCount)} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--label-3)' }}>دسترسی کامل</span>
          </div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 16, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 12, color: 'var(--label-3)' }}>مدیران با نقش تخصصی و محدود</div>
            <Icon name="users" size={16} style={{ color: '#0284c7' }} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#0284c7', marginTop: 6 }}>
            {toPersianDigits(scopedAdminsCount)} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--label-3)' }}>دسترسی محدود</span>
          </div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 16, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 12, color: 'var(--label-3)' }}>قالب‌های استاندارد نقش</div>
            <Icon name="tag" size={16} style={{ color: '#10b981' }} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#10b981', marginTop: 6 }}>
            {toPersianDigits(Object.keys(roles).length || 6)} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--label-3)' }}>الگوی امنیتی</span>
          </div>
        </div>
      </div>

      {/* Filter and Action Bar */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          borderRadius: 16,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 240px' }}>
          <Icon name="magnifier" size={16} style={{ color: 'var(--label-3)' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="جستجوی مدیر (نام، ایمیل)..."
            style={{
              width: '100%',
              background: 'transparent',
              border: 0,
              outline: 'none',
              fontSize: 13,
              color: 'var(--label)',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            style={{
              padding: '7px 12px',
              borderRadius: 10,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              fontSize: 12.5,
              color: 'var(--label)',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="all">همه نقش‌ها و سطوح</option>
            <option value="super_admin">مدیر کل (Super Admin)</option>
            <option value="content_manager">مدیر محتوا و کاتالوگ</option>
            <option value="community_manager">مدیر کاربران و مربیان</option>
            <option value="marketing_manager">مدیر مارکتینگ و رشد</option>
            <option value="support_auditor">ناظر سیستم (Auditor)</option>
            <option value="custom">نقش سفارشی</option>
          </select>

          <button
            type="button"
            onClick={() => openRoleModal(null)}
            className="btn primary"
            disabled={!currentAdmin?.isSuper}
            style={{
              padding: '8px 16px',
              borderRadius: 11,
              fontSize: 12.5,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              opacity: currentAdmin?.isSuper ? 1 : 0.6,
              cursor: currentAdmin?.isSuper ? 'pointer' : 'not-allowed',
            }}
            title={currentAdmin?.isSuper ? 'افزودن ادمین با نقش تخصصی' : 'تنها سوپر ادمین می‌تواند ادمین جدید اضافه کند'}
          >
            <Icon name="plus" size={14} />
            <span>افزودن ادمین با نقش تخصصی</span>
          </button>
        </div>
      </div>

      {/* Admins Grid / Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loading && admins.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)', fontSize: 13 }}>
            در حال بارگذاری لیست مدیران...
          </div>
        ) : filteredAdmins.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)', background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--sep)' }}>
            هیچ مدیری مطابق فیلتر یافت نشد.
          </div>
        ) : (
          filteredAdmins.map(admin => {
            const roleKey = admin.adminRole || 'super_admin'
            const tmpl = roles[roleKey] || roles.super_admin || {}
            const isSuper = roleKey === 'super_admin'
            const roleColor = tmpl.color || (isSuper ? '#ef4444' : '#0284c7')
            const perms = Array.isArray(admin.adminPermissions) ? admin.adminPermissions : ['*']
            const isAllPerms = perms.includes('*')

            return (
              <div
                key={admin.id}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                  borderRadius: 16,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                }}
              >
                {/* Header row: Avatar, Info, Role Badge & Actions */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 200 }}>
                    {(() => {
                      const photo = admin.photoUrl || admin.avatarUrl || admin.photo || (typeof admin.avatar === 'string' && (admin.avatar.startsWith('data:') || admin.avatar.includes('/') || admin.avatar.startsWith('http')) ? admin.avatar : null)
                      const avatarId = admin.avatarId || (!photo && typeof admin.avatar === 'string' && !admin.avatar.includes('/') ? admin.avatar : null)
                      return (
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 14,
                            background: `color-mix(in srgb, ${roleColor} 16%, var(--surface-2))`,
                            color: roleColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: 16,
                            overflow: 'hidden',
                            flexShrink: 0,
                            border: `1px solid color-mix(in srgb, ${roleColor} 30%, transparent)`,
                          }}
                        >
                          {photo ? (
                            <img src={photo} alt={admin.name || 'Admin'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : avatarId ? (
                            <CharacterAvatar id={avatarId} size={44} ring={false} />
                          ) : (
                            admin.name ? admin.name[0] : 'ا'
                          )}
                        </div>
                      )
                    })()}

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 800, fontSize: 15, color: 'var(--label)' }}>
                          {admin.name}
                        </span>
                        {admin.id === currentAdmin?.id && (
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: '2px 7px',
                              borderRadius: 6,
                              background: 'var(--surface-3)',
                              color: 'var(--label-2)',
                            }}
                          >
                            حساب شما
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>{admin.email || 'بدون ایمیل ثبت‌شده'}</span>
                        {admin.assignedBy && (
                          <span>• انتصاب توسط: {admin.assignedBy}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Role Badge and Action buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: `color-mix(in srgb, ${roleColor} 14%, var(--surface-2))`,
                        border: `1px solid color-mix(in srgb, ${roleColor} 30%, transparent)`,
                        color: roleColor,
                        fontSize: 11.5,
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: roleColor }} />
                      <span>{tmpl.titleFa || tmpl.titleEn || roleKey}</span>
                    </div>

                    {currentAdmin?.isSuper && (
                      <>
                        <button
                          type="button"
                          onClick={() => openRoleModal(admin)}
                          className="btn"
                          style={{
                            padding: '6px 12px',
                            borderRadius: 9,
                            fontSize: 11.5,
                            fontWeight: 700,
                            background: 'var(--surface-2)',
                            border: '1px solid var(--sep)',
                            cursor: 'pointer',
                          }}
                        >
                          <Icon name="wrench" size={12} />
                          <span>ویرایش دسترسی</span>
                        </button>

                        {admin.id !== currentAdmin?.id && (
                          <button
                            type="button"
                            onClick={() => handleDemote(admin.id, admin.name)}
                            className="btn danger"
                            style={{
                              padding: '6px 10px',
                              borderRadius: 9,
                              fontSize: 11.5,
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                            title="سلب دسترسی مدیریت از کاربر"
                          >
                            <Icon name="xmark" size={12} />
                            <span>سلب ادمینی</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Permissions Breakdown & Operational Flags */}
                <div
                  style={{
                    background: 'var(--surface-2)',
                    borderRadius: 12,
                    padding: '10px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    fontSize: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--label-2)', fontWeight: 700 }}>
                      <Icon name="shield" size={13} style={{ color: roleColor }} />
                      <span>بخش‌های مجاز در پنل:</span>
                    </div>

                    {/* Operational Permissions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 6,
                          background: admin.canEdit !== false ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                          color: admin.canEdit !== false ? '#10b981' : '#ef4444',
                        }}
                      >
                        {admin.canEdit !== false ? 'ثبت و ویرایش: مجاز ✓' : 'فقط خواندنی (بدون ویرایش) ✗'}
                      </span>

                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 6,
                          background: admin.canDelete ? 'rgba(239,68,68,0.15)' : 'var(--surface-3)',
                          color: admin.canDelete ? '#ef4444' : 'var(--label-3)',
                        }}
                      >
                        {admin.canDelete ? 'حذف رکوردها: مجاز ✓' : 'حذف رکوردها: مسدود ✗'}
                      </span>
                    </div>
                  </div>

                  {/* Permission Pills */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    {isAllPerms ? (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '3px 9px',
                          borderRadius: 7,
                          background: 'color-mix(in srgb, #ef4444 12%, var(--surface))',
                          color: '#ef4444',
                          border: '1px solid color-mix(in srgb, #ef4444 25%, transparent)',
                        }}
                      >
                        دسترسی نامحدود و مطلق به تمام ۱۸ بخش سیستم
                      </span>
                    ) : (
                      perms.map(secId => {
                        const sec = SECTION_DEFINITIONS.find(s => s.id === secId)
                        return (
                          <span
                            key={secId}
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              padding: '2.5px 8px',
                              borderRadius: 7,
                              background: 'var(--surface)',
                              border: '1px solid var(--sep)',
                              color: 'var(--label)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                            title={sec?.desc}
                          >
                            <Icon name={sec?.icon || 'tag'} size={11} style={{ color: 'var(--label-3)' }} />
                            <span>{sec?.label || secId}</span>
                          </span>
                        )
                      })
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}


