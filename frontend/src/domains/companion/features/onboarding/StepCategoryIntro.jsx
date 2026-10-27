import { useEffect } from 'react'
import { motion } from 'framer-motion'

export default function StepCategoryIntro({
  onNext,
  palette,
}) {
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
      <div className="space-y-4 flex flex-col items-center">
        {/* Top Tag: "برای بدنت" */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-[15px] sm:text-[17px] font-bold text-blue-600 dark:text-blue-400 m-0"
        >
          برای بدنت
        </motion.p>

        {/* Title: "تمرین." */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-[52px] sm:text-[68px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-none"
        >
          تمرین.
        </motion.h1>

        {/* Subtitle: "قدرت، با ریتم تو." */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-[20px] sm:text-[24px] font-black text-gray-400 dark:text-gray-400 m-0"
        >
          قدرت، با ریتم تو.
        </motion.p>

        {/* Accent Bar */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="w-16 h-1 rounded-full bg-blue-600 dark:bg-blue-400 mt-2"
        />
      </div>
    </motion.div>
  )
}
