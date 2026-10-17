import { motion } from 'framer-motion'
import BioPodLogo from './BioPodLogo.jsx'

/**
 * BrandLoadingScreen
 * Official BioPod animated brand loading state.
 *
 * @param {boolean} fullscreen - Render as full-page overlay (default: true)
 * @param {string} message - Custom loading text or status message
 * @param {number} size - Logo diameter size in px (default: 68)
 * @param {boolean} showGlow - Show soft ambient colored glow behind logo
 * @param {string} className - Additional CSS classes
 */
export default function BrandLoadingScreen({
  fullscreen = true,
  message = 'در حال بارگذاری و آماده‌سازی...',
  size = 68,
  showGlow = true,
  className = '',
}) {
  const content = (
    <div className="flex flex-col items-center justify-center text-center select-none font-sans">
      {/* Brand Logo with Ambient Glow */}
      <div className="relative flex items-center justify-center">
        {showGlow && (
          <motion.div
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.35, 0.7, 0.35],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute w-28 h-28 rounded-full bg-gradient-to-tr from-blue-600/30 to-indigo-500/30 blur-2xl pointer-events-none"
          />
        )}

        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <BioPodLogo size={size} interactive={false} />
        </motion.div>
      </div>

      {/* Brand Title & Subtitle */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.45 }}
        className="mt-4 space-y-1"
      >
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-base sm:text-lg font-black tracking-tight text-[var(--label)]">
            بایوپـد
          </span>
          <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
            BioPod
          </span>
        </div>

        {message && (
          <p className="text-xs font-medium text-[var(--label-3)] max-w-xs px-4 m-0 leading-relaxed">
            {message}
          </p>
        )}
      </motion.div>

      {/* Modern Indeterminate Progress Bar */}
      <div className="mt-5 w-36 sm:w-44 h-1.5 rounded-full bg-[var(--surface-2)] border border-[var(--sep)] overflow-hidden relative">
        <motion.div
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            duration: 1.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="w-1/2 h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-400 shadow-sm"
        />
      </div>
    </div>
  )

  if (fullscreen) {
    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-[var(--surface)]/95 backdrop-blur-md p-4 ${className}`}
        role="status"
        aria-live="polite"
      >
        {content}
      </div>
    )
  }

  return (
    <div
      className={`py-8 sm:py-12 flex items-center justify-center w-full ${className}`}
      role="status"
      aria-live="polite"
    >
      {content}
    </div>
  )
}
