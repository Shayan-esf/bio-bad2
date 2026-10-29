import { memo } from 'react'
import Icon from '@shared/ui/Icon.jsx'

/**
 * MedallionDisc
 * Replicates the luxury struck-medal aesthetic from Delband's achievement_badges_card.dart:
 * - Unearned: 3px progress arc track with soft central surface
 * - Earned: Two-tone directional gradient, glow shadow, upper-left rim highlight, and sheen sweep for freshest badge
 */
export const MedallionDisc = memo(function MedallionDisc({
  badge,
  diameter = 64,
  sheen = false,
  className = '',
}) {
  const { color = '#3B82F6', progress = 0, earned = false, icon = 'trophy' } = badge
  const radius = diameter / 2
  const strokeWidth = 3
  const trackRadius = radius - strokeWidth / 2
  const circumference = 2 * Math.PI * trackRadius
  const clampedProgress = Math.max(0, Math.min(1, progress))
  const strokeDashoffset = circumference - clampedProgress * circumference
  const iconSize = Math.round(diameter * 0.38)

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 select-none overflow-hidden rounded-full ${className}`}
      style={{
        width: diameter,
        height: diameter,
      }}
    >
      {earned ? (
        /* EARNED: Struck metal medallion with radial glow and rim highlight */
        <div
          className="w-full h-full rounded-full flex items-center justify-center relative overflow-hidden transition-transform duration-300"
          style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${color} 75%, white), ${color}, color-mix(in srgb, ${color} 80%, black))`,
            boxShadow: `0 4px 14px color-mix(in srgb, ${color} 35%, transparent), inset 0 1.5px 2px rgba(255, 255, 255, 0.6), inset 0 -2px 4px rgba(0, 0, 0, 0.25)`,
          }}
        >
          {/* Top-right rim highlight arc */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              border: '1.5px solid rgba(255, 255, 255, 0.45)',
              maskImage: 'linear-gradient(135deg, black 35%, transparent 70%)',
              WebkitMaskImage: 'linear-gradient(135deg, black 35%, transparent 70%)',
            }}
          />

          {/* Sheen animation band for the freshest earned badge */}
          {sheen && (
            <div
              className="absolute inset-0 pointer-events-none overflow-hidden rounded-full"
              style={{
                background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.42) 50%, transparent 80%)',
                animation: 'medallion-sheen 2.8s infinite ease-in-out',
              }}
            />
          )}

          {/* Icon */}
          <div className="text-white drop-shadow-xs relative z-1 flex items-center justify-center">
            <Icon name={icon} style={{ fontSize: iconSize }} />
          </div>
        </div>
      ) : (
        /* UNEARNED: Neutral track circle with colored progress arc */
        <div className="w-full h-full relative flex items-center justify-center">
          <svg
            width={diameter}
            height={diameter}
            className="absolute inset-0 -rotate-90 transform"
          >
            {/* Background track circle */}
            <circle
              cx={radius}
              cy={radius}
              r={trackRadius}
              fill="var(--surface-input, #F7F7F7)"
              stroke="var(--track, #E5E7EB)"
              strokeWidth={strokeWidth}
            />
            {/* Progress arc */}
            {clampedProgress > 0 && (
              <circle
                cx={radius}
                cy={radius}
                r={trackRadius}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-500 ease-out"
                style={{ opacity: 0.85 }}
              />
            )}
          </svg>

          {/* Inner Icon */}
          <div
            className="relative z-1 flex items-center justify-center text-[var(--label-muted,#9CA3AF)]"
            style={{ opacity: clampedProgress > 0 ? 0.85 : 0.45 }}
          >
            <Icon name={icon} style={{ fontSize: iconSize }} />
          </div>
        </div>
      )}
    </div>
  )
})
