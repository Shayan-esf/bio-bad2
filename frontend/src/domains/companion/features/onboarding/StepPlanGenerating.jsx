import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'

const CYCLING_ITEMS = [
  'کالری روزانه: ۴,۱۰۰ کیلوکالری',
  'پروتئین: ۲۸۰ گرم',
  'روزهای تمرین: ۴ روز در هفته',
  'هدف اولیه: ۱۱۹ کیلوگرم',
]

export default function StepPlanGenerating({
  onNext,
  palette,
}) {
  const [cycleIndex, setCycleIndex] = useState(1) // Default shows "پروتئین: ۲۸۰ گرم" matching Image 32!

  useEffect(() => {
    try {
      beep(true, 780, 0.04, 0)
    } catch {}

    const interval = setInterval(() => {
      setCycleIndex((prev) => (prev + 1) % CYCLING_ITEMS.length)
    }, 1200)

    const timer = setTimeout(() => {
      if (onNext) onNext()
    }, 3200)

    return () => {
      clearInterval(interval)
      clearTimeout(timer)
    }
  }, [onNext])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      onClick={() => onNext && onNext()}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[540px] cursor-pointer"
      style={{ direction: 'rtl' }}
    >
      {/* Spacer */}
      <div className="h-4" />

      {/* 1. Visual Artwork: Coach Gordol Drawing on Whiteboard with Companion Looking Up (Matching Image 32!) */}
      <div className="relative w-full max-w-[320px] h-[300px] sm:h-[340px] flex items-center justify-center my-2">
        <svg
          viewBox="0 0 340 360"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="genShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="coachGradGen" x1="120" y1="40" x2="120" y2="320" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="compGradGen" x1="260" y1="180" x2="260" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="boardGrad" x1="180" y1="60" x2="180" y2="240" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1F5F9" />
            </linearGradient>
          </defs>

          {/* Shadows */}
          <ellipse cx="110" cy="336" rx="48" ry="8" fill="url(#genShadow)" />
          <ellipse cx="260" cy="336" rx="28" ry="6" fill="url(#genShadow)" />
          <ellipse cx="190" cy="326" rx="65" ry="6" fill="url(#genShadow)" />

          {/* ======================================================== */}
          {/* WHITEBOARD & STAND */}
          {/* ======================================================== */}
          {/* Whiteboard Stand Legs */}
          <line x1="140" y1="230" x2="140" y2="326" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="225" y1="230" x2="225" y2="326" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="125" y1="326" x2="155" y2="326" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="210" y1="326" x2="240" y2="326" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
          {/* Horizontal cross bar */}
          <line x1="140" y1="270" x2="225" y2="270" stroke="#CBD5E1" strokeWidth="3" />

          {/* Whiteboard Surface (Rounded White Board) */}
          <rect
            x="85"
            y="54"
            width="180"
            height="176"
            rx="24"
            fill="url(#boardGrad)"
            stroke="#E2E8F0"
            strokeWidth="3.5"
            className="drop-shadow-md"
          />

          {/* Lines drawn on Whiteboard with Marker (Matching Image 32!) */}
          <line x1="180" y1="92" x2="255" y2="92" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="200" y1="106" x2="255" y2="106" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="180" y1="120" x2="255" y2="120" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />

          {/* ======================================================== */}
          {/* COACH GORDOL (Standing, holding marker, writing on board!) */}
          {/* ======================================================== */}
          <g id="coach-gordol">
            {/* Legs */}
            <path d="M 90 240 C 88 265, 84 300, 92 334 C 95 338, 108 338, 110 334 C 114 300, 116 265, 114 240 Z" fill="url(#coachGradGen)" />
            <path d="M 124 240 C 122 265, 120 300, 128 334 C 131 338, 144 338, 146 334 C 150 300, 150 265, 146 240 Z" fill="url(#coachGradGen)" />
            <ellipse cx="102" cy="334" rx="14" ry="6" fill="#1E3A8A" />
            <ellipse cx="136" cy="334" rx="14" ry="6" fill="#1E3A8A" />

            {/* Patterned Navy Shorts */}
            <path d="M 82 204 L 152 204 L 148 250 L 118 250 L 88 250 Z" fill="#1E293B" />

            {/* Strong Muscular Torso (Back & Shoulder Profile) */}
            <path
              d="M 112 110
                 C 155 110, 160 155, 148 206
                 L 85 206
                 C 72 155, 80 110, 112 110 Z"
              fill="url(#coachGradGen)"
            />

            {/* Left Arm Resting at side */}
            <path d="M 82 125 C 64 148, 64 185, 78 214" stroke="#2563EB" strokeWidth="22" strokeLinecap="round" fill="none" />
            <circle cx="78" cy="214" r="11" fill="#1D4ED8" />

            {/* Right Arm Reaching up to Whiteboard with Marker (Matching Image 32!) */}
            <path
              d="M 135 130
                 C 162 135, 172 125, 178 120"
              stroke="#2563EB"
              strokeWidth="20"
              strokeLinecap="round"
              fill="none"
            />
            {/* Hand */}
            <circle cx="178" cy="120" r="9" fill="#1D4ED8" />
            {/* Marker Pen */}
            <rect x="176" y="108" width="8" height="18" rx="2" fill="#0F172A" transform="rotate(35 180 117)" />
            <polygon points="184,106 187,110 181,114" fill="#2563EB" />

            {/* Head (Looking at board) */}
            <ellipse cx="112" cy="80" rx="22" ry="24" fill="url(#coachGradGen)" />
            {/* Eyes looking towards right */}
            <ellipse cx="118" cy="80" rx="4" ry="5.5" fill="#0F172A" />
            <circle cx="120" cy="78" r="1.5" fill="#FFFFFF" />
            <ellipse cx="128" cy="80" rx="3.5" ry="5" fill="#0F172A" />
            <circle cx="129.5" cy="78" r="1.3" fill="#FFFFFF" />
            {/* Friendly Smile */}
            <path d="M 118 90 Q 124 94 128 90" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* CUTE COMPANION MASCOT (Looking up at Coach attentively!) */}
          {/* ======================================================== */}
          <g id="companion-mascot" transform="translate(260, 240)">
            {/* Feet */}
            <ellipse cx="-10" cy="88" rx="8" ry="5" fill="#1E40AF" />
            <ellipse cx="10" cy="88" rx="8" ry="5" fill="#1E40AF" />

            {/* Chubby Body looking up */}
            <path
              d="M 0 0
                 C 25 0, 28 40, 25 72
                 C 22 84, 14 88, 0 88
                 C -14 88, -22 84, -25 72
                 C -28 40, -25 0, 0 0 Z"
              fill="url(#compGradGen)"
            />

            {/* Arms at sides */}
            <path d="M -22 35 C -28 45, -26 65, -18 68" stroke="#2563EB" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M 22 35 C 28 45, 26 65, 18 68" stroke="#2563EB" strokeWidth="8" strokeLinecap="round" fill="none" />

            {/* Big Curious Eyes looking up & left at Coach */}
            <ellipse cx="-7" cy="22" rx="6" ry="8" fill="#0F172A" />
            <circle cx="-5" cy="18" r="2.8" fill="#FFFFFF" />
            <ellipse cx="11" cy="22" rx="6" ry="8" fill="#0F172A" />
            <circle cx="13" cy="18" r="2.8" fill="#FFFFFF" />

            {/* Cute Little Smile */}
            <path d="M -1 32 Q 2 36 6 32" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* 2. Text Section (Matching Image 32 Exactly!) */}
      <div className="flex flex-col items-center mt-2 mb-4">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          انتخاب‌هایت، کنار هم
        </p>

        <h1 className="text-[34px] sm:text-[40px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-tight">
          شروع تو، شکل می‌گیره.
        </h1>

        <motion.p
          key={cycleIndex}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="text-[16px] sm:text-[17px] font-bold text-gray-500 dark:text-gray-400 m-0"
        >
          {toPersianDigits(CYCLING_ITEMS[cycleIndex])}
        </motion.p>
      </div>
    </motion.div>
  )
}
