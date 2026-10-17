import React, { useState, useEffect } from 'react'
import Icon from './Icon.jsx'
import { api } from '../../lib/api/api.js'

export default function SystemAnnouncementBanner() {
  const [announcements, setAnnouncements] = useState([])
  const [dismissed, setDismissed] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('biopod_dismissed_announcements') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    api('/api/announcements')
      .then(res => {
        if (res?.announcements && Array.isArray(res.announcements)) {
          setAnnouncements(res.announcements)
        }
      })
      .catch(() => {})
  }, [])

  const handleDismiss = (id) => {
    const next = [...dismissed, id]
    setDismissed(next)
    try {
      sessionStorage.setItem('biopod_dismissed_announcements', JSON.stringify(next))
    } catch {}
  }

  const activeItem = announcements.find(a => !dismissed.includes(a.id))
  if (!activeItem) return null

  const isUrgent = activeItem.priority === 'urgent'
  const isMaintenance = activeItem.category === 'maintenance'
  const isPromo = activeItem.category === 'promo'

  const borderClr = isUrgent
    ? 'color-mix(in srgb, var(--red) 35%, transparent)'
    : isPromo
    ? 'color-mix(in srgb, var(--green) 35%, transparent)'
    : isMaintenance
    ? 'color-mix(in srgb, var(--yellow) 35%, transparent)'
    : 'color-mix(in srgb, var(--acc) 30%, transparent)'

  const bgClr = isUrgent
    ? 'color-mix(in srgb, var(--red) 10%, var(--surface))'
    : isPromo
    ? 'color-mix(in srgb, var(--green) 10%, var(--surface))'
    : isMaintenance
    ? 'color-mix(in srgb, var(--yellow) 10%, var(--surface))'
    : 'color-mix(in srgb, var(--acc) 8%, var(--surface))'

  const iconName = isUrgent ? 'warning' : isMaintenance ? 'wrench' : isPromo ? 'star' : 'bell'
  const iconColor = isUrgent ? 'var(--red)' : isPromo ? 'var(--green)' : isMaintenance ? 'var(--yellow)' : 'var(--acc)'

  return (
    <div
      role="alert"
      style={{
        margin: '0 0 16px',
        padding: '12px 14px',
        borderRadius: 14,
        background: bgClr,
        border: `1px solid ${borderClr}`,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        direction: 'rtl',
        position: 'relative',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 10,
          background: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: iconColor,
          flexShrink: 0,
          marginTop: 2,
        }}
      >
        <Icon name={iconName} size={16} />
      </div>

      <div style={{ flex: 1, minWidth: 0, paddingLeft: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
            {activeItem.title}
          </span>
          {isUrgent && (
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                color: 'var(--red)',
                background: 'color-mix(in srgb, var(--red) 15%, transparent)',
                padding: '1px 6px',
                borderRadius: 4,
              }}
            >
              فوری
            </span>
          )}
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 3, lineHeight: 1.5 }}>
          {activeItem.content}
        </div>
      </div>

      <button
        onClick={() => handleDismiss(activeItem.id)}
        aria-label="بستن اعلان"
        style={{
          background: 'transparent',
          border: 0,
          color: 'var(--label-3)',
          cursor: 'pointer',
          padding: '4px',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon name="x" size={15} />
      </button>
    </div>
  )
}
