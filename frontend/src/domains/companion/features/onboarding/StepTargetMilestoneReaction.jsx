import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'

export default function StepTargetMilestoneReaction({
  weightLossPace = 500,
  currentWeight = 139,
  targetWeight = 119,
  onNext,
  palette,
}) {
  const weightDiff = Math.max(5, (currentWeight || 139) - (targetWeight || 119))
  const pace = Math.max(100, weightLossPace || 500)
  const totalWeeks = Math.max(4, Math.round((weightDiff * 1000) / pace))

  // Estimate Persian target month e.g. "تا ۱۰ شهریور."
  const targetDate = new Date()
  targetDate.setDate(targetDate.getDate() + totalWeeks * 7)

  // Persian month names
  const persianMonths = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ]

  // Approximate solar month
  const targetMonthIndex = (targetDate.getMonth() + 2) % 12
  const targetMonthName = persianMonths[targetMonthIndex]
  const targetDay = ((targetDate.getDate() % 28) + 1)

  useEffect(() => {
    try {
      beep(true, 740, 0.05, 0)
    } catch {}

    const timer = setTimeout(() => {
      if (onNext) onNext()
    }, 2900)

    return () => clearTimeout(timer)
  }, [onNext])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      onClick={() => onNext && onNext()}
      className="w-full flex flex-col items-center justify-center text-center select-none px-6 min-h-[520px] cursor-pointer"
      style={{ direction: 'rtl' }}
    >
      <div className="flex flex-col items-center">
        <h1 className="text-[40px] sm:text-[48px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-3 leading-tight">
          حدوداً {toPersianDigits(totalWeeks)} هفته.
        </h1>

        <p className="text-[32px] sm:text-[38px] font-black text-gray-400 dark:text-gray-500 m-0 leading-tight">
          تا {toPersianDigits(targetDay)} {targetMonthName}.
        </p>
      </div>
    </motion.div>
  )
}
