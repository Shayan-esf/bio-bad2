import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'

export default function StepAge({
  age = 36,
  onAgeChange,
  palette,
}) {
  const rulerRef = useRef(null)
  const selectedRef = useRef(null)
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const startAgeRef = useRef(age)

  const minAge = 12
  const maxAge = 90
  const itemWidth = 14 // pixels per year tick mark

  const isProgrammaticScrollRef = useRef(false)
  const scrollTimeoutRef = useRef(null)
  const isInitialMount = useRef(true)

  // Center selected age on change
  useEffect(() => {
    if (!isDraggingRef.current && rulerRef.current) {
      const targetScrollLeft = (age - minAge) * itemWidth
      isProgrammaticScrollRef.current = true

      rulerRef.current.scrollTo({
        left: targetScrollLeft,
        behavior: isInitialMount.current ? 'auto' : 'smooth',
      })
      isInitialMount.current = false

      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current)
      scrollTimeoutRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false
      }, 350)
    }
  }, [age])

  const handleScroll = () => {
    const el = rulerRef.current
    if (!el || isDraggingRef.current || isProgrammaticScrollRef.current) return
    const containerRect = el.getBoundingClientRect()
    const centerX = containerRect.left + containerRect.width / 2

    let closestVal = age
    let minDiff = Infinity
    const children = el.querySelectorAll('[data-age-tick]')
    for (let i = 0; i < children.length; i++) {
      const child = children[i]
      const rect = child.getBoundingClientRect()
      const childCenter = rect.left + rect.width / 2
      const diff = Math.abs(childCenter - centerX)
      if (diff < minDiff) {
        minDiff = diff
        closestVal = Number(child.getAttribute('data-age-tick'))
      }
    }
    const clamped = Math.max(minAge, Math.min(maxAge, closestVal))
    if (clamped !== age) {
      onAgeChange(clamped)
    }
  }

  // Pointer drag support for desktop & mobile
  const handlePointerDown = (e) => {
    isDraggingRef.current = true
    startXRef.current = e.clientX || (e.touches && e.touches[0].clientX) || 0
    startAgeRef.current = age
  }

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return
    const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0
    // LTR ruler: left is smaller, right is larger
    // Dragging right brings smaller numbers (left) to center; dragging left brings larger numbers (right) to center
    const deltaX = currentX - startXRef.current
    const deltaAge = Math.round(deltaX / itemWidth)
    const newAge = Math.max(minAge, Math.min(maxAge, startAgeRef.current - deltaAge))
    if (newAge !== age) {
      onAgeChange(newAge)
    }
  }

  const handlePointerUp = () => {
    isDraggingRef.current = false
    if (selectedRef.current) {
      selectedRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      })
    }
  }

  const ticks = []
  for (let i = minAge; i <= maxAge; i++) {
    ticks.push(i)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="w-full flex flex-col items-center text-center space-y-3"
      style={{ direction: 'rtl' }}
    >
      {/* Subtitle tag */}
      <span className="text-[12px] font-bold text-gray-400 dark:text-gray-400 tracking-wide">
        کمی دربارهٔ تو
      </span>

      {/* Main Headline */}
      <h1 className="text-[26px] sm:text-[32px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        چند سالته؟
      </h1>

      {/* Large Age Value Display */}
      <div className="flex items-baseline justify-center gap-2 pt-1 pb-1">
        <span className="text-[54px] sm:text-[62px] font-black text-gray-900 dark:text-white leading-none tracking-tight">
          {toPersianDigits(age)}
        </span>
        <span className="text-[15px] font-bold text-gray-400 dark:text-gray-400">
          سال
        </span>
      </div>

      {/* Horizontal Interactive Ruler Slider */}
      <div className="relative w-full max-w-sm px-4 py-2 select-none">
        {/* Center Indicator Bar (Highlighted blue capsule matching Image 18) */}
        <div className="absolute left-1/2 top-0 bottom-6 -translate-x-1/2 w-4 pointer-events-none z-10 flex flex-col items-center justify-center">
          <div
            className="w-1.5 h-10 rounded-full shadow-xs"
            style={{ backgroundColor: palette?.primary || '#2563EB' }}
          />
        </div>

        {/* Ruler Track (LTR: left is smaller, right is larger) */}
        <div
          ref={rulerRef}
          onScroll={handleScroll}
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          dir="ltr"
          className="w-full overflow-x-auto no-scrollbar py-3 cursor-grab active:cursor-grabbing flex items-end"
          style={{
            direction: 'ltr',
            scrollSnapType: 'x proximity',
            WebkitOverflowScrolling: 'touch',
            paddingLeft: '50%',
            paddingRight: '50%',
          }}
        >
          <div className="flex items-end gap-0">
            {ticks.map((val) => {
              const isMajor = val % 5 === 0
              const isSelected = val === age
              return (
                <div
                  key={val}
                  data-age-tick={val}
                  ref={isSelected ? selectedRef : null}
                  onClick={() => onAgeChange(val)}
                  className="flex flex-col items-center shrink-0 cursor-pointer"
                  style={{
                    width: itemWidth,
                    scrollSnapAlign: 'center',
                  }}
                >
                  {/* Tick mark */}
                  <div
                    className={`rounded-full transition-all ${
                      isSelected
                        ? 'w-1 h-8 bg-blue-600'
                        : isMajor
                        ? 'w-0.5 h-6 bg-gray-400 dark:bg-gray-400'
                        : 'w-0.5 h-3.5 bg-gray-200 dark:bg-white/20'
                    }`}
                  />

                  {/* Number Label on multiples of 5 */}
                  <div className="h-5 flex items-center justify-center mt-2">
                    {isMajor && (
                      <span
                        className={`text-[10px] font-bold ${
                          isSelected
                            ? 'text-blue-600 font-black scale-110'
                            : 'text-gray-400 dark:text-gray-400'
                        }`}
                      >
                        {toPersianDigits(val)}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
