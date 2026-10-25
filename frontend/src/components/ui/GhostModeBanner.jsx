import React, { useState } from 'react'
import { useStore } from '../../store/core/useStore.js'
import { api } from '../../lib/api/api.js'
import Icon from './Icon.jsx'

export default function GhostModeBanner() {
  const isGhost = useStore(s => s.isGhost)
  const ghostAdmin = useStore(s => s.ghostAdmin)
  const ghostReason = useStore(s => s.ghostReason)
  const user = useStore(s => s.user)
  const [exiting, setExiting] = useState(false)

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

  return (
    <aside
      className="ghost-mode-banner"
      role="alert"
      aria-live="assertive"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: 'linear-gradient(135deg, #4c1d95 0%, #312e81 100%)',
        color: '#ffffff',
        borderBottom: '2px solid #8b5cf6',
        boxShadow: '0 4px 20px rgba(76, 29, 149, 0.45)',
        padding: '7px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
        fontSize: 12.5,
        direction: 'rtl',
      }}
    >
      {/* Left Info Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            background: 'rgba(255,255,255,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#e9d5ff',
            flexShrink: 0,
          }}
        >
          <Icon name="ghost" size={17} />
        </div>

        <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 800, color: '#f3e8ff', letterSpacing: '-0.01em' }}>
            حالت روح (Ghost Mode)
          </span>

          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>•</span>

          <span style={{ color: '#ffffff', fontSize: 12 }}>
            مشاهده حساب <strong>{user?.name || 'کاربر'}</strong> توسط <strong>{ghostAdmin?.name || 'مدیر سیستم'}</strong>
          </span>

          {ghostReason && (
            <span
              style={{
                fontSize: 11,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.12)',
                color: '#e9d5ff',
                maxWidth: 200,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={ghostReason}
            >
              دلیل: {ghostReason}
            </span>
          )}

          <span
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              padding: '2px 7px',
              borderRadius: 6,
              background: '#ef4444',
              color: '#ffffff',
              letterSpacing: '0.02em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                background: '#ffffff',
                display: 'inline-block',
              }}
            />
            فقط‌خواندنی (Read-Only)
          </span>
        </div>
      </div>

      {/* Right Action Button */}
      <div style={{ flexShrink: 0 }}>
        <button
          type="button"
          onClick={handleExit}
          disabled={exiting}
          style={{
            padding: '5px 12px',
            borderRadius: 8,
            background: '#ffffff',
            color: '#4c1d95',
            border: 'none',
            fontSize: 12,
            fontWeight: 800,
            cursor: exiting ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
            transition: 'transform 0.15s ease',
          }}
        >
          <Icon name="signOut" size={13} />
          <span>{exiting ? 'در حال خروج...' : 'خروج از حساب کاربر'}</span>
        </button>
      </div>
    </aside>
  )
}
