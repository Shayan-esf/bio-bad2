import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

function renderHeaderTitle(title) {
  if (!title) return null
  const match = title.match(/^(.*?)(?:\s*\(([^)]+)\))?$/)
  if (!match || !match[2]) {
    return <bdi>{title}</bdi>
  }
  return (
    <span className="inline-flex items-center gap-1.5" dir="rtl">
      <bdi>{match[1].trim()}</bdi>
      <span
        dir="ltr"
        className="inline-block px-1.5 py-0.5 rounded-md text-[10.5px] font-mono font-bold bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5"
      >
        {match[2]}
      </span>
    </span>
  )
}

export default function AdminTopBar({
  activeTabTitle = 'نمای کلی و آمار',
  usersCount = 0,
  activeCount = 0,
  liveUsersCount = 0,
  serverStatus = 'healthy',
  onRefresh,
  isRefreshing = false,
  usersErr = null,
  onExitAdmin,
  onToggleSidebar,
  isSidebarOpen = false,
  onOpenCommandPalette,
}) {
  return (
    <header className="adm-viewport-header">
      {/* Top Row: Hamburger + Title + Main Actions */}
      <div className="adm-topbar-main">
        <div className="adm-topbar-title-group">
          {/* Hamburger Menu Toggle Button (Mobile/Tablet only) */}
          <button
            type="button"
            className="adm-hamburger-btn"
            onClick={onToggleSidebar}
            aria-label={isSidebarOpen ? 'بستن منوی مدیریت' : 'باز کردن منوی مدیریت'}
            aria-expanded={isSidebarOpen}
            aria-controls="admin-sidebar"
          >
            <Icon name={isSidebarOpen ? 'xmark' : 'menu'} size={21} />
          </button>

          {/* Title & Breadcrumbs */}
          <div style={{ minWidth: 0 }}>
            <div className="adm-breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>
              <span>کنسول مدیریت</span>
              <span>/</span>
              <span style={{ color: 'var(--label-2)' }}>{renderHeaderTitle(activeTabTitle)}</span>
            </div>
            <h1 style={{ margin: '2px 0 0', fontSize: '1.25rem', fontWeight: 800, color: 'var(--label)', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 6 }}>
              {renderHeaderTitle(activeTabTitle)}
            </h1>
          </div>
        </div>

        {/* Right Action Controls: Quick Search, Refresh & Exit */}
        <div className="adm-topbar-actions">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="adm-refresh-btn"
              title="جستجوی سریع صفحات و کاربران (Ctrl+K)"
              aria-label="جستجوی سریع پنل مدیریت"
            >
              <Icon name="search" size={14} />
              <span className="adm-btn-text">جستجوی سریع</span>
              <kbd
                dir="ltr"
                style={{
                  fontSize: 10,
                  padding: '1px 5px',
                  borderRadius: 5,
                  background: 'var(--surface-3)',
                  color: 'var(--label-2)',
                  fontFamily: 'monospace',
                }}
              >
                Ctrl+K
              </kbd>
            </button>
          )}

          {/* Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            aria-label="refresh"
            disabled={isRefreshing}
            className={`adm-refresh-btn ${isRefreshing ? 'is-spinning' : ''}`}
            title="بروزرسانی بلادرنگ اطلاعات"
          >
            <Icon
              name="reset"
              size={15}
              style={{
                transition: 'transform 0.4s ease',
                animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
              }}
            />
            <span className="adm-btn-text">{isRefreshing ? 'درحال بارگذاری...' : 'بروزرسانی'}</span>
          </button>

          {/* Quick Exit to Main App */}
          {onExitAdmin && (
            <button
              type="button"
              onClick={onExitAdmin}
              className="adm-exit-btn"
              title="خروج از پنل مدیریت و بازگشت به نرم‌افزار"
              aria-label="خروج به اپ"
            >
              <Icon name="signOut" size={15} />
              <span className="adm-btn-text">خروج به اپ</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Sub-Row: Status Pills (Live Users & Database Health) */}
      <div className="adm-topbar-sub">
        {/* Live Active Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '5px 12px',
            borderRadius: 12,
            background: 'var(--surface)',
            border: '1px solid var(--sep)',
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--label)',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          <span className="adm-pulse-dot" />
          <span>
            {toPersianDigits(liveUsersCount)} درحال تمرین زنده
          </span>
          <span style={{ color: 'var(--label-3)', margin: '0 2px' }}>•</span>
          <span style={{ color: 'var(--label-2)' }}>
            {toPersianDigits(activeCount)} فعال هفتگی
          </span>
        </div>

        {/* Server Status Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11.5,
            fontWeight: 700,
            padding: '5px 11px',
            borderRadius: 12,
            background: usersErr
              ? 'color-mix(in srgb, var(--red) 12%, transparent)'
              : 'color-mix(in srgb, var(--green) 12%, transparent)',
            color: usersErr ? 'var(--red)' : 'var(--green)',
            border: `1px solid ${usersErr ? 'color-mix(in srgb, var(--red) 25%, transparent)' : 'color-mix(in srgb, var(--green) 25%, transparent)'}`,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          <Icon name={usersErr ? 'warning' : 'cloud'} size={14} />
          <span>{usersErr ? 'عدم دسترسی به سرور' : 'پایگاه‌داده متصل'}</span>
        </div>
      </div>
    </header>
  )
}
