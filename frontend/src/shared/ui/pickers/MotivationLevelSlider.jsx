import React, { useRef, useCallback, useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'

const NUMBERS = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]

export const MOTIVATION_STATES = [
  {
    score: 0,
    tier: 'gentle',
    tag: 'قدم‌های کوچک',
    title: 'نقطه شروع بدون فشار',
    desc: 'حتی از صفر هم کنارتیم؛ هدف فقط برداشتن اولین گام بسیار سبک است.',
    icon: 'seedling',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/30',
    accentColor: '#0284C7',
    glowClass: 'shadow-sky-500/10',
    scoreColor: 'text-sky-600 dark:text-sky-400',
  },
  {
    score: 1,
    tier: 'gentle',
    tag: 'بدون استرس',
    title: 'شروع بسیار سبک',
    desc: 'آرام و پیوسته؛ بدون تغییرات سخت، فقط روتین‌های روزمره آسان.',
    icon: 'seedling',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/30',
    accentColor: '#0284C7',
    glowClass: 'shadow-sky-500/10',
    scoreColor: 'text-sky-600 dark:text-sky-400',
  },
  {
    score: 2,
    tier: 'gentle',
    tag: 'گام‌های تدریجی',
    title: 'آرام و گام‌به‌گام',
    desc: 'کوچک‌ترین قدم‌ها پایه‌های بزرگ‌ترین نتایج ماندگار را می‌سازند.',
    icon: 'seedling',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-400/30',
    accentColor: '#0284C7',
    glowClass: 'shadow-sky-500/10',
    scoreColor: 'text-sky-600 dark:text-sky-400',
  },
  {
    score: 3,
    tier: 'building',
    tag: 'جرقه انگیزه',
    title: 'در حال بیدار شدن',
    desc: 'با هدایت روزانه و حس پیشرفت، انگیزه‌ات روزبه‌روز قوی‌تر می‌شود.',
    icon: 'sparkles',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/30',
    accentColor: '#F59E0B',
    glowClass: 'shadow-amber-500/10',
    scoreColor: 'text-amber-600 dark:text-amber-400',
  },
  {
    score: 4,
    tier: 'building',
    tag: 'آماده ریتم',
    title: 'آمادگی رو به رشد',
    desc: 'تصمیم اولیه گرفته شده؛ با برنامه‌ریزی هوشمند، ریتم پایدار را می‌سازیم.',
    icon: 'sparkles',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/30',
    accentColor: '#F59E0B',
    glowClass: 'shadow-amber-500/10',
    scoreColor: 'text-amber-600 dark:text-amber-400',
  },
  {
    score: 5,
    tier: 'balanced',
    tag: 'تعادل پایدار',
    title: 'تعادل عالی برای شروع',
    desc: 'نقطه تعادل ایده‌آل؛ تعهد منطقی و واقع‌بینانه برای نتایج همیشگی.',
    icon: 'heart',
    badgeClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-400/30',
    accentColor: '#EA580C',
    glowClass: 'shadow-orange-500/15',
    scoreColor: 'text-[#C2410C] dark:text-orange-400',
  },
  {
    score: 6,
    tier: 'balanced',
    tag: 'انگیزه مثبت',
    title: 'دیدگاه روشن و امیدوار',
    desc: 'انگیزه کافی برای پیوستگی در مسیر و لذت بردن از سبک زندگی سالم.',
    icon: 'heart',
    badgeClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-400/30',
    accentColor: '#EA580C',
    glowClass: 'shadow-orange-500/15',
    scoreColor: 'text-[#C2410C] dark:text-orange-400',
  },
  {
    score: 7,
    tier: 'high',
    tag: 'مصمم و پرتوان',
    title: 'تمرکز و آمادگی بالا',
    desc: 'اراده قوی برای رسیدن به اهداف؛ سرعت تحول بدنت شگفت‌انگیز خواهد بود.',
    icon: 'bolt',
    badgeClass: 'bg-orange-600/15 text-orange-800 dark:text-orange-200 border-orange-500/40',
    accentColor: '#C2410C',
    glowClass: 'shadow-orange-600/20',
    scoreColor: 'text-[#C2410C] dark:text-orange-400',
  },
  {
    score: 8,
    tier: 'high',
    tag: 'بسیار مصمم',
    title: 'انرژی و عزم جدی',
    desc: 'آمادگی کامل برای تغییر سبک تغذیه و خروج مقتدرانه از ناحیه امن.',
    icon: 'bolt',
    badgeClass: 'bg-orange-600/15 text-orange-800 dark:text-orange-200 border-orange-500/40',
    accentColor: '#C2410C',
    glowClass: 'shadow-orange-600/20',
    scoreColor: 'text-[#C2410C] dark:text-orange-400',
  },
  {
    score: 9,
    tier: 'fiery',
    tag: 'انگیزه فوق‌العاده',
    title: 'تعهد آتشین و پولادین',
    desc: 'انرژی خالص و اشتیاق وصف‌ناپذیر؛ آماده‌ای که تمام رکوردها را جابجا کنی.',
    icon: 'flame',
    badgeClass: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/40',
    accentColor: '#DC2626',
    glowClass: 'shadow-red-500/25',
    scoreColor: 'text-red-600 dark:text-red-400',
  },
  {
    score: 10,
    tier: 'fiery',
    tag: 'اراده شکست‌ناپذیر',
    title: 'انگیزه ۱۰۰٪ و طوفانی!',
    desc: 'اوج اراده و انگیزه؛ هیچ مانعی نمی‌تواند جلوی تحول بنیادین تو را بگیرد!',
    icon: 'flame',
    badgeClass: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/40',
    accentColor: '#DC2626',
    glowClass: 'shadow-red-500/25',
    scoreColor: 'text-red-600 dark:text-red-400',
  },
]

/**
 * MotivationLevelSlider - Multi-state Reactive RTL 0-10 Motivation Readiness Slider
 * Adapts visual aura, reaction badge, and dynamic psychological feedback per score.
 */
export default function MotivationLevelSlider({
  value = 5,
  onChange,
  className = '',
}) {
  const trackRef = useRef(null)
  const isDraggingRef = useRef(false)
  const [internalVal, setInternalVal] = useState(Math.max(0, Math.min(10, Math.round(Number(value) || 5))))

  useEffect(() => {
    if (!isDraggingRef.current) {
      setInternalVal(Math.max(0, Math.min(10, Math.round(Number(value) || 5))))
    }
  }, [value])

  const activeState = useMemo(() => {
    return MOTIVATION_STATES[internalVal] || MOTIVATION_STATES[5]
  }, [internalVal])

  const calculateValueFromPointer = useCallback((clientX) => {
    if (!trackRef.current) return internalVal
    const rect = trackRef.current.getBoundingClientRect()
    if (rect.width <= 0) return internalVal

    // In RTL, 0 is on the right, 10 is on the left
    const distFromRight = rect.right - clientX
    const ratio = Math.max(0, Math.min(1, distFromRight / rect.width))
    return Math.max(0, Math.min(10, Math.round(ratio * 10)))
  }, [internalVal])

  const updateValue = useCallback((newVal) => {
    const clamped = Math.max(0, Math.min(10, Math.round(newVal)))
    if (clamped !== internalVal) {
      vibrate(8)
      setInternalVal(clamped)
      onChange?.(clamped)
    }
  }, [internalVal, onChange])

  const handlePointerDown = (e) => {
    isDraggingRef.current = true
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const newVal = calculateValueFromPointer(e.clientX)
    updateValue(newVal)
  }

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return
    const newVal = calculateValueFromPointer(e.clientX)
    updateValue(newVal)
  }

  const handlePointerUp = (e) => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false
      try {
        e.currentTarget.releasePointerCapture?.(e.pointerId)
      } catch {
        // ignore if already released
      }
    }
  }

  const percentage = (internalVal / 10) * 100

  return (
    <div
      dir="rtl"
      className={`bg-[#FFF9F5] dark:bg-[#2A160D]/60 border border-[#FED7AA]/60 dark:border-orange-500/20 rounded-[26px] p-5 sm:p-6 text-start select-none shadow-xs transition-colors duration-300 ${activeState.glowClass} ${className}`}
    >
      {/* Header with Title and Dynamic Reaction Badge */}
      <div className="flex items-start justify-between gap-2.5">
        <div>
          <h3 className="text-[18px] sm:text-[19px] font-black text-[#9A3412] dark:text-orange-300 tracking-tight m-0">
            انگیزه پیش رو
          </h3>
          <p className="text-[13px] sm:text-[13.5px] font-medium text-[#7C2D12]/80 dark:text-orange-200/80 mt-1 mb-0">
            از ۰ تا ۱۰ چقدر برای شروع انگیزه دارید؟
          </p>
        </div>

        {/* Dynamic Reaction Pill */}
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black border shrink-0 transition-all duration-300 ${activeState.badgeClass}`}
        >
          <Icon name={activeState.icon} style={{ fontSize: 13 }} />
          <span>{activeState.tag}</span>
        </span>
      </div>

      {/* Dynamic Score Display */}
      <div className="flex items-baseline justify-center gap-1.5 my-3.5">
        <span
          className={`text-[38px] sm:text-[44px] font-black leading-none tabular-nums transition-transform duration-150 ${activeState.scoreColor}`}
        >
          {toPersianDigits(internalVal)}
        </span>
        <span className="text-[14px] sm:text-[15px] font-bold text-[#9A3412]/80 dark:text-orange-200/70">
          از ۱۰
        </span>
      </div>

      {/* Slider Interactive Area */}
      <div className="px-1.5">
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-9 flex items-center cursor-pointer select-none touch-none"
        >
          {/* Continuous Gradient Track (0 on right is peach, 10 on left is deep orange/red) */}
          <div
            className="w-full h-3 rounded-full overflow-hidden shadow-inner"
            style={{
              background: 'linear-gradient(to left, #FED7AA 0%, #FB923C 45%, #C2410C 80%, #DC2626 100%)',
            }}
          />

          {/* Draggable Multi-State Reactive Thumb */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white dark:bg-stone-900 border-4 shadow-md transition-[border-color,box-shadow,transform] active:scale-110 pointer-events-none"
            style={{
              right: `calc(${percentage}% - 14px)`,
              borderColor: activeState.accentColor,
            }}
          />
        </div>

        {/* Number Ticks (10 down to 0 from left to right) */}
        <div className="flex items-center justify-between mt-1 px-0.5 text-center">
          {NUMBERS.map((num) => {
            const isSelected = num === internalVal
            return (
              <button
                key={num}
                type="button"
                onClick={() => updateValue(num)}
                className={`py-1 text-[12px] sm:text-[13px] transition-all cursor-pointer tabular-nums ${
                  isSelected
                    ? 'font-black scale-125'
                    : 'font-bold text-[#9A3412]/75 dark:text-orange-300/60 hover:text-[#C2410C] dark:hover:text-orange-300'
                }`}
                style={isSelected ? { color: activeState.accentColor } : {}}
                title={`انگیزه ${toPersianDigits(num)}`}
              >
                {toPersianDigits(num)}
              </button>
            )
          })}
        </div>
      </div>

      {/* Reactive Insight Callout */}
      <div className="mt-4 pt-3.5 border-t border-black/5 dark:border-white/5 transition-opacity duration-200">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: activeState.accentColor }}
          />
          <h4
            className="text-[13.5px] font-black m-0 tracking-tight"
            style={{ color: activeState.accentColor }}
          >
            {activeState.title}
          </h4>
        </div>
        <p className="text-[12px] sm:text-[12.5px] font-medium text-[var(--label-2)] leading-relaxed m-0 ps-3.5">
          {activeState.desc}
        </p>
      </div>
    </div>
  )
}
