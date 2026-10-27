import { motion } from 'framer-motion'

export default function StepGender({
  gender,
  onSelectGender,
  palette,
}) {
  const options = [
    { id: 'female', label: 'دختر' },
    { id: 'male', label: 'پسر' },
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
        کمی دربارهٔ تو
      </span>

      {/* Main Headline */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        جنسیتت چیه؟
      </h1>

      {/* Subtitle */}
      <p className="text-[14px] sm:text-[15px] font-bold text-gray-400 dark:text-gray-400 m-0 pb-2">
        برای تنظیم محاسبات بدنت.
      </p>

      {/* Options */}
      <div className="flex items-center justify-center gap-3 pt-2 w-full max-w-xs">
        {options.map((opt) => {
          const isSelected = gender === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectGender(opt.id)}
              className={`flex-1 py-3 px-6 rounded-full font-black text-[15px] transition-all cursor-pointer shadow-xs active:scale-95 text-center ${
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
