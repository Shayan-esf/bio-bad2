import { motion } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import { COMPANION_PALETTES } from '../store/companion-store.js'

export default function CompanionMoodBubble({
  text = 'سلام قهرمان! برای تمرین امروز آماده‌ای؟',
  name = 'فندق',
  colorKey = 'blue',
  voiceEnabled = true,
  onToggleVoice,
  className = '',
}) {
  const palette = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative p-3.5 rounded-2xl bg-white/90 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-xs backdrop-blur-sm ${className}`}
      style={{ direction: 'rtl' }}
    >
      <div className="flex items-start gap-2.5">
        <div className="flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="text-[11px] font-black"
              style={{ color: palette.primary }}
            >
              {name}
            </span>
            <span className="text-[10px] text-[var(--label-2)] opacity-80">
              رفیق ورزشی
            </span>
          </div>
          <p className="text-[13px] leading-relaxed font-semibold text-[var(--label)] m-0">
            {text}
          </p>
        </div>

        {onToggleVoice && (
          <button
            type="button"
            onClick={onToggleVoice}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              voiceEnabled
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300'
                : 'bg-black/5 dark:bg-white/5 text-[var(--label-2)]'
            }`}
            title={voiceEnabled ? 'صدا فعال' : 'صدا غیرفعال'}
          >
            <Icon name={voiceEnabled ? 'volume2' : 'volumeX'} size={15} />
          </button>
        )}
      </div>
    </motion.div>
  )
}
