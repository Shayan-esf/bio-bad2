import React from 'react'
import { STARTER_MILESTONE, streakBadgeAssetUrl } from './streak-milestones.js'

export default function StreakMilestoneBadge3D({
  tier = STARTER_MILESTONE,
  unlocked = true,
  size = 56,
  compact = false,
  className = '',
}) {
  const src = streakBadgeAssetUrl(tier?.id)

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      draggable={false}
      loading={compact ? 'eager' : 'lazy'}
      decoding="async"
      style={{
        width: size,
        filter: unlocked
          ? (compact
              ? `drop-shadow(0 1px 3px ${tier?.glow || 'rgba(0,0,0,0.22)'})`
              : `drop-shadow(0 8px 16px ${tier?.glow || 'rgba(0,0,0,0.28)'})`)
          : 'saturate(0.72)',
      }}
      className={`aspect-square h-auto max-w-full shrink-0 select-none object-contain ${
        !unlocked ? 'opacity-85 dark:opacity-90' : ''
      } ${className}`}
    />
  )
}
