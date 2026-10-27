import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export const ACTIVITY_LEVELS = [
  {
    id: 'mostly_sitting',
    title: 'بیشتر نشسته‌م',
    subtitle: 'بیشتر روز پشت میز یا روی مبلم.',
    bars: 1,
  },
  {
    id: 'light_walking',
    title: 'یه کم راه می‌رم',
    subtitle: 'بین کارها بلند می‌شم و راه می‌رم.',
    bars: 2,
  },
  {
    id: 'active_standing',
    title: 'سرپا و فعالم',
    subtitle: 'بیشتر روز سرپا و در حرکتم.',
    bars: 3,
  },
  {
    id: 'heavy_labor',
    title: 'کار فیزیکی سنگین',
    subtitle: 'تمام روز با بدنم کار می‌کنم.',
    bars: 4,
  },
]

export default function StepDailyActivity({
  dailyActivityLevel = 'heavy_labor',
  onSelectActivityLevel,
  onNext,
  palette,
}) {
  const handleSelect = (id) => {
    onSelectActivityLevel(id)
    try {
      beep(true, 840, 0.04, 0)
    } catch {}
    setTimeout(() => {
      if (onNext) onNext()
    }, 280)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[520px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          ریتم زندگی‌ات
        </p>
        <h1 className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1.5 leading-tight">
          روزت چقدر فعاله؟
        </h1>
        <p className="text-[13px] sm:text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0 max-w-xs">
          بدون تمرین‌ها. شک داشتی، پایین‌ترش رو بزن.
        </p>
      </div>

      {/* 2. 4 Activity Option Cards (Matching Screenshot 2 Exactly!) */}
      <div className="w-full max-w-sm flex flex-col gap-3 my-4">
        {ACTIVITY_LEVELS.map((item) => {
          const isSelected = item.id === dailyActivityLevel

          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect(item.id)}
              className={`w-full p-4 rounded-3xl transition-all flex items-center justify-between text-right cursor-pointer shadow-xs ${
                isSelected
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md ring-2 ring-blue-500/30'
                  : 'bg-gray-50/90 dark:bg-white/5 border border-gray-100 dark:border-white/5 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10'
              }`}
            >
              {/* Text content */}
              <div className="flex flex-col items-start pr-1">
                <span className="text-[16px] sm:text-[17px] font-black leading-snug">
                  {item.title}
                </span>
                <span
                  className={`text-[12px] sm:text-[13px] font-bold mt-0.5 ${
                    isSelected
                      ? 'text-gray-300 dark:text-gray-600'
                      : 'text-gray-400 dark:text-gray-400'
                  }`}
                >
                  {item.subtitle}
                </span>
              </div>

              {/* Signal Bar Indicator (4 bars) */}
              <div className="flex items-end gap-1 pl-1">
                {[1, 2, 3, 4].map((barNum) => {
                  const isLit = barNum <= item.bars
                  const heightClass =
                    barNum === 1 ? 'h-3' : barNum === 2 ? 'h-4' : barNum === 3 ? 'h-5' : 'h-6'

                  return (
                    <div
                      key={barNum}
                      className={`w-1 rounded-full transition-all ${heightClass} ${
                        isLit
                          ? isSelected
                            ? 'bg-white dark:bg-gray-900'
                            : 'bg-gray-900 dark:bg-white'
                          : isSelected
                          ? 'bg-white/20 dark:bg-gray-900/20'
                          : 'bg-gray-200 dark:bg-white/15'
                      }`}
                    />
                  )
                })}
              </div>
            </motion.button>
          )
        })}
      </div>

      {/* 3. Empty spacer for balanced layout */}
      <div className="h-4" />
    </motion.div>
  )
}
