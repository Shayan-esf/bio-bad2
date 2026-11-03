import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toFaNum } from '../../calorie-data.js'
import { formatFa } from './calories-overview-model.js'

/**
 * MacroBar component:
 * Clean row with dot + label on right, formatted fraction on left.
 * Progress bar grows from right to left (RTL).
 * Shows coral overshoot segment when over goal.
 */
function MacroBar({
  label,
  value,
  goal,
  color,
  kcalPerGram = 4,
  dayKcal = 2000,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const isOver = goal > 0 && value > goal
  const safeGoal = Math.max(1, goal)
  const ratio = Math.min(1, value / safeGoal)
  const overshootShare = isOver ? Math.min(1, (value - goal) / value) : 0
  const remainingGrams = Math.round(goal - value)
  const macroKcal = Math.round(value * kcalPerGram)
  const daySharePct = dayKcal > 0 ? Math.round((macroKcal / dayKcal) * 100) : 0

  return (
    <div
      onClick={() => setIsOpen(prev => !prev)}
      className="select-none cursor-pointer group"
    >
      <div className="flex items-center justify-between text-xs mb-1.5">
        {/* Right side: colored dot + label */}
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ backgroundColor: color }}
          />
          <span className="font-bold text-[12px] text-[var(--label)]">
            {label}
          </span>
        </div>

        {/* Left side: fraction */}
        <div className="font-mono text-xs flex items-center">
          <span className={`font-black ${isOver ? 'text-[#FF5A36]' : 'text-[var(--label)]'}`}>
            {formatFa(value)}
          </span>
          <span className="text-[11px] text-[var(--label-2)] font-medium mr-1">
            / {formatFa(goal)} گرم
          </span>
        </div>
      </div>

      {/* Progress Track (RTL right-to-left) */}
      <div className="w-full h-2 bg-black/[0.05] dark:bg-white/[0.08] rounded-full overflow-hidden relative flex flex-row">
        {!isOver ? (
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: color }}
            initial={{ width: 0 }}
            animate={{ width: `${ratio * 100}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        ) : (
          <>
            {/* Goal portion in base macro color */}
            <div
              className="h-full"
              style={{
                backgroundColor: color,
                width: `${(1 - overshootShare) * 100}%`,
              }}
            />
            {/* Overshoot portion in coral */}
            <div
              className="h-full bg-[#FF6B55] rounded-l-full"
              style={{ width: `${overshootShare * 100}%` }}
            />
          </>
        )}
      </div>

      {/* Expandable Micro-Facts */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden pt-2"
          >
            <div className="flex items-center justify-around text-[10px] text-[var(--label-2)] bg-[var(--surface-2)] border border-black/5 dark:border-white/5 px-3 py-1.5 rounded-xl">
              <div>
                <span>{isOver ? 'بیشتر از هدف: ' : 'مانده: '}</span>
                <span className={`font-bold ${isOver ? 'text-[#FF5A36]' : 'text-[var(--label)]'}`}>
                  {formatFa(Math.abs(remainingGrams))} گرم
                </span>
              </div>
              <div>
                <span>انرژی: </span>
                <span className="font-bold text-[var(--label)]">
                  {formatFa(macroKcal)} کالری
                </span>
              </div>
              <div>
                <span>سهم روز: </span>
                <span className="font-bold text-[var(--label)]">
                  {toFaNum(daySharePct)}٪
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default MacroBar