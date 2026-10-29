import { useState } from 'react'
import { motion } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { COMPANION_PALETTES } from '@domains/companion/store/companion-store.js'

export const GLASSES_OPTIONS = [
  { id: 'thin_round', label: 'گرد نازک' },
  { id: 'nerd', label: 'مربعی' },
  { id: 'round', label: 'کلاسیک' },
  { id: 'sunglasses', label: 'دودی' },
  { id: 'none', label: 'بدون عینک' },
]

export const HAIR_OPTIONS = [
  { id: 'slick', label: 'کلاسیک' },
  { id: 'spiky', label: 'کوتاه' },
  { id: 'curly', label: 'فر' },
  { id: 'long', label: 'بلند' },
  { id: 'bald', label: 'ساده' },
]

export const HAIR_COLORS = [
  { id: 'default', color: '#3B82F6', label: 'هم‌رنگ بدن' },
  { id: 'black', color: '#0F172A', label: 'مشکی' },
  { id: 'brown', color: '#78350F', label: 'قهوه‌ای' },
  { id: 'blonde', color: '#FBBF24', label: 'طلایی' },
  { id: 'pink', color: '#EC4899', label: 'صورتی' },
]

export default function StepAvatarCustomization({
  name = 'فندق',
  colorKey = 'blue',
  avatarCustomization = { hairStyle: 'slick', hairColor: 'default', glasses: 'nerd' },
  onColorChange,
  onAvatarChange,
  onNext,
  palette,
}) {
  const [activeTab, setActiveTab] = useState('glasses') // 'glasses', 'hair_color', 'hair', 'color'
  const [glasses, setGlasses] = useState(avatarCustomization?.glasses || 'nerd')
  const [hairStyle, setHairStyle] = useState(avatarCustomization?.hairStyle || 'slick')
  const [hairColor, setHairColor] = useState(avatarCustomization?.hairColor || 'default')

  const handleSelectGlasses = (id) => {
    setGlasses(id)
    onAvatarChange({ glasses: id })
    try { beep(true, 820, 0.03, 0) } catch {}
  }

  const handleSelectHair = (id) => {
    setHairStyle(id)
    onAvatarChange({ hairStyle: id })
    try { beep(true, 850, 0.03, 0) } catch {}
  }

  const handleSelectHairColor = (id) => {
    setHairColor(id)
    onAvatarChange({ hairColor: id })
    try { beep(true, 880, 0.03, 0) } catch {}
  }

  const handleSelectColor = (key) => {
    onColorChange(key)
    try { beep(true, 920, 0.03, 0) } catch {}
  }

  const handleNext = () => {
    onAvatarChange({ glasses, hairStyle, hairColor })
    try { beep(true, 880, 0.05, 0) } catch {}
    if (onNext) onNext()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[550px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          شخصیت تو
        </p>
        <h1 className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
          حالا، کمی شبیه تو.
        </h1>
      </div>

      {/* 2. Live Interactive Character Mascot (Matching Screenshot 6 Exactly!) */}
      <div className="relative w-full max-w-[260px] h-[230px] sm:h-[250px] flex flex-col items-center justify-center my-1">
        <CustomizedCompanionSvg
          colorKey={colorKey}
          glasses={glasses}
          hairStyle={hairStyle}
          hairColor={hairColor}
        />

        {/* Name Pill Badge below companion */}
        <div className="mt-1 bg-white/90 dark:bg-gray-800/90 border border-gray-200/80 dark:border-white/10 rounded-full px-4 py-0.5 shadow-xs">
          <span className="text-[13px] font-black text-gray-800 dark:text-gray-200">
            {name}
          </span>
        </div>
      </div>

      {/* 3. Customization Tabs: [عینک] [رنگ مو] [مو] [رنگ] */}
      <div className="w-full max-w-sm flex items-center justify-between gap-1.5 p-1 bg-gray-100 dark:bg-white/5 rounded-2xl my-2">
        <button
          type="button"
          onClick={() => setActiveTab('glasses')}
          className={`flex-1 py-2.5 rounded-xl text-[13px] font-black transition-all cursor-pointer ${
            activeTab === 'glasses'
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
          }`}
        >
          عینک
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('hair_color')}
          className={`flex-1 py-2.5 rounded-xl text-[13px] font-black transition-all cursor-pointer ${
            activeTab === 'hair_color'
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
          }`}
        >
          رنگ مو
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('hair')}
          className={`flex-1 py-2.5 rounded-xl text-[13px] font-black transition-all cursor-pointer ${
            activeTab === 'hair'
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
          }`}
        >
          مو
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('color')}
          className={`flex-1 py-2.5 rounded-xl text-[13px] font-black transition-all cursor-pointer ${
            activeTab === 'color'
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
          }`}
        >
          رنگ
        </button>
      </div>

      {/* 4. Options Row (Circular Thumbnails Matching Screenshot 6!) */}
      <div className="w-full max-w-sm flex items-center justify-between px-2 my-2 min-h-[64px]">
        {/* Tab 1: Glasses */}
        {activeTab === 'glasses' && (
          <div className="w-full flex items-center justify-between">
            {GLASSES_OPTIONS.map((opt) => {
              const isSelected = opt.id === glasses

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectGlasses(opt.id)}
                  className={`w-13 h-13 rounded-full flex items-center justify-center p-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-3 ring-gray-900 dark:ring-white scale-110 shadow-sm'
                      : 'hover:scale-105 opacity-80 hover:opacity-100'
                  }`}
                >
                  <GlassesThumbSvg type={opt.id} />
                </button>
              )
            })}
          </div>
        )}

        {/* Tab 2: Hair Style */}
        {activeTab === 'hair' && (
          <div className="w-full flex items-center justify-between">
            {HAIR_OPTIONS.map((opt) => {
              const isSelected = opt.id === hairStyle

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectHair(opt.id)}
                  className={`w-13 h-13 rounded-full flex items-center justify-center p-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-3 ring-gray-900 dark:ring-white scale-110 shadow-sm'
                      : 'hover:scale-105 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-blue-500 flex flex-col items-center justify-center text-[10px] text-white font-black">
                    {opt.label}
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* Tab 3: Hair Color */}
        {activeTab === 'hair_color' && (
          <div className="w-full flex items-center justify-around">
            {HAIR_COLORS.map((hc) => {
              const isSelected = hc.id === hairColor

              return (
                <button
                  key={hc.id}
                  type="button"
                  onClick={() => handleSelectHairColor(hc.id)}
                  className={`w-11 h-11 rounded-full transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-3 ring-gray-900 dark:ring-white scale-115 shadow-sm'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: hc.color }}
                  title={hc.label}
                />
              )
            })}
          </div>
        )}

        {/* Tab 4: Body Color Theme */}
        {activeTab === 'color' && (
          <div className="w-full flex items-center justify-between">
            {Object.keys(COMPANION_PALETTES).map((key) => {
              const p = COMPANION_PALETTES[key]
              const isSelected = key === colorKey

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectColor(key)}
                  className={`w-11 h-11 rounded-full transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-3 ring-gray-900 dark:ring-white scale-115 shadow-sm'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: p.primary }}
                  title={p.nameFa}
                />
              )
            })}
          </div>
        )}
      </div>

      {/* 5. Action Button: "همینه" (Matching Screenshot 6!) */}
      <div className="w-full max-w-sm px-2 pb-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="w-full h-14 rounded-2xl font-black text-[16px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          همینه
        </motion.button>
      </div>
    </motion.div>
  )
}

function CustomizedCompanionSvg({ colorKey, glasses, hairStyle, hairColor }) {
  const p = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue
  const hairFill =
    hairColor === 'default'
      ? p.primary
      : HAIR_COLORS.find((c) => c.id === hairColor)?.color || p.primary

  return (
    <svg
      viewBox="0 0 240 260"
      className="w-56 h-full overflow-visible select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="custShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="custGrad" x1="120" y1="40" x2="120" y2="240" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.glow || '#60A5FA'} />
          <stop offset="35%" stopColor={p.primary || '#2563EB'} />
          <stop offset="85%" stopColor={p.secondary || '#1D4ED8'} />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="120" cy="246" rx="55" ry="9" fill="url(#custShadow)" />

      {/* Little Feet */}
      <ellipse cx="94" cy="238" rx="13" ry="8" fill={p.secondary || '#1D4ED8'} />
      <ellipse cx="146" cy="238" rx="13" ry="8" fill={p.secondary || '#1D4ED8'} />

      {/* Chubby Companion Mascot Body */}
      <path
        d="M 120 48
           C 178 48, 184 125, 180 190
           C 176 220, 154 238, 120 238
           C 86 238, 64 220, 60 190
           C 56 125, 62 48, 120 48 Z"
        fill="url(#custGrad)"
      />

      {/* Arms */}
      <rect x="44" y="112" width="16" height="48" rx="8" fill={p.primary || '#2563EB'} />
      <rect x="180" y="112" width="16" height="48" rx="8" fill={p.primary || '#2563EB'} />

      {/* Eyes */}
      <ellipse cx="98" cy="118" rx="12" ry="15" fill="#0F172A" />
      <circle cx="102" cy="112" r="5" fill="#FFFFFF" />
      <circle cx="95" cy="122" r="2.2" fill="#FFFFFF" />

      <ellipse cx="142" cy="118" rx="12" ry="15" fill="#0F172A" />
      <circle cx="146" cy="112" r="5" fill="#FFFFFF" />
      <circle cx="139" cy="122" r="2.2" fill="#FFFFFF" />

      {/* Cute Smile */}
      <path d="M 114 128 Q 120 134 126 128" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />

      {/* ======================================================== */}
      {/* HAIRSTYLE OVERLAY (Matching Screenshot 6: Slick side sweep) */}
      {/* ======================================================== */}
      {hairStyle === 'slick' && (
        <path
          d="M 72 65
             C 68 35, 100 20, 135 24
             C 165 28, 175 48, 158 65
             C 142 50, 120 45, 100 52
             C 86 58, 76 65, 72 65 Z"
          fill={hairFill}
          stroke="#0F172A"
          strokeWidth="1.2"
        />
      )}

      {hairStyle === 'spiky' && (
        <path
          d="M 80 55 L 90 28 L 105 45 L 120 22 L 135 45 L 150 28 L 160 55 Z"
          fill={hairFill}
        />
      )}

      {hairStyle === 'curly' && (
        <g fill={hairFill}>
          <circle cx="85" cy="45" r="14" />
          <circle cx="105" cy="35" r="15" />
          <circle cx="125" cy="35" r="15" />
          <circle cx="145" cy="42" r="14" />
          <circle cx="160" cy="52" r="12" />
        </g>
      )}

      {/* ======================================================== */}
      {/* GLASSES OVERLAY (Matching Screenshot 6!) */}
      {/* ======================================================== */}
      {glasses === 'nerd' && (
        <g id="nerd-glasses">
          {/* Bridge */}
          <rect x="110" y="106" width="20" height="5" rx="2" fill="#0F172A" />
          {/* Left Frame */}
          <rect x="74" y="94" width="46" height="38" rx="8" fill="none" stroke="#0F172A" strokeWidth="6" />
          {/* Right Frame */}
          <rect x="120" y="94" width="46" height="38" rx="8" fill="none" stroke="#0F172A" strokeWidth="6" />
          {/* Temples */}
          <path d="M 74 104 L 54 98" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
          <path d="M 166 104 L 186 98" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}

      {glasses === 'thin_round' && (
        <g id="thin-round-glasses">
          <line x1="112" y1="116" x2="128" y2="116" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="98" cy="116" r="20" fill="none" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="142" cy="116" r="20" fill="none" stroke="#0F172A" strokeWidth="2.5" />
        </g>
      )}

      {glasses === 'round' && (
        <g id="retro-round-glasses">
          <line x1="112" y1="116" x2="128" y2="116" stroke="#0F172A" strokeWidth="4.5" />
          <circle cx="98" cy="116" r="21" fill="none" stroke="#0F172A" strokeWidth="5" />
          <circle cx="142" cy="116" r="21" fill="none" stroke="#0F172A" strokeWidth="5" />
        </g>
      )}

      {glasses === 'sunglasses' && (
        <g id="cool-sunglasses">
          <rect x="110" y="106" width="20" height="5" fill="#0F172A" />
          <path d="M 72 96 L 118 96 L 112 128 L 78 128 Z" fill="#0F172A" />
          <path d="M 122 96 L 168 96 L 162 128 L 128 128 Z" fill="#0F172A" />
        </g>
      )}
    </svg>
  )
}

function GlassesThumbSvg({ type }) {
  return (
    <svg viewBox="0 0 60 60" className="w-full h-full select-none" fill="none">
      <circle cx="30" cy="30" r="28" fill="#60A5FA" />
      {/* Eyes */}
      <circle cx="23" cy="30" r="3.5" fill="#0F172A" />
      <circle cx="37" cy="30" r="3.5" fill="#0F172A" />

      {type === 'nerd' && (
        <g stroke="#0F172A" strokeWidth="2.5">
          <rect x="14" y="22" width="14" height="13" rx="2.5" fill="none" />
          <rect x="32" y="22" width="14" height="13" rx="2.5" fill="none" />
          <line x1="28" y1="26" x2="32" y2="26" />
        </g>
      )}

      {type === 'thin_round' && (
        <g stroke="#0F172A" strokeWidth="1.2">
          <circle cx="23" cy="29" r="6" fill="none" />
          <circle cx="37" cy="29" r="6" fill="none" />
          <line x1="29" y1="29" x2="31" y2="29" />
        </g>
      )}

      {type === 'round' && (
        <g stroke="#0F172A" strokeWidth="2.2">
          <circle cx="23" cy="29" r="6" fill="none" />
          <circle cx="37" cy="29" r="6" fill="none" />
          <line x1="29" y1="29" x2="31" y2="29" />
        </g>
      )}

      {type === 'sunglasses' && (
        <g fill="#0F172A">
          <path d="M 14 24 L 28 24 L 26 34 L 16 34 Z" />
          <path d="M 32 24 L 46 24 L 44 34 L 34 34 Z" />
        </g>
      )}

      {type === 'none' && (
        <line x1="12" y1="48" x2="48" y2="12" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  )
}
