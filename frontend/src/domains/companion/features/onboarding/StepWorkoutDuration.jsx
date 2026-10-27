import { useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'

export const DURATION_STEPS = [15, 20, 30, 40, 45, 50, 60, 75, 90, 120]

export default function StepWorkoutDuration({
  workoutDuration = 60,
  onDurationChange,
  palette,
}) {
  const rulerRef = useRef(null)

  const handleSelect = (val) => {
    const clamped = Math.max(15, Math.min(120, val))
    onDurationChange(clamped)
    try {
      beep(true, 750 + clamped * 4, 0.04, 0)
    } catch {}
  }

  // Ticks to display on the ruler
  const displayTicks = [20, 30, 40, 50, 60, 75, 90]

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-center text-center select-none px-2"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Tag */}
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        زمان تو
      </p>

      {/* 2. Main Question */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-3 leading-tight">
        برای هر تمرین، چقدر وقت داری؟
      </h1>

      {/* 3. Prominent Duration Display */}
      <div className="flex flex-col items-center justify-center my-3">
        <motion.span
          key={workoutDuration}
          initial={{ scale: 0.88, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.15 }}
          className="text-[52px] sm:text-[60px] font-black text-gray-900 dark:text-white leading-none tracking-tight"
        >
          {toPersianDigits(workoutDuration)}
        </motion.span>
        <span className="text-[14px] font-bold text-gray-400 dark:text-gray-500 mt-1">
          دقیقه
        </span>
      </div>

      {/* 4. Interactive Ruler Slider */}
      <div className="w-full max-w-sm px-4 pt-2 pb-4">
        <div
          ref={rulerRef}
          className="relative w-full h-16 flex items-center justify-between select-none cursor-pointer"
        >
          {/* Base Track Line */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 rounded-full bg-gray-200 dark:bg-white/10" />

          {/* Ruler Ticks */}
          {displayTicks.map((tick) => {
            const isCurrent = workoutDuration === tick
            return (
              <div
                key={tick}
                onClick={() => handleSelect(tick)}
                className="relative z-10 flex flex-col items-center cursor-pointer group py-2"
              >
                {/* Tick Bar */}
                <div
                  className={`w-1 rounded-full transition-all duration-200 ${
                    isCurrent
                      ? 'h-8 bg-blue-600 shadow-md -translate-y-1'
                      : 'h-4 bg-gray-300 dark:bg-gray-600 group-hover:h-5 group-hover:bg-gray-400'
                  }`}
                  style={
                    isCurrent
                      ? { backgroundColor: palette?.primary || '#2563EB' }
                      : undefined
                  }
                />

                {/* Number Label */}
                <span
                  className={`text-[12px] font-bold mt-2 transition-colors ${
                    isCurrent
                      ? 'text-blue-600 dark:text-blue-400 font-black'
                      : 'text-gray-400 dark:text-gray-500'
                  }`}
                >
                  {toPersianDigits(tick)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
