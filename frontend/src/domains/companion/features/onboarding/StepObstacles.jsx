import { motion } from 'framer-motion'

export const OBSTACLE_OPTIONS = [
  'وقت ندارم',
  'انگیزه‌ام زود می‌پره',
  'نمی‌دونم از کجا شروع کنم',
  'گوشی و حواس‌پرتی',
  'هوس و بی‌برنامگی',
  'تنهایی سخته',
]

const NONE_OPTION = 'هیچ‌کدوم، سد راهم نیست'

export default function StepObstacles({
  obstacles = [],
  onObstaclesChange,
  palette,
}) {
  const toggleObstacle = (item) => {
    if (item === NONE_OPTION) {
      if (obstacles.includes(NONE_OPTION)) {
        onObstaclesChange([])
      } else {
        onObstaclesChange([NONE_OPTION])
      }
      return
    }

    const withoutNone = obstacles.filter((o) => o !== NONE_OPTION)
    if (withoutNone.includes(item)) {
      onObstaclesChange(withoutNone.filter((o) => o !== item))
    } else {
      onObstaclesChange([...withoutNone, item])
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="w-full flex flex-col items-center text-center space-y-3"
      style={{ direction: 'rtl' }}
    >
      {/* Sub-label tag */}
      <span className="text-[12px] font-bold text-gray-400 dark:text-gray-400 tracking-wide">
        یک شروع آگاهانه
      </span>

      {/* Main Headline */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        چی سدِ راهته؟
      </h1>

      {/* Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0 pb-1">
        هر موردی که به تو نزدیکه.
      </p>

      {/* Cloud of obstacle options matching Image 11 */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2 max-w-sm">
        {OBSTACLE_OPTIONS.map((item) => {
          const isSelected = obstacles.includes(item)
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggleObstacle(item)}
              className={`py-2.5 px-4 rounded-full font-bold text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
                isSelected
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-black shadow-md'
                  : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
              }`}
            >
              {item}
            </button>
          )
        })}

        {/* None option in its own row */}
        <div className="w-full flex justify-center pt-1">
          <button
            type="button"
            onClick={() => toggleObstacle(NONE_OPTION)}
            className={`py-2.5 px-6 rounded-full font-bold text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
              obstacles.includes(NONE_OPTION)
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-black shadow-md'
                : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
            }`}
          >
            {NONE_OPTION}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
