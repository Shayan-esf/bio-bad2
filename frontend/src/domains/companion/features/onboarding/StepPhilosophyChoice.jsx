import { motion } from 'framer-motion'

export default function StepPhilosophyChoice({
  priority = 'diet_first', // 'diet_first' | 'body_first'
  onSelectPriority,
  palette,
}) {
  const isDietFirst = priority === 'diet_first'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="w-full flex flex-col items-center text-center space-y-3"
      style={{ direction: 'rtl' }}
    >
      {/* Dynamic Display matching Images 13 and 14 */}
      <div className="space-y-2 py-2">
        <h1 className="text-[36px] sm:text-[44px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
          {isDietFirst ? 'اول سفره‌ات.' : 'اول بدنت.'}
        </h1>

        <p className="text-[26px] sm:text-[34px] font-black text-gray-400 dark:text-gray-400 m-0 leading-snug">
          {isDietFirst ? 'بعد، بدنت.' : 'بعد، سفره‌ات.'}
        </p>
      </div>

      {/* Selector Pills */}
      <div className="flex items-center justify-center gap-2.5 pt-3 w-full max-w-sm">
        <button
          type="button"
          onClick={() => onSelectPriority('diet_first')}
          className={`flex-1 py-3 px-3 rounded-full font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
            isDietFirst
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
              : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
          }`}
        >
          تمرکز روی تغذیه
        </button>

        <button
          type="button"
          onClick={() => onSelectPriority('body_first')}
          className={`flex-1 py-3 px-3 rounded-full font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
            !isDietFirst
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
              : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
          }`}
        >
          تمرکز روی تمرین
        </button>
      </div>
    </motion.div>
  )
}
