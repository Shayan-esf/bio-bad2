import { t } from '@shared/lib/i18n/i18n.js'
import { motion } from 'framer-motion'

/**
 * Skeleton Loader Component with Shimmer Gradient Wave
 */
export function ChartSkeletonLoader({ h = 260, isFa = true }) {
  return (
    <div
      className="w-full relative overflow-hidden rounded-2xl flex flex-col justify-between p-4 bg-black/[0.02] dark:bg-white/[0.02] border border-[var(--sep)]/40"
      style={{ height: h }}
    >
      {/* Shimmer sweep animation */}
      <motion.div
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-black/[0.04] dark:via-white/[0.05] to-transparent pointer-events-none"
        animate={{ translateX: ['-100%', '200%'] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
      />

      {/* Mock Grid Lines */}
      <div className="w-full h-full flex flex-col justify-between py-2">
        {[1, 2, 3, 4].map(k => (
          <div key={k} className="w-full flex items-center gap-3">
            <div className="w-8 h-2.5 rounded-md bg-[var(--sep)]/60 animate-pulse" />
            <div className="flex-1 border-b border-dashed border-[var(--sep)]/50" />
          </div>
        ))}
      </div>

      {/* Mock Wave Line */}
      <div className="absolute inset-x-8 bottom-10 h-24 flex items-end pointer-events-none opacity-40">
        <svg viewBox="0 0 400 80" className="w-full h-full stroke-[var(--accent)] fill-none">
          <motion.path
            d="M 10,60 Q 90,20 180,45 T 380,25"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: [0, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.5 }}
          />
        </svg>
      </div>

      {/* Loading Label */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[var(--surface-card)]/90 backdrop-blur-md border border-[var(--sep)] text-[var(--label-2)] shadow-xs">
          {t("Loading trend curve...")}
        </span>
      </div>
    </div>
  )
}
