import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ADMIN_NAV_ITEMS, NAV_GROUPS } from '@data/admin/admin-nav.js'

export { ADMIN_NAV_ITEMS }

export default function AdminSidebar({
  activeTab = 'overview',
  onSelectTab,
  usersCount = 0,
  invitesCount = 0,
  auditCount = 0,
  traineesCount = 0,
  adminUser = null,
  onExitAdmin,
  isOpen = false,
  onClose,
}) {
  const isSuper = !adminUser?.adminRole || adminUser.adminRole === 'super_admin'
  const userPerms = Array.isArray(adminUser?.adminPermissions) ? adminUser.adminPermissions : ['*']
  // A nav item may inherit a permission key from the tab it was split out of (perm), so an
  // operator who was granted the old «program_bank» keeps both bank pages.
  const hasAccess = item => {
    if (item.id === 'overview') return true
    if (isSuper || userPerms.includes('*')) return true
    return [item.id, item.perm].filter(Boolean).some(key => userPerms.includes(key))
  }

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
    <>
      {/* Mobile Drawer Backdrop */}
      <div
        className={`adm-sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="admin-sidebar"
        className={`adm-sidebar ${isOpen ? 'mobile-open' : ''}`}
        aria-label="منوی مدیریت سیستم"
        role="navigation"
      >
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

          {/* Close button for mobile drawer */}
          <button
            type="button"
            className="adm-sidebar-close-btn"
            onClick={onClose}
            aria-label="بستن منو"
          >
            <Icon name="xmark" size={19} />
          </button>
        </div>

      {/* Navigation List */}
      <nav className="adm-sidebar-nav" role="tablist">
        {NAV_GROUPS.map(group => {
          const items = ADMIN_NAV_ITEMS.filter(it => it.group === group.id && hasAccess(it))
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
                    onClick={() => {
                      onSelectTab(item.id)
                      onClose?.()
                    }}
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
          onClick={() => {
            onExitAdmin?.()
            onClose?.()
          }}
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
    </>
  )
}
