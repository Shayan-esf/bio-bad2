import { useEffect } from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

import { OCCUPATION_REACTIONS } from '@domains/companion/lib/occupation-reactions.js'

export { OCCUPATION_REACTIONS } from '@domains/companion/lib/occupation-reactions.js'

export default function StepOccupationReaction({
  occupation = 'student',
  onNext,
}) {
  const data = OCCUPATION_REACTIONS[occupation] || OCCUPATION_REACTIONS.student

  useEffect(() => {
    const timer = setTimeout(() => {
      onNext()
    }, 3000)
    return () => clearTimeout(timer)
  }, [onNext])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35 }}
      onClick={onNext}
      className="w-full flex-1 flex flex-col items-center justify-center text-center cursor-pointer select-none py-3"
      style={{ direction: 'rtl' }}
    >
      <div className="space-y-3 max-w-sm px-2">
        {/* Sub-label tag matching Image 17 */}
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-[12px] sm:text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0"
        >
          {data.tag}
        </motion.p>

        {/* Main Headline: "هم درس،" */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-[34px] sm:text-[42px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight"
        >
          {data.title}
        </motion.h1>

        {/* Subtitle: "هم تمرین." */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-[26px] sm:text-[32px] font-black text-gray-400 dark:text-gray-400 m-0 leading-snug"
        >
          {data.subtitle}
        </motion.p>

        {/* Tailored description: "جلسه‌های کوتاه و بدون وسیله؛ توی هر فاصله‌ای جا می‌شن." */}
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-[14px] sm:text-[15px] font-bold text-gray-500 dark:text-gray-400 m-0 pt-2 leading-relaxed"
        >
          {data.desc}
        </motion.p>

        {/* Bottom hint matching Image 17 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="pt-4 flex flex-col items-center gap-1 text-blue-600 dark:text-blue-400"
        >
          <div className="flex items-center gap-1 text-[14px] font-bold">
            <span>ادامه</span>
            <Icon name="chevron-left" size={16} />
          </div>
          <span className="text-[11px] font-medium text-gray-400 dark:text-gray-400">
            هر جای صفحه بزن
          </span>
        </motion.div>
      </div>
    </motion.div>
  )
}
