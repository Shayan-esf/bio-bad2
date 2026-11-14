import { useState, useRef, useEffect, Children } from 'react'
import { motion } from 'framer-motion'
import Icon from './Icon.jsx'

/**
 * Universal RTL-first Carousel Primitive
 * Features:
 * - Native momentum scroll-snap with zero touch latency
 * - Cross-browser RTL safe indexing via scrollIntoView
 * - Animated Framer-Motion indicator dots
 * - Optional Prev / Next controls
 * - Autoplay support with pause-on-hover
 */
export default function Carousel({
  children,
  items,
  renderItem,
  showDots = true,
  showArrows = false,
  autoPlay = false,
  autoPlayInterval = 5000,
  className = '',
  itemClassName = 'w-[88%] sm:w-[92%] flex-shrink-0 snap-center',
  activeIndex: controlledIndex,
  onIndexChange,
}) {
  const containerRef = useRef(null)
  const [internalIndex, setInternalIndex] = useState(0)
  const isControlled = controlledIndex !== undefined
  const currentIndex = isControlled ? controlledIndex : internalIndex

  // Normalize elements
  const slides = items
    ? items.map((item, idx) => (renderItem ? renderItem(item, idx) : item))
    : Children.toArray(children)

  const count = slides.length

  // Synchronize scroll position on index change
  const scrollTo = (index) => {
    const nextIndex = Math.max(0, Math.min(count - 1, index))
    if (!isControlled) setInternalIndex(nextIndex)
    onIndexChange?.(nextIndex)

    const container = containerRef.current
    if (container && container.children[nextIndex]) {
      container.children[nextIndex].scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      })
    }
  }

  // Detect index via IntersectionObserver / scroll listener
  useEffect(() => {
    const container = containerRef.current
    if (!container || count <= 1) return

    let timeout
    const handleScroll = () => {
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        const containerRect = container.getBoundingClientRect()
        const containerCenter = containerRect.left + containerRect.width / 2

        let closestIndex = 0
        let minDistance = Infinity

        Array.from(container.children).forEach((child, idx) => {
          const childRect = child.getBoundingClientRect()
          const childCenter = childRect.left + childRect.width / 2
          const distance = Math.abs(containerCenter - childCenter)
          if (distance < minDistance) {
            minDistance = distance
            closestIndex = idx
          }
        })

        if (!isControlled) setInternalIndex(closestIndex)
        onIndexChange?.(closestIndex)
      }, 60)
    }

    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      clearTimeout(timeout)
      container.removeEventListener('scroll', handleScroll)
    }
  }, [count, isControlled, onIndexChange])

  // Autoplay timer
  useEffect(() => {
    if (!autoPlay || count <= 1) return
    const timer = setInterval(() => {
      scrollTo((currentIndex + 1) % count)
    }, autoPlayInterval)
    return () => clearInterval(timer)
  }, [autoPlay, autoPlayInterval, currentIndex, count])

  if (count === 0) return null

  return (
    <div className={`relative select-none ${className}`}>
      {/* Scroll track with snap */}
      <div
        ref={containerRef}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar py-1 px-0.5"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`snap-center ${itemClassName}`}
            onClickCapture={(e) => {
              if (index !== currentIndex) {
                e.stopPropagation()
                scrollTo(index)
              }
            }}
          >
            {slide}
          </div>
        ))}
      </div>

      {/* Prev / Next Arrow Controls */}
      {showArrows && count > 1 && (
        <div
          className="absolute inset-y-0 inset-x-1 flex items-center justify-between pointer-events-none z-20"
          style={{ direction: 'rtl' }}
        >
          {/* Right Button (RTL Prev): goes to previous index */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              scrollTo(currentIndex - 1)
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            disabled={currentIndex === 0}
            className={`w-8 h-8 rounded-full bg-white/85 dark:bg-black/85 backdrop-blur-md shadow-md border border-black/5 dark:border-white/10 flex items-center justify-center text-[var(--label)] pointer-events-auto transition-all ${
              currentIndex === 0 ? 'opacity-0 pointer-events-none' : 'hover:scale-105 active:scale-95 cursor-pointer'
            }`}
            aria-label="اسلاید قبلی"
          >
            <Icon name="chevronRight" size={16} />
          </button>

          {/* Left Button (RTL Next): goes to next index */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              scrollTo(currentIndex + 1)
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            disabled={currentIndex === count - 1}
            className={`w-8 h-8 rounded-full bg-white/85 dark:bg-black/85 backdrop-blur-md shadow-md border border-black/5 dark:border-white/10 flex items-center justify-center text-[var(--label)] pointer-events-auto transition-all ${
              currentIndex === count - 1 ? 'opacity-0 pointer-events-none' : 'hover:scale-105 active:scale-95 cursor-pointer'
            }`}
            aria-label="اسلاید بعدی"
          >
            <Icon name="chevronLeft" size={16} />
          </button>
        </div>
      )}

      {/* Animated Dot Indicators */}
      {showDots && count > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {slides.map((_, idx) => {
            const isActive = idx === currentIndex
            return (
              <button
                key={idx}
                type="button"
                onClick={() => scrollTo(idx)}
                className="relative p-1 cursor-pointer transition-transform active:scale-90"
                aria-label={`اسلاید ${idx + 1}`}
              >
                <div
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-6 bg-emerald-500 shadow-2xs'
                      : 'w-1.5 bg-black/15 dark:bg-white/20 hover:bg-black/30 dark:hover:bg-white/40'
                  }`}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
