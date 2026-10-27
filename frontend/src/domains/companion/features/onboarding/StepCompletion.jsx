import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import CompanionMoodBubble from '../../components/CompanionMoodBubble.jsx'
import {
  COMPANION_PALETTES,
  PERSONALITY_TRAITS,
} from '../../store/companion-store.js'

export default function StepCompletion({
  name = 'فندق',
  colorKey = 'blue',
  personality = 'friendly',
  voiceEnabled = true,
  onToggleVoice,
}) {
  const palette = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue
  const pTrait =
    PERSONALITY_TRAITS.find((p) => p.id === personality) ||
    PERSONALITY_TRAITS[0]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="w-full flex flex-col items-center text-center space-y-4"
      style={{ direction: 'rtl' }}
    >
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-black">
        <Icon name="check" size={13} />
        <span>همه‌چیز آماده و تکمیل شد</span>
      </div>

      <h1 className="text-[26px] sm:text-[30px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        خوش اومدی به تیم ما، {name}!
      </h1>

      <p className="text-[14px] text-gray-500 dark:text-gray-400 font-medium m-0 max-w-xs">
        از امروز در تمام تمرینات، ثبت رکوردها و روزمرگی‌های ورزشی کنارت خواهد
        بود.
      </p>

      {/* Greeting Bubble */}
      <div className="w-full max-w-xs pt-1">
        <CompanionMoodBubble
          text={pTrait.greetingFa}
          name={name}
          colorKey={colorKey}
          voiceEnabled={voiceEnabled}
          onToggleVoice={onToggleVoice}
        />
      </div>

      {/* Companion Stats Badge Card */}
      <div className="flex items-center justify-between w-full max-w-xs p-3 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-start">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white"
            style={{ backgroundColor: palette.primary }}
          >
            <Icon name="sparkles" size={16} />
          </div>
          <div>
            <div className="text-[12px] font-black text-gray-900 dark:text-white">
              سطح ۱ · رفیق وفادار
            </div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400">
              شخصیت {pTrait.titleFa}
            </div>
          </div>
        </div>
        <div className="text-end">
          <span className="text-[11px] font-black text-blue-600 dark:text-blue-400">
            روز اول
          </span>
        </div>
      </div>
    </motion.div>
  )
}
