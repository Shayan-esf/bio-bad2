import IllustratedIcon from './IllustratedIcon.jsx'
import Icon from './Icon.jsx'
import './card-icon.css'

/**
 * Standardized Core UI frosted-glass squircle icon primitive used across all cards,
 * detail sections, and modals.
 *
 * @param {string} name - Icon glyph name (e.g. 'dumbbell', 'moon', 'scale', 'bolt', 'flame')
 * @param {string} tone - Theme tone: 'amber' | 'purple' | 'blue' | 'indigo' | 'mint' | 'emerald' | 'peach' | 'orange' | 'cyan' | 'pink' | 'rose' | 'coffee' | 'slate' | 'neutral'
 * @param {'sm' | 'md' | 'lg'} size - Squircle dimensions ('sm': 36px, 'md': 46px, 'lg': 50px)
 * @param {string} className - Optional Tailwind or custom classes
 * @param {object} style - Optional inline styles
 */
export default function CardIcon({
  name,
  tone = 'purple',
  size = 'md',
  className = '',
  style = {},
  children,
  ...rest
}) {
  // Normalize tones
  const toneMap = {
    green: 'mint',
    emerald: 'mint',
    teal: 'cyan',
    orange: 'peach',
    red: 'rose',
    sky: 'blue',
  }
  const resolvedTone = toneMap[tone] || tone

  const sizeMap = {
    sm: { box: 34, icon: 18, radius: 11 },
    md: { box: 40, icon: 21, radius: 13 },
    lg: { box: 46, icon: 23, radius: 15 },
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
      {children ?? <IllustratedIcon name={name} />}
    </span>
  )
}
