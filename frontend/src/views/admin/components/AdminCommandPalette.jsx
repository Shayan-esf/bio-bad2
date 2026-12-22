import React, { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ADMIN_NAV_ITEMS, NAV_GROUPS } from '@data/admin/admin-nav.js'

const GROUP_TITLES = Object.fromEntries(NAV_GROUPS.map(g => [g.id, g.title]))

export default function AdminCommandPalette({
  isOpen,
  onClose,
  users = [],
  adminUser = null,
  onSelectTab,
  onOpenUser,
}) {
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef(null)

  const isSuper = !adminUser?.adminRole || adminUser.adminRole === 'super_admin'
  const userPerms = Array.isArray(adminUser?.adminPermissions) ? adminUser.adminPermissions : ['*']

  const accessibleTabs = useMemo(() => {
    return ADMIN_NAV_ITEMS.filter(item => {
      if (item.id === 'overview') return true
      if (isSuper || userPerms.includes('*')) return true
      return [item.id, item.perm].filter(Boolean).some(key => userPerms.includes(key))
    })
  }, [isSuper, userPerms])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchedTabs = accessibleTabs
      .filter(tab => {
        if (!q) return true
        return (
          tab.label.toLowerCase().includes(q) ||
          tab.id.toLowerCase().includes(q) ||
          (GROUP_TITLES[tab.group] || '').toLowerCase().includes(q)
        )
      })
      .slice(0, q ? 10 : 8)
      .map(tab => ({
        kind: 'tab',
        key: `tab:${tab.id}`,
        id: tab.id,
        label: tab.label,
        sub: GROUP_TITLES[tab.group] || 'بخش مدیریتی',
        icon: tab.icon,
      }))

    const matchedUsers = q
      ? (users || [])
          .filter(u => {
            const hay = `${u.name || ''} ${u.email || ''} ${u.phone || ''} ${u.id || ''}`.toLowerCase()
            return hay.includes(q)
          })
          .slice(0, 6)
          .map(u => ({
            kind: 'user',
            key: `user:${u.id}`,
            id: u.id,
            label: u.name || u.email || u.id,
            sub: [u.email, u.phone, u.tier && u.tier !== 'free' ? `پلن ${u.tier}` : null]
              .filter(Boolean)
              .join(' · ') || `شناسه ${String(u.id).slice(0, 8)}`,
            icon: 'users',
            disabled: u.disabled,
          }))
      : []

    return [...matchedUsers, ...matchedTabs]
  }, [query, accessibleTabs, users])

  useEffect(() => {
    if (!isOpen) return
    setQuery('')
    setCursor(0)
    const tm = setTimeout(() => inputRef.current?.focus(), 20)
    return () => clearTimeout(tm)
  }, [isOpen])

  useEffect(() => {
    setCursor(0)
  }, [query])

  const activate = item => {
    if (!item) return
    if (item.kind === 'tab') onSelectTab?.(item.id)
    else if (item.kind === 'user') onOpenUser?.(item.id)
    onClose?.()
  }

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = e => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose?.()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setCursor(c => (results.length ? (c + 1) % results.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setCursor(c => (results.length ? (c - 1 + results.length) % results.length : 0))
      } else if (e.key === 'Enter' && results[cursor]) {
        e.preventDefault()
        activate(results[cursor])
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, results, cursor])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="جستجوی سریع پنل مدیریت"
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 90,
        background: 'rgba(10, 9, 10, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '10vh 16px 16px',
      }}
      dir="rtl"
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 560,
          borderRadius: 20,
          background: 'var(--surface)',
          border: '1px solid var(--sep-strong, var(--sep))',
          boxShadow: '0 24px 60px -20px rgba(0, 0, 0, 0.45)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 16px',
            borderBottom: '1px solid var(--sep)',
          }}
        >
          <Icon name="search" size={18} style={{ color: 'var(--label-3)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="جستجوی بخش‌های پنل یا نام، ایمیل و شماره کاربر..."
            aria-label="جستجوی سریع پنل مدیریت"
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              color: 'var(--label)',
              fontSize: 14,
              fontWeight: 700,
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن جستجو"
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              borderRadius: 8,
              padding: '4px 8px',
              fontSize: 11,
              fontWeight: 700,
              color: 'var(--label-2)',
              cursor: 'pointer',
            }}
          >
            Esc
          </button>
        </div>

        <div style={{ maxHeight: 360, overflowY: 'auto', padding: 8 }}>
          {results.length === 0 ? (
            <div style={{ padding: '28px 12px', textAlign: 'center', color: 'var(--label-3)', fontSize: 12.5, fontWeight: 700 }}>
              موردی با عبارت «{query}» پیدا نشد.
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === cursor
              return (
                <button
                  key={item.key}
                  type="button"
                  onMouseEnter={() => setCursor(idx)}
                  onClick={() => activate(item)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: 'none',
                    background: active ? 'var(--surface-2)' : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'right',
                  }}
                >
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: item.kind === 'user' ? 'color-mix(in srgb, var(--acc) 14%, transparent)' : 'var(--surface-3)',
                      color: item.kind === 'user' ? 'var(--acc)' : 'var(--label-2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={item.icon} size={15} />
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--label-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.sub}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: 7,
                      background: 'var(--surface-3)',
                      color: 'var(--label-2)',
                      flexShrink: 0,
                    }}
                  >
                    {item.kind === 'user' ? 'کاربر' : 'صفحه'}
                  </span>
                </button>
              )
            })
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 14px',
            borderTop: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 11,
            color: 'var(--label-3)',
            fontWeight: 600,
          }}
        >
          <span>{toPersianDigits(results.length)} نتیجه</span>
          <span>↑↓ حرکت · Enter انتخاب</span>
        </div>
      </div>
    </div>
  )
}
