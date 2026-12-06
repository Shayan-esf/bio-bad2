import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ADMIN_NAV_ITEMS, NAV_GROUPS } from '@data/admin/admin-nav.js'

export { ADMIN_NAV_ITEMS }

const PINNED_TABS_KEY = 'biopad_admin_pinned_tabs'

function readPinnedTabs() {
  try {
    const raw = JSON.parse(localStorage.getItem(PINNED_TABS_KEY) || '[]')
    return Array.isArray(raw) ? raw.filter(id => typeof id === 'string') : []
  } catch {
    return []
  }
}

export default function AdminSidebar({
  activeTab = 'overview',
  onSelectTab,
  usersCount = 0,
  invitesCount = 0,
  auditCount = 0,
  traineesCount = 0,
  pendingReceiptsCount = 0,
  pendingCoachesCount = 0,
  adminUser = null,
  onExitAdmin,
  isOpen = false,
  onClose,
  isCollapsed: controlledCollapsed,
  onToggleCollapse: controlledToggleCollapse,
}) {
  const [navSearch, setNavSearch] = React.useState('')
  const [pinnedIds, setPinnedIds] = React.useState(readPinnedTabs)

  const togglePin = (tabId, e) => {
    e?.stopPropagation?.()
    setPinnedIds(prev => {
      const next = prev.includes(tabId)
        ? prev.filter(id => id !== tabId)
        : [...prev.slice(0, 5), tabId]
      try {
        localStorage.setItem(PINNED_TABS_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }
  const [internalCollapsed, setInternalCollapsed] = React.useState(() => {
    try {
      return localStorage.getItem('biopad_admin_sidebar_collapsed') === 'true'
    } catch {
      return false
    }
  })
  const isCollapsed = controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed

  const toggleCollapse = () => {
    if (controlledToggleCollapse) {
      controlledToggleCollapse()
    } else {
      setInternalCollapsed(prev => {
        const next = !prev
        try {
          localStorage.setItem('biopad_admin_sidebar_collapsed', String(next))
        } catch {}
        return next
      })
    }
  }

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
        className={`adm-sidebar ${isCollapsed ? 'collapsed' : ''} ${isOpen ? 'mobile-open' : ''}`}
        aria-label="منوی مدیریت سیستم"
        role="navigation"
      >
        {/* Brand Header */}
        <div className="adm-sidebar-brand">
          <div className="adm-sidebar-brand-main" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="adm-sidebar-brand-icon"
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
                flexShrink: 0,
              }}
            >
              <Icon name="crown" size={19} />
            </div>
            <div className="adm-sidebar-brand-text">
              <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.02em', color: 'var(--label)' }}>
                کنسول مدیریت سیستم
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span>BioPad Core</span>
              </div>
            </div>
          </div>

          {/* Desktop Collapse Toggle Button */}
          <button
            type="button"
            className="adm-sidebar-toggle-btn"
            onClick={toggleCollapse}
            aria-label={isCollapsed ? 'گسترش منوی سایدبار' : 'جمع کردن منوی سایدبار'}
            title={isCollapsed ? 'گسترش منو' : 'جمع کردن منو'}
          >
            <Icon name={isCollapsed ? 'chevronLeft' : 'chevronRight'} size={15} />
          </button>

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

      {/* Quick Sidebar Filter (hidden when collapsed) */}
      {!isCollapsed && (
        <div style={{ padding: '8px 12px 4px', position: 'relative' }}>
          <input
            type="text"
            value={navSearch}
            onChange={e => setNavSearch(e.target.value)}
            placeholder="فیلتر سریع منو..."
            aria-label="فیلتر سریع منوی مدیریت"
            style={{
              width: '100%',
              padding: '7px 30px 7px 26px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12,
              fontWeight: 600,
              outline: 'none',
            }}
          />
          <Icon
            name="search"
            size={13}
            style={{
              position: 'absolute',
              insetInlineStart: 22,
              top: '50%',
              transform: 'translateY(-35%)',
              color: 'var(--label-3)',
              pointerEvents: 'none',
            }}
          />
          {navSearch && (
            <button
              type="button"
              onClick={() => setNavSearch('')}
              aria-label="پاک کردن فیلتر منو"
              style={{
                position: 'absolute',
                insetInlineEnd: 20,
                top: '50%',
                transform: 'translateY(-35%)',
                border: 'none',
                background: 'transparent',
                color: 'var(--label-3)',
                cursor: 'pointer',
                padding: 2,
              }}
            >
              <Icon name="xmark" size={12} />
            </button>
          )}
        </div>
      )}

      {/* Navigation List */}
      <nav className="adm-sidebar-nav" role="tablist">
        {(() => {
          const q = navSearch.trim().toLowerCase()
          const badgeFor = item => {
            if (item.hasBadge === 'users' && usersCount > 0) return toPersianDigits(usersCount)
            if (item.hasBadge === 'invites' && invitesCount > 0) return toPersianDigits(invitesCount)
            if (item.hasBadge === 'audit' && auditCount > 0) return toPersianDigits(auditCount)
            if (item.hasBadge === 'trainees' && traineesCount > 0) return toPersianDigits(traineesCount)
            if (item.id === 'subscriptions' && pendingReceiptsCount > 0) return toPersianDigits(pendingReceiptsCount)
            if (item.id === 'coaches' && pendingCoachesCount > 0) return toPersianDigits(pendingCoachesCount)
            return null
          }

          const renderNavRow = (item, keyPrefix = '') => {
            const isActive = activeTab === item.id
            const badgeVal = badgeFor(item)
            const isPinned = pinnedIds.includes(item.id)
            return (
              <div
                key={`${keyPrefix}${item.id}`}
                style={{ display: 'flex', alignItems: 'center', gap: 2 }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onSelectTab?.(item.id)
                    onClose?.()
                  }}
                  className={`adm-sidebar-link ${isActive ? 'active' : ''}`}
                  style={{ flex: 1, minWidth: 0 }}
                  title={isCollapsed ? item.label : undefined}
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
                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={e => togglePin(item.id, e)}
                    aria-label={isPinned ? `حذف سنجاق ${item.label}` : `سنجاق کردن ${item.label}`}
                    title={isPinned ? 'حذف از سنجاق‌شده‌ها' : 'سنجاق به بالای منو'}
                    style={{
                      width: 24,
                      height: 28,
                      border: 'none',
                      background: 'transparent',
                      color: isPinned ? 'var(--amber, #f59e0b)' : 'var(--label-3)',
                      opacity: isPinned ? 1 : 0.4,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={isPinned ? 'star' : 'bookmark'} size={12} />
                  </button>
                )}
              </div>
            )
          }

          const pinnedItems = !q
            ? pinnedIds
                .map(id => ADMIN_NAV_ITEMS.find(it => it.id === id))
                .filter(it => it && hasAccess(it))
            : []

          return (
            <>
              {pinnedItems.length > 0 && !isCollapsed && (
                <div className="adm-sidebar-group" style={{ marginBottom: 10 }}>
                  <div className="adm-sidebar-section-title">سنجاق‌شده‌ها</div>
                  {pinnedItems.map(item => renderNavRow(item, 'pin-'))}
                </div>
              )}

              {NAV_GROUPS.map(group => {
                const items = ADMIN_NAV_ITEMS.filter(
                  it =>
                    it.group === group.id &&
                    hasAccess(it) &&
                    (!q || it.label.toLowerCase().includes(q) || it.id.toLowerCase().includes(q))
                )
                if (!items.length) return null

                return (
                  <div key={group.id} className="adm-sidebar-group" style={{ marginBottom: 10 }}>
                    <div className="adm-sidebar-section-title">{group.title}</div>
                    {items.map(item => renderNavRow(item))}
                  </div>
                )
              })}
            </>
          )
        })()}
      </nav>

      {/* Footer Profile & Exit */}
      <div className="adm-sidebar-footer">
        <div
          className="adm-sidebar-footer-card"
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
            <div className="adm-sidebar-footer-user-info" style={{ minWidth: 0 }}>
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
          className="btn adm-sidebar-exit-btn"
          title={isCollapsed ? 'بازگشت به اپلیکیشن اصلی' : undefined}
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
