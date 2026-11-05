import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { PAGE_TITLES } from './coach-nav.js'

export default function CoachTopBar({
  page,
  subtitle,
  statusPending = false,
  drawerOpen = false,
  onOpenDrawer,
  onOpenChallenge,
  onOpenProfile,
}) {
  return (
    <header className="coach-topbar">
      <button
        type="button"
        className="coach-hamburger"
        onClick={onOpenDrawer}
        aria-expanded={drawerOpen}
        aria-controls="coach-drawer-nav"
        aria-label="باز کردن منو"
      >
        <Icon name="menu" size={18} />
      </button>

      <div className="min-w-0 flex-1">
        {subtitle && <div className="coach-eyebrow truncate">{subtitle}</div>}
        <h1 className="coach-page-title truncate">{PAGE_TITLES[page] || PAGE_TITLES.overview}</h1>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {onOpenChallenge && (
          <button
            type="button"
            className="coach-topbar-btn"
            onClick={onOpenChallenge}
            title="تعریف چالش جدید برای شاگردان"
            aria-label="تعریف چالش جدید برای شاگردان"
          >
            <Icon name="trophy" size={16} />
          </button>
        )}

        <button
          type="button"
          className="coach-topbar-btn"
          onClick={onOpenProfile}
          title="پروفایل و پکیج‌های مربی"
          aria-label="پروفایل و پکیج‌های مربی"
        >
          <Icon name="gear" size={16} />
          {statusPending && <span className="coach-topbar__status" aria-label="پروفایل در انتظار تایید" />}
        </button>
      </div>
    </header>
  )
}
