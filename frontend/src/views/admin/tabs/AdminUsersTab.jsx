import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { fmtDate } from '../../../lib/i18n/format.js'
import { useUI } from '../../../store/ui/useUI.js'
import { useStore } from '../../../store/core/useStore.js'
import { api } from '../../../lib/api/api.js'
import { confirmSheet } from '../../../sheets.jsx'
import UserExclusiveBadge from '../../../components/ui/UserExclusiveBadge.jsx'
import { setGhostCoach } from '../../../lib/trainer/trainer.js'

const rel = ts => {
  if (!ts) return 'هرگز'
  const s = Math.max(0, (Date.now() - ts) / 1000)
  if (s < 60) return 'هم‌اکنون'
  if (s < 3600) return `${toPersianDigits(Math.floor(s / 60))} دقیقه پیش`
  if (s < 86400) return `${toPersianDigits(Math.floor(s / 3600))} ساعت پیش`
  return `${toPersianDigits(Math.floor(s / 86400))} روز پیش`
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

  const filteredUsers = (users || []).filter(u => {
    // Filter by type
    if (filter === 'live' && !u.live) return false
    if (filter === 'active') {
      if (typeof isUserActive === 'function') {
        if (!isUserActive(u)) return false
      } else {
        const now = Date.now()
        const weekMs = 7 * 86400000
        const isActive = (u.lastSeen && now - u.lastSeen < weekMs) ||
          (u.lastSync && now - u.lastSync < weekMs) ||
          (u.live) ||
          (u.created && now - new Date(u.created).getTime() < weekMs) ||
          (u.lastWorkout && now - new Date(u.lastWorkout).getTime() < weekMs)
        if (!isActive) return false
      }
    }
    if (filter === 'disabled' && !u.disabled) return false
    if (filter === 'admin' && !u.admin) return false
    if (filter === 'pro' && u.tier !== 'pro') return false
    if (filter === 'coach' && u.tier !== 'coach') return false

    // Filter by query
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.id && u.id.toLowerCase().includes(q))
    )
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header and Controls */}
      <div className="card" style={{ margin: 0, padding: '18px 20px' }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>فهرست کل کاربران</span>
              <span className="adm-pill acc">{toPersianDigits(filteredUsers.length)} کاربر</span>
            </h2>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              مدیریت حساب‌های کاربری، صدور اشتراک، ارتقا به مدیر، تنظیم رمزعبور، مسدودسازی موقت یا حذف حساب.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Create New User Button */}
            <button
              type="button"
              className="btn primary"
              onClick={() => setShowCreateModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Icon name="plus" size={15} />
              <span>کاربر جدید</span>
            </button>

            {/* Search Input */}
            <div style={{ position: 'relative', minWidth: 240 }}>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="جستجوی نام، ایمیل یا شناسه..."
                className="adm-search-input"
                style={{ width: '100%', paddingInlineStart: 34 }}
              />
              <Icon
                name="search"
                size={15}
                style={{
                  position: 'absolute',
                  insetInlineStart: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--label-3)',
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  style={{
                    position: 'absolute',
                    insetInlineEnd: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--label-3)',
                    cursor: 'pointer',
                    padding: 2,
                  }}
                >
                  <Icon name="x" size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="chips" style={{ margin: 0, overflowX: 'auto', paddingBottom: 4 }}>
          <button
            type="button"
            className={`chip ${filter === 'all' ? 'on' : ''}`}
            onClick={() => setFilter('all')}
          >
            همه کاربران ({toPersianDigits(users.length)})
          </button>
          <button
            type="button"
            className={`chip ${filter === 'live' ? 'on' : ''}`}
            onClick={() => setFilter('live')}
          >
            درحال تمرین هم‌اکنون ({toPersianDigits(users.filter(u => u.live).length)})
          </button>
          <button
            type="button"
            className={`chip ${filter === 'active' ? 'on' : ''}`}
            onClick={() => setFilter('active')}
          >
            فعال هفته اخیر ({toPersianDigits(users.filter(u => typeof isUserActive === 'function' ? isUserActive(u) : (u.lastSync && Date.now() - u.lastSync < 7 * 86400000)).length)})
          </button>
          <button
            type="button"
            className={`chip ${filter === 'pro' ? 'on' : ''}`}
            onClick={() => setFilter('pro')}
          >
            اشتراک Pro ({toPersianDigits(users.filter(u => u.tier === 'pro').length)})
          </button>
          <button
            type="button"
            className={`chip ${filter === 'coach' ? 'on' : ''}`}
            onClick={() => setFilter('coach')}
          >
            اشتراک مربی ({toPersianDigits(users.filter(u => u.tier === 'coach').length)})
          </button>
          <button
            type="button"
            className={`chip ${filter === 'admin' ? 'on' : ''}`}
            onClick={() => setFilter('admin')}
          >
            مدیران ({toPersianDigits(users.filter(u => u.admin).length)})
          </button>
          <button
            type="button"
            className={`chip ${filter === 'disabled' ? 'on' : ''}`}
            onClick={() => setFilter('disabled')}
          >
            مسدودشده ({toPersianDigits(users.filter(u => u.disabled).length)})
          </button>
        </div>
      </div>

      {/* Users Desktop Table with .item row compatibility for tests */}
      <div className="card" style={{ margin: 0, padding: 0, overflow: 'hidden' }}>
        <div className="list" style={{ gap: 0 }}>
          {filteredUsers.map(u => {
            return (
              <div
                key={u.id}
                className="item"
                onClick={() => openUser?.(u.id)}
                style={{
                  padding: '14px 18px',
                  borderBottom: '1px solid var(--sep)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  cursor: 'pointer',
                  opacity: u.disabled ? 0.6 : 1,
                  background: 'transparent',
                  transition: 'background 0.15s ease',
                }}
              >
                {/* User Info Cell */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 220, flex: 1 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: u.admin ? 'var(--acc-soft)' : 'var(--surface-3)',
                      color: u.admin ? 'var(--acc)' : 'var(--label)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 16,
                      flexShrink: 0,
                    }}
                  >
                    {u.name ? u.name[0] : 'U'}
                  </div>

                  <div className="grow">
                    <div className="tt" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {u.live && <span className="adm-pulse-dot" style={{ marginInlineEnd: 2 }} />}
                      <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--label)' }}>
                        {u.name}
                      </span>
                      {u.admin && (
                        <span
                          className="adm-pill"
                          style={{
                            background: u.adminRole === 'super_admin' || !u.adminRole ? 'rgba(239,68,68,0.15)' : 'rgba(2,132,199,0.15)',
                            color: u.adminRole === 'super_admin' || !u.adminRole ? '#ef4444' : '#0284c7',
                            fontWeight: 800,
                          }}
                        >
                          {u.adminRole === 'content_manager'
                            ? 'مدیر محتوا'
                            : u.adminRole === 'community_manager'
                            ? 'مدیر اعضا'
                            : u.adminRole === 'marketing_manager'
                            ? 'مدیر مارکتینگ'
                            : u.adminRole === 'support_auditor'
                            ? 'ناظر سیستم'
                            : u.adminRole === 'custom'
                            ? 'ادمین سفارشی'
                            : 'مدیر کل'}
                        </span>
                      )}
                      {u.badge && (
                        <UserExclusiveBadge badge={u.badge} size="sm" interactive={false} />
                      )}
                      {u.tier === 'pro' && (
                        <span className="adm-pill" style={{ background: 'rgba(2,132,199,0.15)', color: '#0284c7' }}>
                          Pro {u.daysLeft ? `(${toPersianDigits(u.daysLeft)} روز)` : ''}
                        </span>
                      )}
                      {u.tier === 'coach' && (
                        <span className="adm-pill" style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }}>
                          Coach {u.daysLeft ? `(${toPersianDigits(u.daysLeft)} روز)` : ''}
                        </span>
                      )}
                      {(!u.tier || u.tier === 'free') && <span className="adm-pill">رایگان</span>}
                      {u.disabled && (
                        <span
                          className="adm-pill bad"
                          title={u.banReason ? `دلیل مسدودی: ${u.banReason}` : 'حساب مسدود است'}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <Icon name="lock" size={11} />
                          <span>مسدود</span>
                          {u.banReason && <span style={{ opacity: 0.85, fontSize: 10 }}>({u.banReason.slice(0, 18)}{u.banReason.length > 18 ? '…' : ''})</span>}
                        </span>
                      )}
                    </div>

                    <div className="ss" style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 2 }}>
                      {u.live
                        ? `در حال تمرین زنده: ${u.live.name || 'تمرین جاری'}`
                        : `${toPersianDigits(u.workouts ?? 0)} تمرین ثبت‌شده ${u.lastWorkout ? `· آخرین در ${fmtDate(u.lastWorkout)}` : ''} · همگام‌سازی: ${rel(u.lastSync)}`}
                    </div>

                    {u.disabled && u.banReason && (
                      <div style={{ fontSize: 11, color: 'var(--red)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Icon name="info" size={12} />
                        <span>دلیل مسدودی: {u.banReason}</span>
                      </div>
                    )}

                    {u.email && (
                      <div className="ss" title="sign-in e-mail" style={{ fontSize: 11.5, color: 'var(--label-3)', direction: 'ltr', textAlign: 'right' }}>
                        {u.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Metadata & Action */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
                  {u.hasPush && (
                    <div title="ناتیفیکیشن پوش فعال است" style={{ color: '#8b5cf6', display: 'flex', alignItems: 'center' }}>
                      <Icon name="bell" size={16} />
                    </div>
                  )}

                  <span
                    style={{
                      fontSize: 12,
                      padding: '4px 10px',
                      borderRadius: 8,
                      background: 'var(--surface-2)',
                      color: 'var(--label-2)',
                      fontWeight: 600,
                    }}
                  >
                    شناسه: {u.id.slice(0, 8)}…
                  </span>

                  {(u.tier === 'coach' || u.role === 'coach') && (
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        setGhostCoach({ id: u.id, name: u.name, phone: u.phone, email: u.email, specialty: 'مربی رسمی بیوپاد' })
                        toast(`حالت گوست فعال شد: مشاهده پنل مربیگری «${u.name}»`)
                        nav('/coach/trainees')
                      }}
                      title="مشاهده مستقیم پنل شاگردان و کلاس‌های این مربی"
                      style={{
                        padding: '4px 10px',
                        fontSize: 11,
                        fontWeight: 800,
                        background: 'rgba(139, 92, 246, 0.15)',
                        color: '#7c3aed',
                        border: '1px solid rgba(139, 92, 246, 0.35)',
                        borderRadius: 8,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span>👁</span>
                      <span>پنل مربی</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation()
                      handleQuickGhost(u)
                    }}
                    title="ورود به حساب کاربر (Ghost Mode - فقط خواندنی)"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: '1px solid color-mix(in srgb, #8b5cf6 35%, var(--sep))',
                      background: 'color-mix(in srgb, #8b5cf6 10%, var(--surface-2))',
                      color: '#8b5cf6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <Icon name="ghost" size={16} />
                  </button>

                  <Icon name="chevronLeft" className="chev" size={17} style={{ color: 'var(--label-3)' }} />
                </div>
              </div>
            )
          })}

          {filteredUsers.length === 0 && (
            <div className="adm-empty" style={{ textAlign: 'center', padding: '40px 16px' }}>
              <Icon name="users" size={32} style={{ color: 'var(--label-3)', opacity: 0.5, marginBottom: 8 }} />
              <div style={{ fontWeight: 700, color: 'var(--label-2)' }}>کاربری با این مشخصات یافت نشد.</div>
              {search && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => setSearch('')}
                  style={{ marginTop: 10, fontSize: 12 }}
                >
                  پاک کردن عبارت جستجو
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create New User Modal */}
      {showCreateModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => !creating && setShowCreateModal(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 480,
              padding: '24px',
              borderRadius: 20,
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              margin: 0,
            }}
            onClick={e => e.stopPropagation()}
          >
            <div className="row between" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: 'var(--acc-soft)',
                    color: 'var(--acc)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="plus" size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 16 }}>ثبت کاربر جدید</h3>
                  <div style={{ fontSize: 11, color: 'var(--label-3)' }}>ایجاد اکانت با پلن اشتراک و دسترسی دلخواه</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                disabled={creating}
                style={{ background: 'none', border: 'none', color: 'var(--label-3)', cursor: 'pointer' }}
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: 'var(--label)' }}>
                  نام و نام خانوادگی *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: علی رضایی"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: 'var(--label)' }}>
                  ایمیل (اختیاری)
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 13, direction: 'ltr' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: 'var(--label)' }}>
                  رمز عبور اولیه (اختیاری - حداقل ۶ کاراکتر)
                </label>
                <input
                  type="password"
                  placeholder="در صورت خالی بودن، کاربر با passkey یا لینک وارد می‌شود"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 13, direction: 'ltr' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: 'var(--label)' }}>
                    پلن اشتراک اولیه
                  </label>
                  <select
                    value={newTier}
                    onChange={e => setNewTier(e.target.value)}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
                  >
                    <option value="free">رایگان (Free)</option>
                    <option value="pro">ورزشکار حرفه‌ای (Pro)</option>
                    <option value="coach">مربی و باشگاه (Coach)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: 'var(--label)' }}>
                    مدت اعتبار اشتراک
                  </label>
                  <select
                    value={newDays}
                    onChange={e => setNewDays(Number(e.target.value))}
                    disabled={newTier === 'free'}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
                  >
                    <option value="30">۳۰ روزه (۱ ماه)</option>
                    <option value="90">۹۰ روزه (۳ ماه)</option>
                    <option value="180">۱۸۰ روزه (۶ ماه)</option>
                    <option value="365">۳۶۵ روزه (۱ سال)</option>
                  </select>
                </div>
              </div>

              {canManageAdmins && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 12px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="checkbox"
                      id="chk-new-admin"
                      checked={newIsAdmin}
                      onChange={e => setNewIsAdmin(e.target.checked)}
                      style={{ width: 18, height: 18, cursor: 'pointer', accentColor: 'var(--acc)' }}
                    />
                    <label htmlFor="chk-new-admin" style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)', cursor: 'pointer' }}>
                      اعطای دسترسی مدیریت به این کاربر
                    </label>
                  </div>

                  {newIsAdmin && (
                    <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)' }}>
                        نقش تخصصی و سطح دسترسی مدیر:
                      </label>
                      <select
                        value={newAdminRole}
                        onChange={e => setNewAdminRole(e.target.value)}
                        style={{
                          padding: '7px 10px',
                          borderRadius: 8,
                          background: 'var(--surface)',
                          border: '1px solid var(--sep)',
                          color: 'var(--label)',
                          fontSize: 12,
                        }}
                      >
                        <option value="super_admin">مدیر کل سیستم (Super Admin - دسترسی نامحدود)</option>
                        <option value="content_manager">مدیر محتوا، حرکات و برنامه‌ها (Content Manager)</option>
                        <option value="community_manager">مدیر اعضا، مربیان و اشتراک‌ها (User Manager)</option>
                        <option value="marketing_manager">مدیر بازاریابی، تخفیف‌ها و رشد (Marketing Manager)</option>
                        <option value="support_auditor">ناظر و بازرس سیستم (فقط‌خواندنی - Auditor)</option>
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                  style={{ flex: 1 }}
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="btn primary"
                  disabled={creating}
                  style={{ flex: 2 }}
                >
                  {creating ? 'درحال ساخت...' : 'ثبت و ساخت حساب کاربر'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
