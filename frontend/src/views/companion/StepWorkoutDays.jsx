import { motion } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { WORKOUT_DAYS_FEEDBACK } from '@domains/companion/lib/onboarding-data.jsx'
import WeeklySessionsRingPicker from '@shared/ui/pickers/WeeklySessionsRingPicker.jsx'

export default function StepWorkoutDays({
  workoutDays = 3,
  onSelectDays,
  palette,
}) {
  const feedback =
    WORKOUT_DAYS_FEEDBACK[workoutDays] || WORKOUT_DAYS_FEEDBACK[3]

  const handleSelect = val => {
    onSelectDays(val)
    try {
      beep(true, 780 + val * 60, 0.04, 0)
    } catch {}
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-center text-center px-2 select-none"
      style={{ direction: 'rtl' }}
    >
      {/* Title */}
      <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
        هفته‌ای چند روز می‌خوای تمرین کنی؟
      </h2>

      {/* Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-medium text-gray-500 dark:text-gray-400 m-0 mb-5">
        روزی که انتخاب می‌کنی، یه قراره با خودت.
      </p>

      {/* Interactive 7-Segment Goal Ring + Pill Selector */}
      <WeeklySessionsRingPicker
        value={workoutDays}
        onChange={handleSelect}
        accentColor={palette?.primary || '#2563EB'}
      />

      {/* Reactive Motivation Note */}
      <motion.div
        key={workoutDays}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-5 px-3 py-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 max-w-xs"
      >
        <p className="text-[12px] font-bold text-gray-600 dark:text-gray-300 m-0 leading-relaxed">
          {feedback}
        </p>
      </motion.div>
    </motion.div>
  )
}
