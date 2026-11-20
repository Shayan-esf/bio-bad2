import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '@shared/ui/Icon.jsx'
import CoachSidebar from './CoachSidebar.jsx'
import CoachTopBar from './CoachTopBar.jsx'
import CoachBottomNav from './CoachBottomNav.jsx'

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
const SIDEBAR_COLLAPSE_KEY = 'biopad_coach_sidebar_collapsed'

function readCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true'
  } catch {
    return false
  }
}

export default function CoachPanelShell({
  page,
  onSelect,
  badges = {},
  coach,
  ghostCoach,
  profilePending = false,
  subtitle,
  onOpenProfile,
  onOpenChallenge,
  onExit,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const drawerRef = useRef(null)
  const firstPage = useRef(page)

  const toggleCollapse = useCallback(() => {
    setCollapsed(prev => {
      const next = !prev
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(next))
      } catch {}
      return next
    })
  }, [])

  useEffect(() => {
    setDrawerOpen(false)
    if (firstPage.current === page) return
    firstPage.current = page
    window.scrollTo?.(0, 0)
  }, [page])

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  useEffect(() => {
    if (!drawerOpen) return
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const items = () => Array.from(drawerRef.current?.querySelectorAll(FOCUSABLE) || [])
    items()[0]?.focus()

    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setDrawerOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const list = items()
      if (!list.length) return
      const first = list[0]
      const last = list[list.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') {
        previousFocus.focus()
      }
    }
  }, [drawerOpen])

  const handleSelect = useCallback(
    nextPage => {
      setDrawerOpen(false)
      onSelect?.(nextPage)
    },
    [onSelect]
  )

  const handleProfile = useCallback(() => {
    setDrawerOpen(false)
    onOpenProfile?.()
  }, [onOpenProfile])

  const handleExit = useCallback(() => {
    setDrawerOpen(false)
    onExit?.()
  }, [onExit])

  const sidebarProps = {
    page,
    onSelect: handleSelect,
    badges,
    coach,
    ghostCoach,
    profilePending,
    onOpenProfile: handleProfile,
    onExit: handleExit,
  }

  return (
    <div className={`coach-shell${collapsed ? ' is-sidebar-collapsed' : ''}`}>
      <div className="coach-shell__grid">
        <aside id="coach-sidebar" className="coach-sidebar" role="navigation" aria-label="ناوبری پنل مربی">
          <CoachSidebar
            {...sidebarProps}
            collapsed={collapsed}
            onToggleCollapse={toggleCollapse}
          />
        </aside>

        <div className="coach-main">
          <CoachTopBar
            page={page}
            subtitle={subtitle}
            statusPending={profilePending}
            drawerOpen={drawerOpen}
            onOpenDrawer={() => setDrawerOpen(true)}
            onOpenChallenge={onOpenChallenge}
            onOpenProfile={onOpenProfile}
          />
          <main className="coach-content">{children}</main>
        </div>
      </div>

      <CoachBottomNav page={page} onSelect={handleSelect} badges={badges} />

      {drawerOpen &&
        createPortal(
          <>
            <div
              className="coach-drawer-backdrop is-open"
              onClick={closeDrawer}
              aria-hidden="true"
            />
            <aside
              ref={drawerRef}
              id="coach-drawer-nav"
              className="coach-drawer is-open"
              role="dialog"
              aria-modal="true"
              aria-label="منوی پنل مربی"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">منو</span>
                <button
                  type="button"
                  className="coach-topbar-btn"
                  onClick={closeDrawer}
                  aria-label="بستن منو"
                >
                  <Icon name="xmark" size={16} />
                </button>
              </div>
              <CoachSidebar {...sidebarProps} />
            </aside>
          </>,
          document.body
        )}
    </div>
  )
}
