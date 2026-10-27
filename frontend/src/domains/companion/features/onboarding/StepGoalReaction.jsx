import { useEffect } from 'react'
import { motion } from 'framer-motion'

export function getGoalReaction(goal = 'lose_weight') {
  if (goal === 'gain_weight') {
    return {
      title: 'کمی قوی‌تر.',
      subtitle: 'هر روز، کمی بهتر.',
    }
  }
  if (goal === 'maintain') {
    return {
      title: 'متعادل و پایدار.',
      subtitle: 'هر روز، کمی بهتر.',
    }
  }
  return {
    title: 'کمی سبک‌تر.',
    subtitle: 'هر روز، کمی بهتر.',
  }
}

export default function StepGoalReaction({
  goal = 'lose_weight',
  onNext,
}) {
  const reaction = getGoalReaction(goal)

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
      className="w-full flex-1 flex flex-col items-center justify-center text-center cursor-pointer select-none py-6"
      style={{ direction: 'rtl' }}
    >
      <div className="space-y-3">
        {/* Main Reaction Title: "کمی سبک‌تر." */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="text-[34px] sm:text-[42px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight"
        >
          {reaction.title}
        </motion.h1>

        {/* Subtitle: "هر روز، کمی بهتر." */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-[20px] sm:text-[24px] font-black text-gray-400 dark:text-gray-400 m-0 leading-snug"
        >
          {reaction.subtitle}
        </motion.p>
      </div>
    </motion.div>
  )
}
