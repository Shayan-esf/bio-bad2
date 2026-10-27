import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'

export const WORKOUT_DAYS_FEEDBACK = {
  1: 'یه شروع ملایم؛ برای جا افتادن عادت ورزش در هفته عالیه.',
  2: 'شروع حساب‌شده؛ دو روز در هفته پایه قدرتت رو محکم می‌کنه.',
  3: 'تعادل طلایی! ۳ روز در هفته بهترین ریتم برای نتیجه پایدار و انرژی بالاست.',
  4: 'ریتم عالی و منظم؛ ۴ روز در هفته سرعت عضله‌سازی و چربی‌سوزی رو بالا می‌بره.',
  5: 'اراده فولادی! ۵ روز در هفته برای پیشرفت سریع و فوق‌العاده.',
  6: 'تعهد قهرمانانه! ۶ روز تمرین جدی همراه با ریکاوری دقیق و منظم.',
  7: 'آمادگی بی‌نهایت! هر روز با ترکیبی از تمرین، کشش و استراحت فعال.',
}

export default function StepWorkoutDays({
  workoutDays = 3,
  onSelectDays,
  palette,
}) {
  const daysRow1 = [1, 2, 3, 4, 5, 6]
  const daysRow2 = [7]

  const feedback =
    WORKOUT_DAYS_FEEDBACK[workoutDays] || WORKOUT_DAYS_FEEDBACK[3]

  const handleSelect = (val) => {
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

      {/* Number Selectors Container */}
      <div className="w-full max-w-sm flex flex-col items-center gap-3">
        {/* Row 1: 1 to 6 */}
        <div className="flex items-center justify-center gap-2 sm:gap-2.5 w-full">
          {daysRow1.map((num) => {
            const isSelected = Number(workoutDays) === num
            return (
              <motion.button
                key={num}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSelect(num)}
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full font-black text-[17px] sm:text-[18px] flex items-center justify-center transition-all cursor-pointer shadow-sm ${
                  isSelected
                    ? 'text-white shadow-md'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: palette?.primary || '#2563EB',
                        boxShadow: `0 8px 16px -4px ${palette?.glow || '#60A5FA'}66`,
                      }
                    : undefined
                }
              >
                {toPersianDigits(num)}
              </motion.button>
            )
          })}
        </div>

        {/* Row 2: 7 Centered */}
        <div className="flex items-center justify-center">
          {daysRow2.map((num) => {
            const isSelected = Number(workoutDays) === num
            return (
              <motion.button
                key={num}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSelect(num)}
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full font-black text-[17px] sm:text-[18px] flex items-center justify-center transition-all cursor-pointer shadow-sm ${
                  isSelected
                    ? 'text-white shadow-md'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: palette?.primary || '#2563EB',
                        boxShadow: `0 8px 16px -4px ${palette?.glow || '#60A5FA'}66`,
                      }
                    : undefined
                }
              >
                {toPersianDigits(num)}
              </motion.button>
            )
          })}
        </div>
      </div>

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
