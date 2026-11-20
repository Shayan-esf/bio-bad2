import React, { useLayoutEffect, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { api } from '../api/api.js'
import Icon from './Icon.jsx'

/* The ghost strip, in the shape the connection bar already uses: a transparent positioning wrapper
   pinned at the top plus one slim visible row, and that row's height published into --ghost on the
   root so page padding, sticky headers and the admin shell add it in. The strip takes its own room
   instead of sitting over the header under it. The wide detail (who is viewed, by whom, the reason,
   the read-only badge) folds behind the chevron; the exit control never does, and the strip itself
   cannot be dismissed — while a session is impersonated it has to stay on screen. */
export default function GhostModeBanner() {
  const isGhost = useStore(s => s.isGhost)
  const ghostAdmin = useStore(s => s.ghostAdmin)
  const ghostReason = useStore(s => s.ghostReason)
  const user = useStore(s => s.user)
  const [exiting, setExiting] = useState(false)
  const [open, setOpen] = useState(() =>
    typeof window === 'undefined' || !!window.matchMedia?.('(min-width: 768px)').matches)
  const row = useRef(null)

  useLayoutEffect(() => {
    const root = document.documentElement
    const el = row.current
    if (!isGhost || !el) { root.style.removeProperty('--ghost'); return }
    const fit = () => root.style.setProperty('--ghost', el.offsetHeight + 'px')
    fit()
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null
    ro?.observe(el)
    return () => { ro?.disconnect(); root.style.removeProperty('--ghost') }
  }, [isGhost])

  if (!isGhost) return null

  const handleExit = async () => {
    try {
      setExiting(true)
      await api('/api/admin/impersonate/exit', { method: 'POST', body: '{}' })
    } catch {
      // Continue exit even on error
    } finally {
      window.location.href = '/admin'
    }
  }

  const pill = { display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }

  return (
    <aside
      className="ghost-mode-banner"
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 46,
        direction: 'rtl',
        // the wrapper only positions the row — it must not swallow taps of what sits under it
        pointerEvents: 'none',
        padding: 'calc(var(--sat, 0px) + var(--conn, 0px)) 8px 0',
        boxSizing: 'border-box',
      }}
    >
      <div
        ref={row}
        style={{
          pointerEvents: 'auto',
          maxWidth: 620,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '5px 6px 5px 10px',
          borderRadius: 12,
          background: 'linear-gradient(135deg, #4c1d95 0%, #312e81 100%)',
          border: '1px solid #8b5cf6',
          boxShadow: '0 4px 18px rgba(76, 29, 149, 0.45)',
          color: '#fff',
          fontSize: 12,
          lineHeight: 1.3,
          minWidth: 0,
        }}
      >
        <span style={{ ...pill, color: '#e9d5ff' }}>
          <Icon name="ghost" size={16} />
        </span>

        <span style={{ fontWeight: 800, color: '#f3e8ff', whiteSpace: 'nowrap' }}>حالت روح</span>

        {open && (
          <span
            style={{
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              color: '#ffffff',
            }}
            title={`${user?.name || 'کاربر'} · ${ghostAdmin?.name || 'مدیر سیستم'}${ghostReason ? ` · ${ghostReason}` : ''}`}
          >
            <strong>{user?.name || 'کاربر'}</strong>
            {' · '}
            {ghostAdmin?.name || 'مدیر سیستم'}
            {ghostReason ? ` · ${ghostReason}` : ''}
          </span>
        )}

        <span
          style={{
            ...pill,
            marginInlineStart: 'auto',
            fontSize: 10,
            fontWeight: 800,
            padding: '2px 6px',
            borderRadius: 6,
            background: '#ef4444',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#fff', display: 'inline-block' }} />
          فقط‌خواندنی
        </span>

        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
          aria-label={open ? 'بستن جزئیات حالت روح' : 'دیدن جزئیات حالت روح'}
          style={{
            ...pill,
            width: 40,
            height: 40,
            justifyContent: 'center',
            padding: 0,
            borderRadius: 9,
            border: '1px solid rgba(255,255,255,0.25)',
            background: 'rgba(255,255,255,0.12)',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          <Icon name={open ? 'chevronUp' : 'chevronDown'} size={15} />
        </button>

        <button
          type="button"
          onClick={handleExit}
          disabled={exiting}
          style={{
            ...pill,
            height: 40,
            padding: '0 12px',
            borderRadius: 9,
            background: '#ffffff',
            color: '#4c1d95',
            border: 'none',
            fontSize: 12.5,
            fontWeight: 800,
            cursor: exiting ? 'not-allowed' : 'pointer',
          }}
        >
          <Icon name="signOut" size={13} />
          <span>{exiting ? 'در حال خروج...' : (open ? 'خروج از حساب کاربر' : 'خروج')}</span>
        </button>
      </div>
    </aside>
  )
}
