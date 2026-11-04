import { motion } from 'framer-motion'

import Icon from '@shared/ui/Icon.jsx'

export function AnalyzingStage() {
  return (
    <div className="py-14 flex flex-col items-center text-center">
      <div className="relative w-20 h-20 mb-5 flex items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-emerald-500"
          animate={{ scale: [1, 1.25, 1], opacity: [0.7, 0, 0.7] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
        <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <Icon name="utensils" size={28} />
        </div>
      </div>

      <p className="text-xs text-[var(--label-2)] font-bold">
        خواندن پالت رنگی بشقاب روی پردازندهٔ گوشی
      </p>
    </div>
  )
}
