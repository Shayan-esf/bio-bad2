import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { COMPANION_PALETTES } from '../store/companion-store.js'

export default function CompanionBadge({
  name = 'فندق',
  colorKey = 'blue',
  size = 44,
  level = 1,
  showLevel = true,
  onClick,
  className = '',
}) {
  const palette = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center rounded-2xl p-1 bg-white/80 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-xs cursor-pointer ${className}`}
      style={{ width: size, height: size }}
      title={`${name} (سطح ${toPersianDigits(level)})`}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`badgeGrad-${colorKey}`} x1="50" y1="10" x2="50" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.glow} />
            <stop offset="70%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.secondary} />
          </linearGradient>
        </defs>

        {/* Head/Body Blob */}
        <circle cx="50" cy="50" r="38" fill={`url(#badgeGrad-${colorKey})`} />

        {/* Eyes */}
        <ellipse cx="40" cy="46" rx="5" ry="6.5" fill="#0F172A" />
        <circle cx="41.5" cy="44" r="2" fill="#FFFFFF" />

        <ellipse cx="60" cy="46" rx="5" ry="6.5" fill="#0F172A" />
        <circle cx="61.5" cy="44" r="2" fill="#FFFFFF" />

        {/* Smile */}
        <path d="M 47 55 Q 50 58 53 55" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>

      {showLevel && (
        <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full bg-blue-600 text-white font-black text-[9px] shadow-xs border border-white dark:border-gray-900 leading-none flex items-center justify-center">
          {toPersianDigits(level)}
        </span>
      )}
    </motion.button>
  )
}
