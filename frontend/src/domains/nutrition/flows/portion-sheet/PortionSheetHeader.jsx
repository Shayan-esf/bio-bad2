import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

export default function PortionSheetHeader({ categoryTheme, foodItem, onClose }) {
  return (
    <div className={`relative w-full h-40 sm:h-48 bg-gradient-to-br ${categoryTheme.bgGradient} overflow-hidden shrink-0 border-b ${categoryTheme.accentBorder} flex flex-col items-center justify-center`}>
      {/* Ambient 3D Glow Blobs */}
      <div className={`absolute -top-12 -right-12 w-48 h-48 rounded-full ${categoryTheme.blobColor} blur-3xl pointer-events-none`} />
      <div className={`absolute -bottom-10 -left-10 w-44 h-44 rounded-full ${categoryTheme.blobColor} blur-2xl pointer-events-none`} />

      {/* Floating Category Badge Pill on Top Right */}
      <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 dark:bg-black/70 backdrop-blur-md text-[11px] font-black border border-black/5 dark:border-white/10 shadow-sm z-10 text-[var(--label)]">
        <span>{categoryTheme.badgeIcon}</span>
        <span>{foodItem?.categoryFa || categoryTheme.labelFa}</span>
      </div>

      {/* Close Button on Top Left */}
      <button
        type="button"
        onClick={onClose}
        aria-label="بستن"
        className="absolute top-3.5 left-3.5 w-8 h-8 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-md text-gray-800 dark:text-gray-100 flex items-center justify-center shadow-md hover:bg-white dark:hover:bg-black transition-all cursor-pointer z-10"
      >
        <Icon name="xmark" size={16} />
      </button>

      {/* Central 3D Icon Presentation */}
      <motion.div
        initial={{ scale: 0.8, rotate: -5 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="relative flex flex-col items-center justify-center"
      >
        {/* 3D Platform Disk */}
        <div className="w-24 h-6 rounded-full bg-black/10 dark:bg-white/10 blur-sm absolute -bottom-2 transform scale-x-125 pointer-events-none" />
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/80 dark:bg-white/10 backdrop-blur-md border border-white/60 dark:border-white/15 shadow-xl flex items-center justify-center">
          <span className="text-5xl sm:text-6xl select-none transform hover:scale-110 transition-transform duration-300 drop-shadow-md">
            {foodItem?.icon || categoryTheme.badgeIcon}
          </span>
        </div>
      </motion.div>

      {/* Subtitle / Group indicator */}
      <span className="mt-2 text-[11px] font-bold text-[var(--label-2)] tracking-wide">
        گروه غذایی: {foodItem?.categoryFa || categoryTheme.labelFa}
      </span>
    </div>
  )
}