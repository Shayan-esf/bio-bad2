import Icon from './Icon.jsx'

/**
 * Standardized Card Icon squircle primitive used across all cards and section headers.
 * Optimizes icon-to-container ratio to eliminate excessive inner padding.
 *
 * @param {string} name - Icon glyph name (e.g. 'dumbbell', 'moon', 'scale', 'bolt', 'flame')
 * @param {string} tone - Theme tone: 'amber' | 'purple' | 'blue' | 'indigo' | 'mint' | 'emerald' | 'peach' | 'orange' | 'cyan' | 'pink' | 'slate' | 'neutral'
 * @param {'sm' | 'md' | 'lg'} size - Squircle dimensions ('sm': 32px, 'md': 40px, 'lg': 46px)
 * @param {string} className - Optional Tailwind or custom classes
 * @param {object} style - Optional inline styles
 */
export default function CardIcon({
  name,
  tone = 'purple',
  size = 'md',
  className = '',
  style = {},
  ...rest
}) {
  // Normalize tones
  const toneMap = {
    green: 'mint',
    emerald: 'mint',
    teal: 'cyan',
    orange: 'peach',
    red: 'rose',
  }
  const resolvedTone = toneMap[tone] || tone

  // Standard dimensions & tightened inner padding (larger icon font-size relative to container)
  const sizeMap = {
    sm: { box: 32, icon: 18, radius: 10 },
    md: { box: 40, icon: 22, radius: 12 },
    lg: { box: 46, icon: 25, radius: 14 },
  }

  const { box, icon, radius } = sizeMap[size] || sizeMap.md

  return (
    <span
      className={`card-icon-squircle ${resolvedTone} flex-none shrink-0 flex items-center justify-center transition-colors ${className}`}
      style={{
        width: box,
        height: box,
        borderRadius: radius,
        fontSize: icon,
        ...style,
      }}
      {...rest}
    >
      <Icon name={name} style={{ fontSize: '1em' }} />
    </span>
  )
}
