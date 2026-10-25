import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'
import { api } from '../../lib/api/api.js'
import { useStore } from '../../store/core/useStore.js'

const DISMISSED_KEY = 'biopod_dismissed_announcements'

export default function SystemAnnouncementBanner() {
  const navigate = useNavigate()
  const user = useStore(s => s.user)
  const S = useStore(s => s.S)

  const [announcements, setAnnouncements] = useState([])
  const [expandedId, setExpandedId] = useState(null)
  const [dismissed, setDismissed] = useState(() => {
    try {
      const stored = localStorage.getItem(DISMISSED_KEY) || sessionStorage.getItem(DISMISSED_KEY) || '[]'
      return JSON.parse(stored)
    } catch {
      return []
    }
  })

  useEffect(() => {
    let unmounted = false
    api('/api/announcements')
      .then(res => {
        if (!unmounted && res?.announcements && Array.isArray(res.announcements)) {
          setAnnouncements(res.announcements)
        }
      })
      .catch(() => {})
    return () => { unmounted = true }
  }, [])

  const handleDismiss = (id) => {
    const next = [...new Set([...dismissed, id])]
    setDismissed(next)
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(next))
      sessionStorage.setItem(DISMISSED_KEY, JSON.stringify(next))
    } catch {}
  }

  // Filter announcements for current audience and expiry
  const eligibleAnnouncements = useMemo(() => {
    const now = Date.now()
    const currentTier = S?.subscription?.tier || (user && user.tier) || 'basic'
    const isCoach = !!(user?.isCoach || user?.coachId)
    const isAdmin = !!(user?.admin || user?.isLocalAdmin)

    return announcements.filter(a => {
      // 1. Check if user already dismissed
      if (dismissed.includes(a.id)) return false

      // 2. Check if expired
      if (a.expiresAt) {
        const expTime = new Date(a.expiresAt).getTime()
        if (!isNaN(expTime) && expTime < now) return false
      }

      // 3. Check target audience
      if (a.targetAudience && a.targetAudience !== 'all') {
        if (a.targetAudience === 'athletes' && (isCoach || isAdmin)) return false
        if (a.targetAudience === 'coaches' && !isCoach) return false
        if (a.targetAudience === 'premium' && currentTier !== 'plus' && currentTier !== 'premium') return false
        if (a.targetAudience === 'free' && (currentTier === 'plus' || currentTier === 'premium')) return false
      }

      return true
    })
  }, [announcements, dismissed, user, S])

  const activeItem = eligibleAnnouncements[0]
  if (!activeItem) return null

  const isExpanded = expandedId === activeItem.id
  const isUrgent = activeItem.priority === 'urgent'
  const displayMode = activeItem.displayMode || 'banner'
  const category = activeItem.category || 'update'

  // Categories styling definitions
  const meta = {
    update: {
      label: 'بروزرسانی',
      color: 'var(--acc, #0284c7)',
      bg: 'color-mix(in srgb, var(--acc, #0284c7) 8%, var(--surface))',
      border: 'color-mix(in srgb, var(--acc, #0284c7) 32%, transparent)',
      icon: 'sparkles',
    },
    alert: {
      label: 'هشدار مهم',
      color: 'var(--red, #ef4444)',
      bg: 'color-mix(in srgb, var(--red, #ef4444) 10%, var(--surface))',
      border: 'color-mix(in srgb, var(--red, #ef4444) 35%, transparent)',
      icon: 'warning',
    },
    maintenance: {
      label: 'تعمیرات سرور',
      color: 'var(--yellow, #f59e0b)',
      bg: 'color-mix(in srgb, var(--yellow, #f59e0b) 10%, var(--surface))',
      border: 'color-mix(in srgb, var(--yellow, #f59e0b) 35%, transparent)',
      icon: 'wrench',
    },
    promo: {
      label: 'جشنواره ویژه',
      color: 'var(--green, #10b981)',
      bg: 'color-mix(in srgb, var(--green, #10b981) 10%, var(--surface))',
      border: 'color-mix(in srgb, var(--green, #10b981) 35%, transparent)',
      icon: 'star',
    },
    event: {
      label: 'چالش ورزشی',
      color: '#8b5cf6',
      bg: 'color-mix(in srgb, #8b5cf6 10%, var(--surface))',
      border: 'color-mix(in srgb, #8b5cf6 35%, transparent)',
      icon: 'trophy',
    },
    training: {
      label: 'پروتکل تمرین',
      color: '#06b6d4',
      bg: 'color-mix(in srgb, #06b6d4 10%, var(--surface))',
      border: 'color-mix(in srgb, #06b6d4 35%, transparent)',
      icon: 'dumbbell',
    },
  }[category] || {
    label: 'اطلاعیه',
    color: 'var(--acc)',
    bg: 'var(--surface-2)',
    border: 'var(--sep)',
    icon: 'bell',
  }

  const handleCta = () => {
    if (!activeItem.ctaUrl) return
    const url = activeItem.ctaUrl.trim()
    if (url.startsWith('http://') || url.startsWith('https://')) {
      window.open(url, '_blank', 'noopener,noreferrer')
    } else if (url.startsWith('#/')) {
      window.location.hash = url
    } else {
      navigate(url)
    }
  }

  const isLongText = (activeItem.content || '').length > 95 || (activeItem.content || '').includes('\n')

  /* ---------------- STATE 1: MODAL POPUP DIALOG MODE ---------------- */
  if (displayMode === 'modal_popup') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-title"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          background: 'rgba(0, 0, 0, 0.55)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          direction: 'rtl',
          animation: 'fadeIn 0.2s ease',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 440,
            background: 'var(--surface)',
            border: `1.5px solid ${meta.color}`,
            borderRadius: 22,
            boxShadow: `0 16px 40px color-mix(in srgb, ${meta.color} 25%, rgba(0,0,0,0.5))`,
            padding: '24px 22px 20px',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {/* Close X Button */}
          <button
            onClick={() => handleDismiss(activeItem.id)}
            aria-label="بستن پنجره اعلان"
            style={{
              position: 'absolute',
              top: 14,
              left: 14,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              borderRadius: 10,
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--label-2)',
              cursor: 'pointer',
            }}
          >
            <Icon name="x" size={16} />
          </button>

          {/* Icon & Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 30 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: meta.color,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: `0 4px 12px color-mix(in srgb, ${meta.color} 35%, transparent)`,
              }}
            >
              <Icon name={meta.icon} size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: meta.color,
                    background: meta.bg,
                    padding: '1px 7px',
                    borderRadius: 5,
                  }}
                >
                  {meta.label}
                </span>
                {isUrgent && (
                  <span style={{ fontSize: 10.5, color: 'var(--red)', fontWeight: 800 }}>⚡ فوری</span>
                )}
              </div>
              <h3
                id="announcement-title"
                style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: 'var(--label)', lineHeight: 1.3 }}
              >
                {activeItem.title}
              </h3>
            </div>
          </div>

          {/* Content Body */}
          <div
            style={{
              fontSize: 13,
              color: 'var(--label-2)',
              lineHeight: 1.65,
              whiteSpace: 'pre-line',
              maxHeight: 280,
              overflowY: 'auto',
              padding: '4px 2px',
            }}
          >
            {isLongText && !isExpanded ? `${activeItem.content.slice(0, 140)}...` : activeItem.content}
          </div>

          {/* Toggle Expand / Read More */}
          {isLongText && (
            <button
              onClick={() => setExpandedId(isExpanded ? null : activeItem.id)}
              style={{
                alignSelf: 'flex-start',
                background: 'transparent',
                border: 0,
                color: meta.color,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                padding: '2px 0',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>{isExpanded ? 'بستن متن کامل' : 'مشاهده متن کامل'}</span>
              <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={13} />
            </button>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
            {activeItem.ctaText && (
              <button
                onClick={handleCta}
                style={{
                  flex: 1,
                  padding: '11px 18px',
                  borderRadius: 12,
                  background: meta.color,
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 800,
                  border: 0,
                  cursor: 'pointer',
                  boxShadow: `0 4px 14px color-mix(in srgb, ${meta.color} 30%, transparent)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <span>{activeItem.ctaText}</span>
                <Icon name="arrowLeft" size={14} />
              </button>
            )}

            <button
              onClick={() => handleDismiss(activeItem.id)}
              style={{
                padding: '11px 18px',
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              متوجه شدم
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ---------------- STATE 2: TICKER MODE ---------------- */
  if (displayMode === 'ticker') {
    return (
      <div
        role="alert"
        style={{
          margin: '0 0 16px',
          padding: isExpanded ? '12px 14px' : '9px 14px',
          borderRadius: 13,
          background: meta.bg,
          border: `1px solid ${meta.border}`,
          direction: 'rtl',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
          transition: 'all 0.25s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: meta.color,
                flexShrink: 0,
                boxShadow: `0 0 8px ${meta.color}`,
              }}
            />
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 800,
                color: 'var(--label)',
                whiteSpace: isExpanded ? 'normal' : 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {activeItem.title}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {/* View full toggle button */}
            <button
              onClick={() => setExpandedId(isExpanded ? null : activeItem.id)}
              style={{
                background: 'transparent',
                border: 0,
                fontSize: 11.5,
                fontWeight: 700,
                color: meta.color,
                cursor: 'pointer',
                padding: '2px 6px',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>{isExpanded ? 'بستن' : 'مشاهده کامل'}</span>
              <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={12} />
            </button>

            {/* Close Button */}
            <button
              onClick={() => handleDismiss(activeItem.id)}
              aria-label="بستن اعلان"
              style={{
                background: 'transparent',
                border: 0,
                color: 'var(--label-3)',
                cursor: 'pointer',
                padding: 4,
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="x" size={14} />
            </button>
          </div>
        </div>

        {/* Expanded body for ticker */}
        {isExpanded && (
          <div style={{ paddingTop: 6, borderTop: '1px solid var(--sep)' }}>
            <div style={{ fontSize: 12.5, color: 'var(--label-2)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
              {activeItem.content}
            </div>

            {activeItem.ctaText && (
              <div style={{ marginTop: 8 }}>
                <button
                  onClick={handleCta}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 9,
                    background: meta.color,
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: 700,
                    border: 0,
                    cursor: 'pointer',
                  }}
                >
                  {activeItem.ctaText}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  /* ---------------- STATE 3: CARD HIGHLIGHT MODE ---------------- */
  if (displayMode === 'card_highlight') {
    return (
      <div
        role="alert"
        style={{
          margin: '0 0 18px',
          padding: '16px 18px',
          borderRadius: 18,
          background: `linear-gradient(135deg, ${meta.bg}, var(--surface-2))`,
          border: `1.5px solid ${meta.border}`,
          boxShadow: `0 4px 20px color-mix(in srgb, ${meta.color} 16%, transparent)`,
          direction: 'rtl',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: meta.color,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: `0 4px 12px color-mix(in srgb, ${meta.color} 30%, transparent)`,
              }}
            >
              <Icon name={meta.icon} size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: meta.color }}>
                  {meta.label}
                </span>
                {isUrgent && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      color: 'var(--red)',
                      background: 'color-mix(in srgb, var(--red) 15%, transparent)',
                      padding: '1px 5px',
                      borderRadius: 4,
                    }}
                  >
                    ⚡ فوری
                  </span>
                )}
              </div>
              <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--label)', marginTop: 2 }}>
                {activeItem.title}
              </div>
            </div>
          </div>

          {/* Close button */}
          <button
            onClick={() => handleDismiss(activeItem.id)}
            aria-label="بستن اعلان"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              color: 'var(--label-2)',
              cursor: 'pointer',
              width: 28,
              height: 28,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon name="x" size={15} />
          </button>
        </div>

        {/* Content body */}
        <div
          style={{
            fontSize: 12.8,
            color: 'var(--label-2)',
            marginTop: 10,
            lineHeight: 1.65,
            whiteSpace: isExpanded ? 'pre-line' : 'normal',
          }}
        >
          {isLongText && !isExpanded
            ? `${activeItem.content.slice(0, 110)}...`
            : activeItem.content}
        </div>

        {/* Footer actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
          {isLongText ? (
            <button
              onClick={() => setExpandedId(isExpanded ? null : activeItem.id)}
              style={{
                background: 'transparent',
                border: 0,
                fontSize: 12,
                fontWeight: 700,
                color: meta.color,
                cursor: 'pointer',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>{isExpanded ? 'بستن متن' : 'مشاهده کامل متن'}</span>
              <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={13} />
            </button>
          ) : <div />}

          {activeItem.ctaText && (
            <button
              onClick={handleCta}
              style={{
                padding: '7px 16px',
                borderRadius: 10,
                background: meta.color,
                color: '#fff',
                fontWeight: 800,
                fontSize: 12,
                border: 0,
                cursor: 'pointer',
                boxShadow: `0 3px 10px color-mix(in srgb, ${meta.color} 25%, transparent)`,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span>{activeItem.ctaText}</span>
              <Icon name="arrowLeft" size={13} />
            </button>
          )}
        </div>
      </div>
    )
  }

  /* ---------------- STATE 4: STANDARD BANNER MODE (DEFAULT) ---------------- */
  return (
    <div
      role="alert"
      style={{
        margin: '0 0 16px',
        padding: '12px 14px',
        borderRadius: 15,
        background: meta.bg,
        border: `1px solid ${meta.border}`,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        direction: 'rtl',
        position: 'relative',
        boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
        transition: 'all 0.25s ease',
      }}
    >
      {/* Category Icon */}
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 11,
          background: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: meta.color,
          flexShrink: 0,
          marginTop: 2,
          boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
        }}
      >
        <Icon name={meta.icon} size={18} />
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, minWidth: 0, paddingLeft: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
            {activeItem.title}
          </span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              color: meta.color,
              background: 'var(--surface)',
              padding: '1px 6px',
              borderRadius: 4,
            }}
          >
            {meta.label}
          </span>
          {isUrgent && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                color: 'var(--red)',
                background: 'color-mix(in srgb, var(--red) 15%, transparent)',
                padding: '1px 5px',
                borderRadius: 4,
              }}
            >
              فوری
            </span>
          )}
        </div>

        {/* Content text */}
        <div
          style={{
            fontSize: 12.5,
            color: 'var(--label-2)',
            marginTop: 4,
            lineHeight: 1.6,
            whiteSpace: isExpanded ? 'pre-line' : 'normal',
          }}
        >
          {isLongText && !isExpanded
            ? `${activeItem.content.slice(0, 95)}...`
            : activeItem.content}
        </div>

        {/* Expand & CTA Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8, flexWrap: 'wrap' }}>
          {isLongText && (
            <button
              onClick={() => setExpandedId(isExpanded ? null : activeItem.id)}
              style={{
                background: 'transparent',
                border: 0,
                fontSize: 11.5,
                fontWeight: 700,
                color: meta.color,
                cursor: 'pointer',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>{isExpanded ? 'بستن متن' : 'مشاهده کامل'}</span>
              <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={12} />
            </button>
          )}

          {activeItem.ctaText && (
            <button
              onClick={handleCta}
              style={{
                background: 'transparent',
                border: 0,
                fontSize: 11.5,
                fontWeight: 800,
                color: 'var(--acc)',
                cursor: 'pointer',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>{activeItem.ctaText}</span>
              <Icon name="arrowLeft" size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Dismiss / Close Button */}
      <button
        onClick={() => handleDismiss(activeItem.id)}
        aria-label="بستن اعلان"
        style={{
          background: 'transparent',
          border: 0,
          color: 'var(--label-3)',
          cursor: 'pointer',
          padding: 4,
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
        title="بستن اعلان"
      >
        <Icon name="x" size={15} />
      </button>
    </div>
  )
}
