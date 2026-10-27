import { useEffect } from 'react'
import { motion } from 'framer-motion'

export default function StepGreetingSplash({ name = 'فندق', onNext }) {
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
        {/* "سلام،" */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-[28px] sm:text-[34px] font-black text-gray-400 dark:text-gray-400 m-0"
        >
          سلام،
        </motion.p>

        {/* "{name}." */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-[44px] sm:text-[54px] font-black text-gray-900 dark:text-white tracking-tight m-0"
        >
          {name}.
        </motion.h1>

        {/* "روز اولت، از همین‌جا." */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-[15px] sm:text-[17px] font-bold text-gray-400 dark:text-gray-400 m-0 pt-2"
        >
          روز اولت، از همین‌جا.
        </motion.p>
      </div>
    </motion.div>
  )
}
