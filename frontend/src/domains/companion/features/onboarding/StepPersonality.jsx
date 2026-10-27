import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { PERSONALITY_TRAITS } from '../../store/companion-store.js'

export default function StepPersonality({
  name = 'فندق',
  personality = 'friendly',
  onPersonalityChange,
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
        روحیه و لحن همراهی
      </span>

      <h1 className="text-[26px] sm:text-[30px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        شخصیت {name} چطور باشه؟
      </h1>

      <p className="text-[14px] text-gray-500 dark:text-gray-400 font-medium m-0 max-w-xs">
        طرز حرف زدن و لحن تشویق کردنش رو با سبک تمرینت هماهنگ کن.
      </p>

      {/* Personality Cards List */}
      <div className="flex flex-col gap-2.5 w-full max-w-sm pt-1">
        {PERSONALITY_TRAITS.map((item) => {
          const isSelected = personality === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPersonalityChange(item.id)}
              className={`flex items-start gap-3 p-3.5 rounded-2xl border text-start transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 shadow-sm ring-1 ring-blue-500/20'
                  : 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/5 hover:border-gray-300'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : 'bg-black/5 dark:bg-white/10 text-gray-600 dark:text-gray-300'
                }`}
              >
                <Icon name={item.icon} size={18} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className="text-[13.5px] font-black text-gray-900 dark:text-white m-0">
                    {item.titleFa}
                  </h3>
                  {isSelected && (
                    <span className="text-[11px] font-black text-blue-600 dark:text-blue-400">
                      انتخاب شد
                    </span>
                  )}
                </div>
                <p className="text-[11.5px] text-gray-500 dark:text-gray-400 font-medium m-0 leading-relaxed">
                  {item.subtitleFa}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
