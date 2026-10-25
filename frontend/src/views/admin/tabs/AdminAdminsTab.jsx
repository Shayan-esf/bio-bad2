import React, { useState, useEffect, useMemo } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export const SECTION_DEFINITIONS = [
  { id: 'overview', label: 'نمای کلی و آمار', icon: 'activity', desc: 'داشبورد خلاصه فعالیت‌ها و شاخص‌های کلیدی' },
  { id: 'analytics', label: 'گزارشات و تحلیل', icon: 'chart', desc: 'نمودارهای رشد، نرخ بازگشت و آنالیز تمرینات' },
  { id: 'users', label: 'مدیریت کاربران', icon: 'users', desc: 'لیست اعضا، مسدودسازی و پروفایل ورزشکاران' },
  { id: 'coaches', label: 'مدیریت مربیان', icon: 'dumbbell', desc: 'تایید صلاحیت، کارمزد و مربیان همکار' },
  { id: 'gyms', label: 'باشگاه‌داران', icon: 'tag', desc: 'ثبت و مدیریت سالن‌ها و مجموعه‌های ورزشی' },
  { id: 'exercises', label: 'بانک و کاتالوگ حرکات', icon: 'barbell', desc: 'افزودن، ویرایش و دسته‌بندی حرکات و گیف‌ها' },
  { id: 'routines', label: 'بانک برنامه‌های تمرینی', icon: 'clipboard', desc: 'طراحی برنامه‌های رسمی و پیش‌فرض سیستم' },
  { id: 'articles', label: 'مقالات و وبلاگ عمومی', icon: 'note', desc: 'انتشار مقالات علمی، راهنماها و پادکست‌های صوتی' },
  { id: 'announcements', label: 'اعلانات و وب‌پوش', icon: 'bell', desc: 'ارسال اعلان‌های سراسری و نوتیفیکیشن وب‌پوش' },
  { id: 'remarketing', label: 'هوشمندسازی و ریمارکتینگ', icon: 'sparkles', desc: 'قوانین بازگشت کاربران و پیام‌های هوشمند روزانه' },
  { id: 'coupons', label: 'کدهای تخفیف و جشنواره', icon: 'tag', desc: 'ساخت و رهگیری بن‌ها و کمپین‌های تخفیف' },
  { id: 'subscriptions', label: 'اشتراک‌ها و مالی', icon: 'star', desc: 'تنظیم پلن‌های اشتراک، کدهای هدیه و مالی' },
  { id: 'auth_methods', label: 'روش‌های ورود و احراز', icon: 'lock', desc: 'پیکربندی ورود بدون رمز، پس‌کی و پسورد' },
  { id: 'invites', label: 'کدهای دعوت و ثبت‌نام', icon: 'key', desc: 'صدور و مدیریت کدهای انحصاری ورود به سیستم' },
  { id: 'coach', label: 'مربی و هوش مصنوعی', icon: 'sparkles', desc: 'تنظیم کلیدهای API و مدل‌های زبانی هوش مصنوعی' },
  { id: 'backup', label: 'پشتیبان‌گیری و دیسک', icon: 'database', desc: 'خروجی کامل دیتابیس و پاکسازی رسانه‌ها' },
  { id: 'audit', label: 'لاگ‌های امنیتی و ممیزی', icon: 'shield', desc: 'ردیابی تمام فعالیت‌ها و ورودهای مدیران' },
  { id: 'system', label: 'سلامت و تنظیمات سرور', icon: 'wrench', desc: 'وضعیت سخت‌افزار، حافظه و فیچرفلگ‌ها' },
]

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
                        flexShrink: 0,
                        border: `1px solid color-mix(in srgb, ${roleColor} 30%, transparent)`,
                      }}
                    >
                      {admin.name ? admin.name[0] : 'ا'}
                    </div>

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

function AdminRoleModalSheet({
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
