import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function UserCreateModal({
  creating = false,
  canManageAdmins = false,
  onClose,
  onSubmit,
  name,
  onNameChange,
  email,
  onEmailChange,
  password,
  onPasswordChange,
  tier,
  onTierChange,
  days,
  onDaysChange,
  isAdmin,
  onIsAdminChange,
  adminRole,
  onAdminRoleChange,
}) {
  return (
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
      onClick={() => !creating && onClose?.()}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 480,
          maxHeight: '92dvh',
          overflowY: 'auto',
          padding: '20px 16px',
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
            onClick={() => onClose?.()}
            disabled={creating}
            style={{ background: 'none', border: 'none', color: 'var(--label-3)', cursor: 'pointer' }}
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: 'var(--label)' }}>
              نام و نام خانوادگی *
            </label>
            <input
              type="text"
              required
              placeholder="مثال: علی رضایی"
              value={name}
              onChange={e => onNameChange?.(e.target.value)}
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
              value={email}
              onChange={e => onEmailChange?.(e.target.value)}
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
              value={password}
              onChange={e => onPasswordChange?.(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 13, direction: 'ltr' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: 'var(--label)' }}>
                پلن اشتراک اولیه
              </label>
              <select
                value={tier}
                onChange={e => onTierChange?.(e.target.value)}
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
                value={days}
                onChange={e => onDaysChange?.(Number(e.target.value))}
                disabled={tier === 'free'}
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
                  checked={isAdmin}
                  onChange={e => onIsAdminChange?.(e.target.checked)}
                  style={{ width: 18, height: 18, cursor: 'pointer', accentColor: 'var(--acc)' }}
                />
                <label htmlFor="chk-new-admin" style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)', cursor: 'pointer' }}>
                  اعطای دسترسی مدیریت به این کاربر
                </label>
              </div>

              {isAdmin && (
                <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)' }}>
                    نقش تخصصی و سطح دسترسی مدیر:
                  </label>
                  <select
                    value={adminRole}
                    onChange={e => onAdminRoleChange?.(e.target.value)}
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
              onClick={() => onClose?.()}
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
  )
}
