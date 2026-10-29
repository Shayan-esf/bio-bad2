import { motion } from 'framer-motion'
import { COMPANION_PALETTES } from '@domains/companion/store/companion-store.js'

export default function StepColorTheme({
  name = 'فندق',
  colorKey = 'blue',
  onColorChange,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="w-full flex flex-col items-center text-center space-y-4"
      style={{ direction: 'rtl' }}
    >
      <span className="text-[12px] font-bold text-gray-400 dark:text-gray-500 tracking-wide">
        ظاهر و استایل ۳بعدی
      </span>

      <h1 className="text-[26px] sm:text-[30px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        رنگ پوست {name} چطور باشه؟
      </h1>

      <p className="text-[14px] text-gray-500 dark:text-gray-400 font-medium m-0 max-w-xs">
        رنگ مورد علاقه‌ات رو انتخاب کن تا فرم بدنش همرنگ حس تو بشه.
      </p>

      {/* Color Circles Selector */}
      <div className="grid grid-cols-3 gap-3 w-full max-w-xs pt-2">
        {Object.entries(COMPANION_PALETTES).map(([key, pal]) => {
          const isSelected = colorKey === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onColorChange(key)}
              className={`flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-white dark:bg-white/10 border-blue-500 shadow-md ring-2 ring-blue-500/20 scale-105'
                  : 'bg-white/60 dark:bg-white/5 border-gray-200/80 dark:border-white/5 hover:border-gray-300'
              }`}
            >
              <div
                className="w-10 h-10 rounded-full shadow-inner mb-2 flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${pal.glow}, ${pal.primary}, ${pal.secondary})`,
                }}
              >
                {isSelected && (
                  <span className="w-2.5 h-2.5 rounded-full bg-white shadow-xs" />
                )}
              </div>
              <span className="text-[11px] font-black text-gray-800 dark:text-gray-200">
                {pal.nameFa}
              </span>
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
