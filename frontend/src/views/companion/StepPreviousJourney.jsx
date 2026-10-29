import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { getCharacterMorph } from '@domains/companion/lib/character-morphs.js'

export const JOURNEY_OPTIONS = [
  {
    id: 'never_achieved',
    title: 'هیچ‌وقت به نتیجه نرسیدم',
    curve: 'M 42 165 C 110 160, 210 152, 326 150',
    colorGrad: 'gradNever',
    dotY: 150,
    bubblePos: { x: 44, y: 140 },
    reaction: {
      title: 'این بار قفلش رو می‌شکنیم.',
      subtitle: 'وقتی تمرین با ریتم و توان خودت پیش بره، نتیجه موندگار می‌شه.',
    },
    face: 'grumpy',
  },
  {
    id: 'reached_lost',
    title: 'رسیدم، ولی دوباره از دست دادم',
    curve: 'M 42 165 C 110 145, 155 42, 185 40 C 210 42, 255 130, 326 168',
    colorGrad: 'gradLost',
    dotY: 168,
    bubblePos: { x: 44, y: 138 },
    reaction: {
      title: 'رسیدن یه چیزه، نگه‌داشتن یه چیز دیگه.',
      subtitle: 'این بار نگه‌داشتنش رو هم برنامه‌ریزی می‌کنیم.',
    },
    face: 'sweat',
  },
  {
    id: 'was_strong',
    title: 'قوی بودم، ولی الان نه',
    curve: 'M 42 68 C 110 85, 210 140, 326 168',
    colorGrad: 'gradWasStrong',
    dotY: 168,
    bubblePos: { x: 44, y: 44 },
    reaction: {
      title: 'بدنت حافظه فوق‌العاده‌ای داره.',
      subtitle: 'عضله‌ها و قدرتت خیلی زودتر از چیزی که فکر کنی برمی‌گردن.',
    },
    face: 'wink',
  },
  {
    id: 'reached_want_more',
    title: 'رسیدم و بیشتر می‌خوام',
    curve: 'M 42 165 C 120 155, 200 110, 326 42',
    colorGrad: 'gradMore',
    dotY: 42,
    bubblePos: { x: 44, y: 140 },
    reaction: {
      title: 'اشتهای پیشرفت یعنی روحیه قهرمانی.',
      subtitle: 'سطح جدیدی از قدرت و زیبایی رو با هم می‌سازیم.',
    },
    face: 'excited',
  },
]

export default function StepPreviousJourney({
  previousJourney = null,
  onSelectJourney,
  onNext,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'

  const [selectedId, setSelectedId] = useState(previousJourney || null)
  const [isReaction, setIsReaction] = useState(false)
  const timerRef = useRef(null)

  const activeOption =
    JOURNEY_OPTIONS.find((opt) => opt.id === selectedId) || JOURNEY_OPTIONS[1]

  const handleSelect = (id) => {
    setSelectedId(id)
    onSelectJourney(id)
    try {
      beep(true, 840, 0.05, 0)
    } catch {}

    // Clear any prior timer
    if (timerRef.current) clearTimeout(timerRef.current)

    // Smoothly transition into reaction text view after user sees the line drawn
    timerRef.current = setTimeout(() => {
      setIsReaction(true)

      // Auto-advance after 3.2 seconds of reaction reading time
      timerRef.current = setTimeout(() => {
        if (onNext) onNext()
      }, 3200)
    }, 850)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center select-none px-2 min-h-[510px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Top Question / Reaction Header */}
      <div className="w-full max-w-sm flex flex-col items-center min-h-[105px] justify-center mt-2">
        <AnimatePresence mode="wait">
          {!isReaction ? (
            <motion.div
              key="question-header"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center"
            >
              <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
                مسیر قبلی
              </p>
              <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
                تمرین قبلیت چطور پیش رفته؟
              </h1>
              <p className="text-[13px] sm:text-[14px] font-medium text-gray-400 dark:text-gray-400 m-0 leading-snug">
                یکی رو انتخاب کن، تا خطش رو بکشم.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="reaction-header"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center px-2"
            >
              <h1 className="text-[26px] sm:text-[30px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-snug">
                {activeOption.reaction.title}
              </h1>
              <p className="text-[14px] sm:text-[15px] font-bold text-gray-400 dark:text-gray-400 m-0 max-w-xs leading-relaxed">
                {activeOption.reaction.subtitle}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Central Graph Canvas Area */}
      <div className="relative w-full max-w-[340px] h-[210px] sm:h-[230px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 360 210"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Soft Glow filter */}
            <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Gradient 1: Never Achieved (Gentle Orange) */}
            <linearGradient id="gradNever" x1="42" y1="165" x2="326" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>

            {/* Gradient 2: Reached then Lost (Orange -> Bright Lime/Green -> Red/Orange) */}
            <linearGradient id="gradLost" x1="42" y1="165" x2="326" y2="168" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F97316" />
              <stop offset="42%" stopColor="#4ADE80" />
              <stop offset="50%" stopColor="#22C55E" />
              <stop offset="72%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>

            {/* Gradient 3: Was Strong (Green down to Orange) */}
            <linearGradient id="gradWasStrong" x1="42" y1="68" x2="326" y2="168" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22C55E" />
              <stop offset="45%" stopColor="#EAB308" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>

            {/* Gradient 4: Reached & Want More (Vibrant Green up to Electric Blue) */}
            <linearGradient id="gradMore" x1="42" y1="165" x2="326" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="50%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>

            {/* Companion Face Gradient (Always Pure Electric Blue) */}
            <linearGradient id="compFaceGrad" x1="0" y1="0" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="45%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>

          {/* Dotted Background Reference Trajectories (Gray guidelines) */}
          <g stroke="#CBD5E1" strokeWidth="1.8" strokeDasharray="3 4" strokeLinecap="round" opacity="0.85">
            <path d="M 42 165 C 110 160, 210 152, 326 150" />
            <path d="M 42 165 C 110 145, 155 42, 185 40 C 210 42, 255 130, 326 168" />
            <path d="M 42 68 C 110 85, 210 140, 326 168" />
            <path d="M 30 148 L 338 148" opacity="0.4" />
          </g>

          {/* Active Highlighted Trajectory Path */}
          {selectedId && (
            <g key={activeOption.id}>
              {/* Thick soft aura */}
              <motion.path
                d={activeOption.curve}
                stroke={`url(#${activeOption.colorGrad})`}
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                opacity="0.28"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              />

              {/* Main Vivid Solid Line */}
              <motion.path
                d={activeOption.curve}
                stroke={`url(#${activeOption.colorGrad})`}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              />

              {/* Terminal End Point Dot */}
              <motion.circle
                cx="326"
                cy={activeOption.dotY}
                r="4.5"
                fill="#64748B"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.45, duration: 0.2 }}
              />
            </g>
          )}

          {/* Companion Mascot Circular Bubble */}
          <motion.g
            animate={{
              x: activeOption.bubblePos.x,
              y: activeOption.bubblePos.y,
            }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          >
            {/* White Bubble Container with Soft Shadow */}
            <circle
              cx="0"
              cy="0"
              r="22"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="2"
              className="drop-shadow-md"
            />

            {/* Mini Companion Head Blob (Always Vibrant Blue) */}
            <g transform="translate(-16, -16) scale(0.85)">
              <rect
                x="0"
                y="0"
                width="38"
                height="38"
                rx="16"
                fill="url(#compFaceGrad)"
              />

              {/* Rosy Cheeks */}
              {morph.cheeks && (
                <g opacity="0.4">
                  <circle cx="7" cy="24" r="3" fill="#F472B6" />
                  <circle cx="31" cy="24" r="3" fill="#F472B6" />
                </g>
              )}

              {/* Female Bow if isFemale */}
              {isFemale && (
                <g transform="translate(30, 4) scale(0.55) rotate(18)">
                  <path d="M 0 0 C -12 -12, -18 4, 0 3 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.5" />
                  <path d="M 0 0 C 12 -12, 18 4, 0 3 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.5" />
                  <circle cx="0" cy="1" r="2.5" fill="#E11D48" />
                </g>
              )}

              {/* Female Lashes */}
              {isFemale && (
                <g stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" fill="none">
                  <path d="M 8 15 Q 6 12 5 14" />
                  <path d="M 30 15 Q 32 12 33 14" />
                </g>
              )}

              {/* Dynamic Facial Expressions */}
              {activeOption.face === 'grumpy' && (
                /* Grumpy: Neutral sideways look, straight mouth */
                <g>
                  {/* Eyes looking left/sideways */}
                  <ellipse cx="11" cy="19" rx="3.5" ry="4.5" fill="#0F172A" />
                  <ellipse cx="25" cy="19" rx="3.5" ry="4.5" fill="#0F172A" />
                  <circle cx="10" cy="17" r="1.2" fill="#FFFFFF" />
                  <circle cx="24" cy="17" r="1.2" fill="#FFFFFF" />
                  {/* Flat straight mouth */}
                  <line x1="14" y1="26" x2="22" y2="26" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
                </g>
              )}

              {activeOption.face === 'sweat' && (
                /* Sweat: Looking up slightly embarrassed, sweat drop */
                <g>
                  {/* Eyes looking up */}
                  <ellipse cx="12" cy="18" rx="3.5" ry="4.5" fill="#0F172A" />
                  <ellipse cx="26" cy="18" rx="3.5" ry="4.5" fill="#0F172A" />
                  <circle cx="13" cy="16" r="1.3" fill="#FFFFFF" />
                  <circle cx="27" cy="16" r="1.3" fill="#FFFFFF" />
                  {/* Small sweet mouth */}
                  <path d="M 16 26 Q 19 28 22 26" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                  {/* Teardrop Sweat on Forehead */}
                  <path
                    d="M 31 10 C 31 10, 34 14, 34 16 C 34 18, 32.5 19, 31 19 C 29.5 19, 28 18, 28 16 C 28 14, 31 10, 31 10 Z"
                    fill="#38BDF8"
                    stroke="#0284C7"
                    strokeWidth="0.8"
                  />
                </g>
              )}

              {activeOption.face === 'wink' && (
                /* Wink: One eye winking, confident smirk */
                <g>
                  {/* Left Eye: Open with shine */}
                  <ellipse cx="12" cy="18" rx="3.5" ry="4.5" fill="#0F172A" />
                  <circle cx="13" cy="16.5" r="1.3" fill="#FFFFFF" />
                  {/* Right Eye: Closed winking arc */}
                  <path d="M 23 19 Q 27 15 29 19" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  {/* Confident side grin */}
                  <path d="M 16 25 Q 21 28 25 24" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" fill="none" />
                </g>
              )}

              {activeOption.face === 'excited' && (
                /* Excited: Wide sparkling eyes, big joyful mouth */
                <g>
                  {/* Big glossy eyes */}
                  <ellipse cx="12" cy="18" rx="4" ry="5.2" fill="#0F172A" />
                  <ellipse cx="26" cy="18" rx="4" ry="5.2" fill="#0F172A" />
                  <circle cx="13.5" cy="16" r="1.6" fill="#FFFFFF" />
                  <circle cx="27.5" cy="16" r="1.6" fill="#FFFFFF" />
                  {/* Joyful open mouth */}
                  <path d="M 15 24 Q 19 29 23 24 Z" fill="#0F172A" />
                </g>
              )}
            </g>
          </motion.g>
        </svg>
      </div>

      {/* 3. Bottom 2x2 Options Grid (Fades out when in Reaction view) */}
      <div className="w-full max-w-sm px-2 min-h-[145px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {!isReaction ? (
            <motion.div
              key="options-grid"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-2 gap-2.5 w-full"
            >
              {/* Row 1: Right (هیچ‌وقت) & Left (رسیدم، ولی دوباره) */}
              {/* Right: هیچ‌وقت به نتیجه نرسیدم */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelect('never_achieved')}
                className={`py-3.5 px-3 rounded-3xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs leading-snug flex items-center justify-center ${
                  selectedId === 'never_achieved'
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                هیچ‌وقت به نتیجه نرسیدم
              </motion.button>

              {/* Left: رسیدم، ولی دوباره از دست دادم */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelect('reached_lost')}
                className={`py-3.5 px-3 rounded-3xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs leading-snug flex items-center justify-center ${
                  selectedId === 'reached_lost'
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                رسیدم، ولی دوباره از دست دادم
              </motion.button>

              {/* Row 2: Right (قوی بودم) & Left (رسیدم و بیشتر) */}
              {/* Right: قوی بودم، ولی الان نه */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelect('was_strong')}
                className={`py-3.5 px-3 rounded-3xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs leading-snug flex items-center justify-center ${
                  selectedId === 'was_strong'
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                قوی بودم، ولی الان نه
              </motion.button>

              {/* Left: رسیدم و بیشتر می‌خوام */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelect('reached_want_more')}
                className={`py-3.5 px-3 rounded-3xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs leading-snug flex items-center justify-center ${
                  selectedId === 'reached_want_more'
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                رسیدم و بیشتر می‌خوام
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="reaction-continue"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.3 }}
              className="w-full flex justify-center py-2"
            >
              <button
                type="button"
                onClick={onNext}
                className="w-full py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                style={{ backgroundColor: palette?.primary || '#2563EB' }}
              >
                <span>ادامه</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
