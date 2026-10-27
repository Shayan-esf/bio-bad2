import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'
import Icon from '../../../../components/ui/Icon.jsx'

export const MINDSET_STATEMENTS = [
  {
    id: 'exercise_selection',
    text: 'انتخاب حرکت مناسب برای خودم برام سخته.',
  },
  {
    id: 'boring_quitting',
    text: 'تمرین‌ها رو سخت یا خسته‌کننده می‌بینم و راحت ول می‌کنم.',
  },
  {
    id: 'losing_motivation',
    text: 'وقتی نتیجه رو نمی‌بینم، انگیزه‌ام می‌پره.',
  },
]

export default function StepMindsetStatements({
  mindsetStatements = [],
  onStatementsChange,
  palette,
}) {
  const selected = Array.isArray(mindsetStatements) ? mindsetStatements : []

  const toggleStatement = (id) => {
    try {
      beep(true, 840, 0.04, 0)
    } catch {}

    if (selected.includes(id)) {
      onStatementsChange(selected.filter((item) => item !== id))
    } else {
      onStatementsChange([...selected, id])
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-center text-center select-none px-2"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Tag */}
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        بی‌تعارف
      </p>

      {/* 2. Main Question */}
      <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-tight">
        کدوم جمله‌ها شبیه توئه؟
      </h1>

      {/* 3. Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-6 max-w-xs leading-relaxed">
        هر چندتا که هست، روشنش کن. هیچ‌کدوم هم اوکیه.
      </p>

      {/* 4. The 3 Statement Cards (Matching Image 20 Exactly) */}
      <div className="w-full max-w-sm flex flex-col gap-3">
        {MINDSET_STATEMENTS.map((item) => {
          const isChecked = selected.includes(item.id)
          return (
            <motion.div
              key={item.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleStatement(item.id)}
              className={`w-full py-4 px-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-right ${
                isChecked
                  ? 'bg-blue-50/40 dark:bg-blue-500/10 border-blue-500/50 dark:border-blue-500/40 shadow-xs'
                  : 'bg-gray-50/80 dark:bg-white/5 border-gray-100 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/10'
              }`}
            >
              {/* Statement text on right (in RTL) */}
              <span className="flex-1 text-[14px] sm:text-[15px] font-bold text-gray-800 dark:text-gray-100 leading-snug pl-3">
                {item.text}
              </span>

              {/* Radio/Checkbox circle indicator on left */}
              <div
                className={`w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
                  isChecked
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-transparent'
                }`}
                style={
                  isChecked
                    ? { backgroundColor: palette?.primary || '#2563EB', borderColor: palette?.primary || '#2563EB' }
                    : undefined
                }
              >
                {isChecked && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Icon name="check" size={13} className="text-white" />
                  </motion.div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
