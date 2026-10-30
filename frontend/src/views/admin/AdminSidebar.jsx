import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const ADMIN_NAV_ITEMS = [
  { id: 'overview', label: 'نمای کلی و آمار', icon: 'activity', group: 'main' },
  { id: 'analytics', label: 'گزارشات و تحلیل تفصیلی', icon: 'chart', group: 'main' },
  { id: 'users', label: 'مدیریت کاربران', icon: 'users', group: 'main', hasBadge: 'users' },
  { id: 'coaches', label: 'مدیریت مربیان', icon: 'dumbbell', group: 'main' },
  { id: 'trainees', label: 'شاگردان و برنامه‌ها', icon: 'clipboard', group: 'main', hasBadge: 'trainees' },
  { id: 'gyms', label: 'باشگاه‌های همکار', icon: 'tag', group: 'main' },
  { id: 'gyms_hero', label: 'هدر باشگاه‌های همکار', icon: 'chartLine', group: 'content' },
  { id: 'exercises', label: 'بانک و کاتالوگ حرکات', icon: 'barbell', group: 'content' },
  { id: 'routines', label: 'بانک برنامه‌های تمرینی', icon: 'clipboard', group: 'content' },
  { id: 'articles', label: 'مقالات و وبلاگ عمومی', icon: 'note', group: 'content' },
  { id: 'changelog', label: 'مدیریت چنج‌لاگ و نسخه‌ها', icon: 'sparkles', group: 'content' },
  { id: 'announcements', label: 'اعلانات و وب‌پوش سراسری', icon: 'bell', group: 'content' },
  { id: 'remarketing', label: 'هوشمندسازی و ریمارکتینگ', icon: 'sparkles', group: 'content' },
  { id: 'coupons', label: 'کدهای تخفیف و جشنواره', icon: 'tag', group: 'finance' },
  { id: 'subscriptions', label: 'اشتراک‌ها و مالی', icon: 'star', group: 'finance' },
  { id: 'admins', label: 'تیم مدیران و سطوح دسترسی', icon: 'shield', group: 'finance' },
  { id: 'auth_methods', label: 'روش‌های ورود و احراز هویت', icon: 'lock', group: 'finance' },
  { id: 'invites', label: 'کدهای دعوت و ثبت‌نام', icon: 'key', group: 'finance', hasBadge: 'invites' },
  { id: 'coach', label: 'مربی و هوش مصنوعی', icon: 'sparkles', group: 'system' },
  { id: 'vision_rules', label: 'هوش بینایی و بیومکانیک', icon: 'camera', group: 'system' },
  { id: 'backup', label: 'پشتیبان‌گیری و دیسک', icon: 'database', group: 'system' },
  { id: 'audit', label: 'لاگ‌های امنیتی و ممیزی', icon: 'shield', group: 'system', hasBadge: 'audit' },
  { id: 'system', label: 'سلامت و تنظیمات سرور', icon: 'wrench', group: 'system' },
]

const NAV_GROUPS = [
  { id: 'main', title: 'بخش‌های اصلی' },
  { id: 'content', title: 'محتوا و اطلاع‌رسانی' },
  { id: 'finance', title: 'اشتراک‌ها و دسترسی' },
  { id: 'system', title: 'هوش مصنوعی و سرور' },
]

export default function AdminSidebar({
  activeTab = 'overview',
  onSelectTab,
  usersCount = 0,
  invitesCount = 0,
  auditCount = 0,
  traineesCount = 0,
  adminUser = null,
  onExitAdmin,
}) {
  const isSuper = !adminUser?.adminRole || adminUser.adminRole === 'super_admin'
  const userPerms = Array.isArray(adminUser?.adminPermissions) ? adminUser.adminPermissions : ['*']
  const hasAccess = itemId => isSuper || userPerms.includes('*') || userPerms.includes(itemId) || itemId === 'overview'

  const ROLE_NAMES = {
    super_admin: 'مدیر کل (دسترسی نامحدود)',
    content_manager: 'مدیر محتوا و کاتالوگ',
    community_manager: 'مدیر کاربران و مربیان',
    marketing_manager: 'مدیر مارکتینگ و رشد',
    support_auditor: 'ناظر و بازرس سیستم',
    custom: 'نقش با دسترسی سفارشی',
  }
  const roleTitle = ROLE_NAMES[adminUser?.adminRole] || (adminUser?.admin ? 'مدیر کل سیستم' : 'مدیر')
  return (
    <aside className="adm-sidebar" aria-label="منوی مدیریت سیستم">
      {/* Brand Header */}
      <div className="adm-sidebar-brand">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'linear-gradient(135deg, var(--acc), #0284c7)',
              color: 'var(--on-acc)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px color-mix(in srgb, var(--acc) 30%, transparent)',
            }}
          >
            <Icon name="crown" size={19} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.02em', color: 'var(--label)' }}>
              کنسول مدیریت سیستم
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span>BioPad Core</span>
            </div>
          </div>
        </div>

      </div>

      {/* Navigation List */}
      <nav className="adm-sidebar-nav" role="tablist">
        {NAV_GROUPS.map(group => {
          const items = ADMIN_NAV_ITEMS.filter(it => it.group === group.id && hasAccess(it.id))
          if (!items.length) return null

          return (
            <div key={group.id} style={{ marginBottom: 10 }}>
              <div className="adm-sidebar-section-title">{group.title}</div>
              {items.map(item => {
                const isActive = activeTab === item.id
                let badgeVal = null
                if (item.hasBadge === 'users' && usersCount > 0) badgeVal = toPersianDigits(usersCount)
                if (item.hasBadge === 'invites' && invitesCount > 0) badgeVal = toPersianDigits(invitesCount)
                if (item.hasBadge === 'audit' && auditCount > 0) badgeVal = toPersianDigits(auditCount)
                if (item.hasBadge === 'trainees' && traineesCount > 0) badgeVal = toPersianDigits(traineesCount)

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectTab(item.id)}
                    className={`adm-sidebar-link ${isActive ? 'active' : ''}`}
                  >
                    <div className="adm-sidebar-link-inner">
                      <Icon
                        name={item.icon}
                        size={17}
                        style={{ color: isActive ? 'var(--acc)' : 'var(--label-3)' }}
                      />
                      <span>{item.label}</span>
                    </div>

                    {badgeVal && (
                      <span className="adm-sidebar-link-badge">
                        {badgeVal}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </nav>

      {/* Footer Profile & Exit */}
      <div className="adm-sidebar-footer">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            padding: '10px 12px',
            background: 'var(--surface-2)',
            borderRadius: 12,
            border: '1px solid var(--sep)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--surface-3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--label)',
                fontWeight: 800,
                fontSize: 13,
                flexShrink: 0,
              }}
            >
              {adminUser?.name ? adminUser.name[0] : 'م'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)', truncate: true, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {adminUser?.name || 'مدیر سیستم'}
              </div>
              <div style={{ fontSize: 10.5, color: isSuper ? '#ef4444' : 'var(--acc)', fontWeight: 600, marginTop: 1 }}>
                {roleTitle}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onExitAdmin}
          className="btn"
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'transparent',
            border: '1px solid var(--sep)',
            color: 'var(--label-2)',
            fontSize: 12.5,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Icon name="signOut" size={15} />
          <span>بازگشت به اپلیکیشن اصلی</span>
        </button>
      </div>
    </aside>
  )
}
