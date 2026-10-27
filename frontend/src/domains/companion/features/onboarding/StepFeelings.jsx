import { motion } from 'framer-motion'

export const FEELING_OPTIONS = [
  'اعتماد به نفس',
  'انرژی بیشتر',
  'خواب بهتر',
  'حال بهتر',
  'تمرکز',
  'قدرت',
  'سلامتی بلندمدت',
  'راضی از فرم بدنم',
  'احساس غرور',
  'نگرانی کمتر راجع به سلامتی',
]

export default function StepFeelings({
  feelings = [],
  onFeelingsChange,
  palette,
}) {
  const toggleFeeling = (item) => {
    if (feelings.includes(item)) {
      onFeelingsChange(feelings.filter((f) => f !== item))
    } else {
      if (feelings.length < 3) {
        onFeelingsChange([...feelings, item])
      }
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
        دلیل تو
      </span>

      {/* Main Headline */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        چه حسی می‌خوای؟
      </h1>

      {/* Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0 pb-1">
        این تغییر چی به زندگیت اضافه کنه؟ تا سه مورد.
      </p>

      {/* Pills Cloud */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2 max-w-sm">
        {FEELING_OPTIONS.map((item) => {
          const isSelected = feelings.includes(item)
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggleFeeling(item)}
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
      </div>
    </motion.div>
  )
}
