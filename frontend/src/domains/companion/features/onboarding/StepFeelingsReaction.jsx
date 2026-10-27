import { motion } from 'framer-motion'

export default function StepFeelingsReaction({
  feelings = [],
  onNext,
}) {
  const displayFeelings =
    feelings && feelings.length > 0
      ? feelings.slice(0, 3).join(' · ')
      : 'اعتماد به نفس · حال بهتر'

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
        {/* Top Tag showing selected feelings: "اعتماد به نفس · حال بهتر" */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-[14px] sm:text-[16px] font-bold text-gray-400 dark:text-gray-400 m-0"
        >
          {displayFeelings}
        </motion.p>

        {/* Title: "این، دلیل توئه." */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-[36px] sm:text-[46px] font-black text-gray-900 dark:text-white tracking-tight m-0"
        >
          این، دلیل توئه.
        </motion.h1>

        {/* Subtitle: "یادمون می‌مونه." */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-[24px] sm:text-[30px] font-black text-gray-400 dark:text-gray-400 m-0 leading-snug"
        >
          یادمون می‌مونه.
        </motion.p>
      </div>
    </motion.div>
  )
}
