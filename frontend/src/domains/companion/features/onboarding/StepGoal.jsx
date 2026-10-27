import { motion } from 'framer-motion'

export default function StepGoal({
  goal,
  onSelectGoal,
  palette,
}) {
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
        مسیر تو
      </span>

      {/* Main Headline */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 pb-1">
        دنبال چه تغییری؟
      </h1>

      {/* Grid of 3 options matching Image 7 */}
      <div className="w-full max-w-sm flex flex-col items-center gap-3 pt-2">
        <div className="flex items-center justify-center gap-3 w-full">
          <button
            type="button"
            onClick={() => onSelectGoal('gain_weight')}
            className={`flex-1 py-3 px-4 rounded-full font-black text-[14px] sm:text-[15px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
              goal === 'gain_weight'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
            }`}
          >
            اضافه کردن وزن
          </button>

          <button
            type="button"
            onClick={() => onSelectGoal('lose_weight')}
            className={`flex-1 py-3 px-4 rounded-full font-black text-[14px] sm:text-[15px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
              goal === 'lose_weight'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
            }`}
          >
            کم کردن وزن
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectGoal('maintain')}
          className={`py-3 px-8 rounded-full font-black text-[14px] sm:text-[15px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
            goal === 'maintain'
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
              : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
          }`}
        >
          حفظ وزن
        </button>
      </div>
    </motion.div>
  )
}
