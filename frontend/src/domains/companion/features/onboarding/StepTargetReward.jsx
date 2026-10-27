import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export const REWARD_OPTIONS = [
  {
    id: 'trip',
    title: 'سفر یا تفریح خاص',
    type: 'trip',
  },
  {
    id: 'gift',
    title: 'هدیه‌ای که مدتیه می‌خوام بخرم',
    type: 'gift',
  },
  {
    id: 'clothes',
    title: 'لباس جدید با سایز دلخواهم',
    type: 'clothes',
  },
  {
    id: 'party',
    title: 'یک جشن یا شام عالی با دوستان',
    type: 'party',
  },
]

export default function StepTargetReward({
  targetReward = 'gift',
  onSelectReward,
  onNext,
  name = 'فندق',
  palette,
}) {
  const initialIndex = Math.max(
    0,
    REWARD_OPTIONS.findIndex((r) => r.id === targetReward)
  )
  const [currentIndex, setCurrentIndex] = useState(initialIndex >= 0 ? initialIndex : 1)

  const activeOption = REWARD_OPTIONS[currentIndex]

  const goTo = (index) => {
    if (index >= 0 && index < REWARD_OPTIONS.length) {
      setCurrentIndex(index)
      onSelectReward(REWARD_OPTIONS[index].id)
      try {
        beep(true, 780 + index * 40, 0.03, 0)
      } catch {}
    }
  }

  const handleNext = () => {
    onSelectReward(activeOption.id)
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    if (onNext) onNext()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[530px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          بعد از رسیدن
        </p>
        <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
          به خودت چی هدیه می‌دی؟
        </h1>
        <p className="text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0">
          بکش کنار و یکی رو بردار.
        </p>
      </div>

      {/* 2. Companion Mascot Carousel Holding Reward Item (Matching Screenshot 5 Exactly!) */}
      <div className="relative w-full max-w-[340px] h-[260px] sm:h-[280px] flex items-center justify-center my-1 overflow-hidden">
        {/* Soft Circular Backdrop */}
        <div className="absolute w-56 h-56 rounded-full bg-blue-50/60 dark:bg-blue-500/5 -z-10" />

        {/* Flanking Left Figure */}
        {currentIndex > 0 && (
          <div
            className="absolute left-[-24px] opacity-35 scale-75 blur-[0.5px] pointer-events-auto cursor-pointer"
            onClick={() => goTo(currentIndex - 1)}
          >
            <RewardMascotSvg option={REWARD_OPTIONS[currentIndex - 1]} />
          </div>
        )}

        {/* Center Active Figure */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeOption.id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full flex items-center justify-center"
          >
            <RewardMascotSvg option={activeOption} isPrimary />
          </motion.div>
        </AnimatePresence>

        {/* Flanking Right Figure */}
        {currentIndex < REWARD_OPTIONS.length - 1 && (
          <div
            className="absolute right-[-24px] opacity-35 scale-75 blur-[0.5px] pointer-events-auto cursor-pointer"
            onClick={() => goTo(currentIndex + 1)}
          >
            <RewardMascotSvg option={REWARD_OPTIONS[currentIndex + 1]} />
          </div>
        )}
      </div>

      {/* 3. Title & Pagination Indicator */}
      <div className="flex flex-col items-center gap-2 my-2">
        <h2 className="text-[20px] sm:text-[22px] font-black text-gray-900 dark:text-white m-0">
          {activeOption.title}
        </h2>

        {/* Pagination Dots */}
        <div className="flex items-center gap-1.5 mt-1">
          {REWARD_OPTIONS.map((item, idx) => {
            const isActive = idx === currentIndex
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(idx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  isActive
                    ? 'w-6 h-2 bg-blue-600'
                    : 'w-2 h-2 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400'
                }`}
              />
            )
          })}
        </div>
      </div>

      {/* 4. Action Button: "همین رو می‌خوام" */}
      <div className="w-full max-w-sm px-2 pb-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="w-full h-14 rounded-2xl font-black text-[16px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          همین رو می‌خوام
        </motion.button>
      </div>
    </motion.div>
  )
}

function RewardMascotSvg({ option, isPrimary = false }) {
  return (
    <svg
      viewBox="0 0 240 280"
      className="w-56 h-full overflow-visible select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={`rewardShadow-${option.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`rewardCompGrad-${option.id}`} x1="120" y1="30" x2="120" y2="240" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="35%" stopColor="#2563EB" />
          <stop offset="85%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        <linearGradient id="giftBoxGrad" x1="120" y1="130" x2="120" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="70%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>

        <linearGradient id="giftRibbonGrad" x1="120" y1="125" x2="120" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="120" cy="254" rx="55" ry="9" fill={`url(#rewardShadow-${option.id})`} />

      {/* Little Feet */}
      <ellipse cx="94" cy="246" rx="13" ry="8" fill="#1E40AF" />
      <ellipse cx="146" cy="246" rx="13" ry="8" fill="#1E40AF" />

      {/* Companion Chubby Body */}
      <path
        d="M 120 40
           C 180 40, 186 125, 182 195
           C 178 226, 156 244, 120 244
           C 84 244, 62 226, 58 195
           C 54 125, 60 40, 120 40 Z"
        fill={`url(#rewardCompGrad-${option.id})`}
      />

      {/* Big Cute Eyes */}
      <ellipse cx="98" cy="115" rx="11" ry="14" fill="#0F172A" />
      <circle cx="102" cy="110" r="5" fill="#FFFFFF" />
      <circle cx="95" cy="120" r="2.2" fill="#FFFFFF" />

      <ellipse cx="142" cy="115" rx="11" ry="14" fill="#0F172A" />
      <circle cx="146" cy="110" r="5" fill="#FFFFFF" />
      <circle cx="139" cy="120" r="2.2" fill="#FFFFFF" />

      {/* Cheerful Smile */}
      <path d="M 112 126 Q 120 134 128 126" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />

      {/* ======================================================== */}
      {/* REWARD ACCESSORY HELD BY COMPANION */}
      {/* ======================================================== */}
      {option.type === 'gift' && (
        <g id="gift-box">
          {/* Box Body */}
          <rect x="88" y="152" width="64" height="58" rx="8" fill="url(#giftBoxGrad)" stroke="#F59E0B" strokeWidth="1.5" />
          {/* Vertical Ribbon */}
          <rect x="114" y="152" width="12" height="58" fill="url(#giftRibbonGrad)" />
          {/* Horizontal Ribbon */}
          <rect x="88" y="174" width="64" height="12" fill="url(#giftRibbonGrad)" />
          {/* Golden Ribbon Bow on Top */}
          <path d="M 120 152 C 112 136, 96 138, 108 150 Z" fill="url(#giftRibbonGrad)" />
          <path d="M 120 152 C 128 136, 144 138, 132 150 Z" fill="url(#giftRibbonGrad)" />
          <circle cx="120" cy="152" r="4.5" fill="#B45309" />
          {/* Arms holding the box */}
          <path d="M 64 165 C 60 185, 84 195, 96 182" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M 176 165 C 180 185, 156 195, 144 182" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />
        </g>
      )}

      {option.type === 'trip' && (
        <g id="map-backpack">
          {/* Folded Map */}
          <rect x="74" y="154" width="64" height="52" rx="6" fill="#FEF3C7" stroke="#CBD5E1" strokeWidth="1.5" transform="rotate(-6 100 180)" />
          <path d="M 80 172 Q 100 162 120 180" stroke="#0284C7" strokeWidth="2.5" fill="none" />
          <circle cx="85" cy="172" r="3" fill="#EF4444" />
          <circle cx="118" cy="180" r="3" fill="#22C55E" />
          {/* Arm holding map */}
          <path d="M 64 165 C 60 185, 80 195, 88 184" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M 176 165 C 180 185, 160 195, 148 182" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />
        </g>
      )}

      {option.type === 'clothes' && (
        <g id="clothes-hanger">
          {/* Hanger */}
          <path d="M 140 144 L 160 134 L 180 144 Z" stroke="#D97706" strokeWidth="2" fill="none" />
          <path d="M 160 134 C 160 128, 165 125, 163 120" stroke="#D97706" strokeWidth="2" fill="none" />
          {/* Jacket */}
          <path d="M 136 145 C 140 145, 180 145, 184 145 L 188 200 L 132 200 Z" fill="#FBBF24" stroke="#F59E0B" strokeWidth="1.5" />
          <rect x="156" y="145" width="8" height="55" fill="#F59E0B" />
          {/* Arm holding hanger */}
          <path d="M 64 165 C 60 185, 84 195, 96 182" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M 176 165 C 180 175, 172 185, 162 165" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />
        </g>
      )}

      {option.type === 'party' && (
        <g id="party-treat">
          {/* Party Balloon / Celebration Gift */}
          <ellipse cx="145" cy="140" rx="16" ry="20" fill="#EC4899" />
          <path d="M 145 160 L 140 185" stroke="#94A3B8" strokeWidth="1.5" />
          {/* Cupcake */}
          <rect x="90" y="165" width="30" height="25" rx="4" fill="#FDE68A" />
          <ellipse cx="105" cy="165" rx="18" ry="12" fill="#F472B6" />
          <circle cx="105" cy="155" r="4" fill="#EF4444" />
          {/* Arms holding */}
          <path d="M 64 165 C 60 185, 84 195, 96 182" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M 176 165 C 180 185, 156 195, 144 182" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />
        </g>
      )}
    </svg>
  )
}
