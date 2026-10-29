import { useEffect } from 'react'
import { motion } from 'framer-motion'

export default function StepObstaclesReaction({
  obstacles = [],
  name = 'فندق',
  onNext,
}) {
  const hasObstacles = obstacles.length > 0 && !obstacles.includes('هیچ‌کدوم، سد راهم نیست')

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
      transition={{ duration: 0.4 }}
      onClick={onNext}
      className="w-full flex-1 flex flex-col items-center justify-center text-center cursor-pointer select-none py-16"
      style={{ direction: 'rtl' }}
    >
      <div className="space-y-4">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-[14px] sm:text-[16px] font-bold text-gray-400 dark:text-gray-400 m-0"
        >
          {hasObstacles ? 'کنارتیم' : 'مسیر هموار'}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-[34px] sm:text-[44px] font-black text-gray-900 dark:text-white tracking-tight m-0"
        >
          {hasObstacles ? 'هیچ سدی موندگار نیست.' : 'آماده برای اوج گرفتن.'}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-[20px] sm:text-[26px] font-black text-gray-400 dark:text-gray-400 m-0 leading-snug"
        >
          {hasObstacles ? 'قدم‌به‌قدم با هم حلش می‌کنیم.' : 'با انگیزه و پرقدرت جلو میریم.'}
        </motion.p>
      </div>
    </motion.div>
  )
}
