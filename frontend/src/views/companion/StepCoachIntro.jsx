import { motion } from 'framer-motion'

export default function StepCoachIntro({
  name = 'فندق',
  onNext,
  palette,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="w-full flex flex-col items-center text-center space-y-3"
      style={{ direction: 'rtl' }}
    >
      {/* Sub-label tag */}
      <span className="text-[12px] font-bold text-gray-400 dark:text-gray-400 tracking-wide">
        با مربی‌ات آشنا شو
      </span>

      {/* Main Headline */}
      <h1 className="text-[30px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
        من مربی هوشمند تو هستم.
      </h1>

      {/* Subtitle */}
      <p className="text-[24px] sm:text-[30px] font-black text-gray-400 dark:text-gray-400 m-0 leading-snug">
        قراره بهت کمک کنم.
      </p>

      {/* Friendly note with companion name */}
      <p className="text-[15px] sm:text-[17px] font-bold text-gray-500 dark:text-gray-400 m-0 pt-2">
        {name}، توی مسیر تمرین و تغذیه قدم‌به‌قدم کنارت می‌مونم.
      </p>
    </motion.div>
  )
}
