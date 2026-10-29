import { motion } from 'framer-motion'

export default function StepPregnancy({
  maternalStatus,
  onSelectStatus,
  palette,
}) {
  const options = [
    { id: 'none', label: 'نه، هیچ‌کدوم' },
    { id: 'pregnant', label: 'باردارم' },
    { id: 'nursing', label: 'شیر می‌دم' },
  ]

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
        مراقبت از تو
      </span>

      {/* Main Headline */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        الان باردار یا شیرده‌ای؟
      </h1>

      {/* Subtitle */}
      <p className="text-[14px] sm:text-[15px] font-bold text-gray-400 dark:text-gray-400 m-0 pb-2">
        اگه آره، برنامه رو ایمن‌تر می‌چینیم.
      </p>

      {/* 3 Pills in row matching Image 6 */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 w-full max-w-sm">
        {options.map((opt) => {
          const isSelected = maternalStatus === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectStatus(opt.id)}
              className={`py-3 px-5 rounded-full font-black text-[14px] sm:text-[15px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
                isSelected
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                  : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
