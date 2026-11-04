import { useState } from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

export default function PortionSheetHeader({ categoryTheme, foodItem, onClose }) {
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = Boolean(foodItem?.image) && !imageFailed

  if (showImage) {
    return (
      <div className="relative w-full h-36 sm:h-44 shrink-0 overflow-hidden">
        <img
          src={foodItem.image}
          alt={foodItem?.nameFa || ''}
          onError={() => setImageFailed(true)}
          className="absolute inset-0 w-full h-full object-cover rounded-[20px]"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="absolute top-3.5 left-3.5 w-8 h-8 rounded-full bg-white/85 dark:bg-black/60 backdrop-blur-md text-gray-800 dark:text-gray-100 flex items-center justify-center shadow-md hover:bg-white dark:hover:bg-black transition-all cursor-pointer z-10"
        >
          <Icon name="xmark" size={16} />
        </button>
      </div>
    )
  }

  return (
    <div className={`relative w-full h-36 sm:h-44 shrink-0 overflow-hidden bg-gradient-to-br ${categoryTheme.bgGradient} flex flex-col items-center justify-center`}>
      <div className={`absolute -top-12 -right-12 w-48 h-48 rounded-full ${categoryTheme.blobColor} blur-3xl pointer-events-none`} />
      <div className={`absolute -bottom-10 -left-10 w-44 h-44 rounded-full ${categoryTheme.blobColor} blur-2xl pointer-events-none`} />

      <motion.div
        initial={{ scale: 0.8, rotate: -5 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="relative flex flex-col items-center justify-center"
      >
        <div className="w-24 h-6 rounded-full bg-black/10 dark:bg-white/10 blur-sm absolute -bottom-2 scale-x-125 pointer-events-none" />
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/80 dark:bg-white/10 backdrop-blur-md border border-white/60 dark:border-white/15 shadow-xl flex items-center justify-center">
          <span className="text-5xl sm:text-6xl select-none drop-shadow-md" aria-hidden>
            {foodItem?.icon || categoryTheme.badgeIcon}
          </span>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={onClose}
        aria-label="بستن"
        className="absolute top-3.5 left-3.5 w-8 h-8 rounded-full bg-white/85 dark:bg-black/60 backdrop-blur-md text-gray-800 dark:text-gray-100 flex items-center justify-center shadow-md hover:bg-white dark:hover:bg-black transition-all cursor-pointer z-10"
      >
        <Icon name="xmark" size={16} />
      </button>
    </div>
  )
}
