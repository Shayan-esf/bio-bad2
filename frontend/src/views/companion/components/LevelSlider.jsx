import { useRef } from 'react'
import { motion } from 'framer-motion'
import {
  FITNESS_LEVELS,
  fitnessLevelPercent,
  fitnessLevelIndexFromClick,
} from '@domains/companion/lib/fitness-levels.js'

// The RTL experience track: tapping snaps to the nearest of the three levels, and the fill
// grows from the right edge (right = 0, left = full width).
export default function LevelSlider({ activeLevel, palette, onSelectIndex }) {
  const trackRef = useRef(null)
  const percentage = fitnessLevelPercent(activeLevel)

  return (
      <div className="w-full max-w-sm px-4 pt-1 pb-2">
        <div
          ref={trackRef}
          onClick={(e) =>
            onSelectIndex(fitnessLevelIndexFromClick(e.currentTarget.getBoundingClientRect(), e.clientX))
          }
          className="relative w-full h-8 flex items-center cursor-pointer select-none touch-none"
        >
          {/* Base Inactive Track */}
          <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-white/15" />

          {/* Active Highlight Fill Bar (From Right to Current Thumb) */}
          <div
            className="absolute right-0 h-1.5 rounded-full transition-all duration-300"
            style={{
              width: `${percentage}%`,
              backgroundColor: palette?.primary || '#2563EB',
            }}
          />

          {/* 3 Step Snap Points */}
          <div className="absolute inset-0 flex items-center justify-between pointer-events-none px-0.5">
            {FITNESS_LEVELS.map((lvl) => {
              const isPastOrActive = lvl.index <= activeLevel.index
              return (
                <div
                  key={lvl.id}
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    isPastOrActive
                      ? 'bg-blue-600 border-white dark:border-[#0c0d14] shadow-xs'
                      : 'bg-white dark:bg-[#1E293B] border-gray-300 dark:border-gray-600'
                  }`}
                  style={
                    isPastOrActive
                      ? { backgroundColor: palette?.primary || '#2563EB' }
                      : undefined
                  }
                />
              )
            })}
          </div>

          {/* Draggable Active Thumb Handle */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-blue-600 border-2 border-white dark:border-[#0c0d14] shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing pointer-events-none"
            style={{
              right: `calc(${percentage}% - 14px)`,
              backgroundColor: palette?.primary || '#2563EB',
              boxShadow: `0 4px 14px -2px ${palette?.glow || '#60A5FA'}88`,
            }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          >
            <div className="w-2 h-2 rounded-full bg-white" />
          </motion.div>
        </div>

        {/* Labels underneath the slider */}
        <div className="flex items-center justify-between text-[12px] sm:text-[13px] font-bold text-gray-400 dark:text-gray-500 mt-2">
          {/* Right: تازه‌کار */}
          <button
            type="button"
            onClick={() => onSelectIndex(0)}
            className={`transition-colors cursor-pointer ${
              activeLevel.index === 0
                ? 'text-blue-600 dark:text-blue-400 font-black'
                : 'hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            تازه‌کار
          </button>

          {/* Middle: متوسط (optional hint tap) */}
          <button
            type="button"
            onClick={() => onSelectIndex(1)}
            className={`transition-colors cursor-pointer ${
              activeLevel.index === 1
                ? 'text-blue-600 dark:text-blue-400 font-black'
                : 'hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            متوسط
          </button>

          {/* Left: حرفه‌ای */}
          <button
            type="button"
            onClick={() => onSelectIndex(2)}
            className={`transition-colors cursor-pointer ${
              activeLevel.index === 2
                ? 'text-blue-600 dark:text-blue-400 font-black'
                : 'hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            حرفه‌ای
          </button>
        </div>
      </div>
  )
}
