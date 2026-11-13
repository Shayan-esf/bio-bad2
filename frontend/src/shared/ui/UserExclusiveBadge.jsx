import React, { useState } from 'react'
import Icon from './Icon.jsx'
import { getBadgeStyle } from '@domains/badges/lib/exclusiveBadges.js'

function renderBadgeIcon(iconName, color, size = 15) {
  if (!iconName) return <Icon name="trophy" size={size} style={{ color }} />

  // If icon is an emoji (starts with non-ascii or has emoji code)
  if (/[\uD800-\uDFFF]/.test(iconName) || iconName.length <= 2) {
    return <span style={{ fontSize: size + 2, lineHeight: 1, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.4))' }}>{iconName}</span>
  }

  // Common icon names in Icon.jsx
  const known = ['crown', 'gem', 'trophy', 'flame', 'bolt', 'shield', 'star', 'sparkles', 'heart', 'arm']
  if (known.includes(iconName)) {
    return <Icon name={iconName} size={size} style={{ color, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.35))' }} />
  }

  return <Icon name="trophy" size={size} style={{ color }} />
}

export default function UserExclusiveBadge({
  badge,
  size = 'md',
  iconOnly = false,
  interactive = true,
  className = '',
  style = {},
  onOpenDetail,
}) {
  const [showDetail, setShowDetail] = useState(false)

  if (!badge || !badge.title) return null

  const bs = getBadgeStyle(badge)
  const effect = badge.effect || 'shimmer'

  const isSm = size === 'sm'
  const isLg = size === 'lg'

  const padding = iconOnly ? (isSm ? 5 : isLg ? 9 : 7) : isSm ? '2px 8px' : isLg ? '7px 16px' : '4px 11px'
  const fontSize = isSm ? 11 : isLg ? 14 : 12
  const iconSize = iconOnly ? (isSm ? 14 : isLg ? 20 : 16) : isSm ? 13 : isLg ? 18 : 15
  const borderRadius = isSm && !iconOnly ? 8 : 999

  // Effect class based on badge.effect
  const effectClass = `badge-fx-${effect}`

  const handleClick = e => {
    if (!interactive) return
    e.stopPropagation()
    setShowDetail(true)
    onOpenDetail?.()
  }

  return (
    <>
      <span
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={handleClick}
        onKeyDown={e => {
          if (!interactive) return
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick(e)
          }
        }}
        className={`user-exclusive-badge ${effectClass} ${className}`}
        aria-label={iconOnly ? badge.title : undefined}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: iconOnly ? 0 : isSm ? 5 : 7,
          padding,
          borderRadius,
          background: bs.background,
          border: bs.border,
          color: bs.textColor,
          fontSize,
          fontWeight: 800,
          lineHeight: 1.25,
          cursor: interactive ? 'pointer' : 'default',
          userSelect: 'none',
          boxShadow: iconOnly ? `0 1px 5px ${bs.glowColor}` : `0 2px 10px ${bs.glowColor}`,
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
          verticalAlign: 'middle',
          ...style,
        }}
        title={badge.description || badge.title}
      >
        {/* Shimmer light sweep line */}
        {!iconOnly && (effect === 'shimmer' || effect === 'hologram') && (
          <span
            className="badge-shine-beam"
            style={{
              position: 'absolute',
              top: 0,
              left: '-100%',
              width: '80%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.42), transparent)',
              transform: 'skewX(-25deg)',
              pointerEvents: 'none',
              animation: 'badgeShineSweep 3.5s infinite linear',
            }}
          />
        )}

        {/* Ambient flame or pulse glow ring */}
        {!iconOnly && effect === 'flame' && (
          <span
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius,
              background: 'radial-gradient(circle at 50% 120%, rgba(239, 68, 68, 0.35), transparent 70%)',
              pointerEvents: 'none',
              animation: 'badgeFlameFlicker 2s infinite ease-in-out',
            }}
          />
        )}

        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transform: effect === 'pulse' ? 'scale(1.05)' : 'none',
            transition: 'transform 0.2s ease',
          }}
        >
          {renderBadgeIcon(badge.icon, bs.textColor, iconSize)}
        </span>

        {!iconOnly && (
          <span
            style={{
              whiteSpace: 'nowrap',
              letterSpacing: '-0.01em',
              textShadow: `0 1px 6px ${bs.glowColor}`,
              position: 'relative',
              zIndex: 1,
            }}
          >
            {badge.title}
          </span>
        )}
      </span>

      {/* Detail Modal / Honorary Card */}
      {showDetail && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowDetail(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(0, 0, 0, 0.78)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            animation: 'badgeFadeIn 0.2s ease-out',
            direction: 'rtl',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 380,
              borderRadius: 26,
              background: 'var(--surface, #1e1e24)',
              border: `2px solid ${bs.textColor}`,
              boxShadow: `0 25px 60px rgba(0, 0, 0, 0.75), 0 0 35px ${bs.glowColor}`,
              padding: '30px 24px 24px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
              animation: 'badgeScaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Top ambient radial bloom */}
            <div
              style={{
                position: 'absolute',
                top: -70,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 240,
                height: 140,
                borderRadius: '50%',
                background: bs.glowColor,
                filter: 'blur(50px)',
                opacity: 0.75,
                pointerEvents: 'none',
              }}
            />

            {/* Emblem Circle with radiant glow */}
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: '50%',
                margin: '0 auto 18px',
                background: bs.background,
                border: bs.border,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 10px 28px ${bs.glowColor}`,
                position: 'relative',
              }}
            >
              {renderBadgeIcon(badge.icon, bs.textColor, 42)}
            </div>

            <div
              style={{
                fontSize: 11,
                fontWeight: 900,
                color: bs.textColor,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 6,
              }}
            >
              نشان افتخاری بیو پاد
            </div>

            <h3
              style={{
                fontSize: 22,
                fontWeight: 900,
                margin: '0 0 12px',
                color: 'var(--label, #fff)',
                letterSpacing: '-0.02em',
              }}
            >
              {badge.title}
            </h3>

            {badge.description && (
              <p
                style={{
                  fontSize: 13,
                  lineHeight: 1.65,
                  color: 'var(--label-2, rgba(255,255,255,0.75))',
                  margin: '0 0 18px',
                  background: 'var(--surface-2, rgba(255,255,255,0.05))',
                  padding: '12px 16px',
                  borderRadius: 16,
                  border: '1px solid var(--sep, rgba(255,255,255,0.1))',
                }}
              >
                {badge.description}
              </p>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-around',
                fontSize: 11,
                color: 'var(--label-3, rgba(255,255,255,0.4))',
                padding: '12px 0',
                borderTop: '1px solid var(--sep, rgba(255,255,255,0.1))',
                marginBottom: 18,
              }}
            >
              <div>
                <span style={{ display: 'block', color: 'var(--label-2)', marginBottom: 2 }}>تاریخ اعطا</span>
                <span style={{ fontWeight: 800, color: 'var(--label)' }}>
                  {badge.assignedAt
                    ? new Date(badge.assignedAt).toLocaleDateString('fa-IR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'امروز'}
                </span>
              </div>

              <div>
                <span style={{ display: 'block', color: 'var(--label-2)', marginBottom: 2 }}>مرجع اعطا</span>
                <span style={{ fontWeight: 800, color: 'var(--label)' }}>
                  {badge.assignedBy || 'مدیریت بیو پاد'}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn primary"
              onClick={() => setShowDetail(false)}
              style={{
                width: '100%',
                padding: '10px 20px',
                borderRadius: 14,
                fontWeight: 800,
                fontSize: 13,
                background: bs.accentGradient || bs.textColor,
                borderColor: bs.textColor,
                color: bs.id === 'gold' || bs.id === 'diamond' ? '#000' : '#fff',
                boxShadow: `0 4px 14px ${bs.glowColor}`,
                cursor: 'pointer',
              }}
            >
              متشکرم، بستن
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes badgeShineSweep {
          0% { left: -100%; opacity: 0; }
          10% { opacity: 1; }
          30% { left: 130%; opacity: 1; }
          31% { opacity: 0; }
          100% { left: 130%; opacity: 0; }
        }
        @keyframes badgeFlameFlicker {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 0.95; transform: scale(1.02); }
        }
        @keyframes badgePulse {
          0%, 100% { transform: scale(1); filter: brightness(1); }
          50% { transform: scale(1.02); filter: brightness(1.15); }
        }
        @keyframes badgeFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes badgeScaleUp {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
        .user-exclusive-badge:hover {
          transform: translateY(-1px) scale(1.02);
        }
        .user-exclusive-badge.badge-fx-pulse {
          animation: badgePulse 2.8s infinite ease-in-out;
        }
      `}</style>
    </>
  )
}
