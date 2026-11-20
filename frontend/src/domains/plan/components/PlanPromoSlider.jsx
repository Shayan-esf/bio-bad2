import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@shared/api/api.js'
import { starterPlanSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import {
  DEFAULT_PLAN_BANNERS,
  BANNER_GRADIENTS,
  mergeBanners
} from '../lib/plan-banners-data.js'

const PLAN_CACHE_KEY = 'biopad_plan_banners_cache'

export default function PlanPromoSlider({
  className = '',
  defaults = DEFAULT_PLAN_BANNERS,
  remote = true,
  placement = 'plan',
  audienceMode = null,
  manageHref,
  label = 'پیشنهادات و برنامه‌های ویژه',
  resolveSlide = null,
}) {
  const navigate = useNavigate()
  const user = useStore(s => s.user)
  const isAdmin = Boolean(user?.admin)
  const cacheKey = placement === 'plan' ? PLAN_CACHE_KEY : `biopad_banners_cache_${placement}`
  const manageLink = manageHref === undefined
    ? `/admin?tab=plan_banners&placement=${placement}`
    : manageHref

  // Initial load from cache or defaults
  const [config, setConfig] = useState(() => {
    if (!remote) return defaults
    try {
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        return mergeBanners(defaults, JSON.parse(cached))
      }
    } catch {
      // ignore
    }
    return defaults
  })

  const [activeIdx, setActiveIdx] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartXRef = useRef(null)
  const touchDeltaXRef = useRef(0)

  // Fetch remote settings on mount
  useEffect(() => {
    if (!remote) return undefined
    let unmounted = false
    ;(async () => {
      try {
        const res = await api(`/api/plan-banners?placement=${placement}`)
        if (!unmounted && res?.banners) {
          const merged = mergeBanners(defaults, res.banners)
          setConfig(merged)
          try {
            localStorage.setItem(cacheKey, JSON.stringify(merged))
          } catch {
            // storage quota/disabled
          }
        }
      } catch {
        // Fall back gracefully to cached or defaults
      }
    })()
    return () => {
      unmounted = true
    }
  }, [remote, placement, defaults, cacheKey])

  // Active slides only
  const activeSlides = useMemo(() => {
    return (config.slides || []).filter(s => s.active !== false)
  }, [config.slides])

  // A placement can be limited to one audience segment — the diet page shows this block to
  // athletes with no plan, a self-built plan or a coach prescription, and the admin ticks which.
  const audienceAllowed = !audienceMode || !config.audience || config.audience[audienceMode] !== false

  // Reset index if slides change
  useEffect(() => {
    setActiveIdx(i => (i < activeSlides.length ? i : 0))
  }, [activeSlides.length])

  // Next and Prev handlers
  const nextSlide = useCallback(() => {
    if (activeSlides.length <= 1) return
    setActiveIdx(i => (i + 1) % activeSlides.length)
  }, [activeSlides.length])

  const prevSlide = useCallback(() => {
    if (activeSlides.length <= 1) return
    setActiveIdx(i => (i - 1 + activeSlides.length) % activeSlides.length)
  }, [activeSlides.length])

  // Autoplay loop
  useEffect(() => {
    if (!config.enabled || !config.autoPlay || isPaused || activeSlides.length <= 1) {
      return undefined
    }
    const intervalMs = config.interval || 6500
    const timer = setInterval(nextSlide, intervalMs)
    return () => clearInterval(timer)
  }, [config.enabled, config.autoPlay, config.interval, isPaused, activeSlides.length, nextSlide])

  // Touch event handlers for swipe
  const handleTouchStart = e => {
    setIsPaused(true)
    touchStartXRef.current = e.touches[0].clientX
    touchDeltaXRef.current = 0
  }

  const handleTouchMove = e => {
    if (touchStartXRef.current === null) return
    touchDeltaXRef.current = e.touches[0].clientX - touchStartXRef.current
  }

  const handleTouchEnd = () => {
    setIsPaused(false)
    const delta = touchDeltaXRef.current
    touchStartXRef.current = null
    touchDeltaXRef.current = 0

    // Swipe sensitivity threshold
    if (Math.abs(delta) > 40) {
      // In RTL: swipe right (delta > 0) goes next, swipe left (delta < 0) goes prev
      if (delta > 0) {
        nextSlide()
      } else {
        prevSlide()
      }
    }
  }

  // A caller can retarget or relabel one slide at render time (e.g. send subscribers straight to
  // the feature instead of the store page that sells it).
  const currentSlide = useMemo(() => {
    const slide = activeSlides[activeIdx]
    const override = slide && resolveSlide ? resolveSlide(slide) : null
    return override ? { ...slide, ...override } : slide
  }, [activeSlides, activeIdx, resolveSlide])

  const handleAction = (e, slide) => {
    if (e) e.stopPropagation()
    if (!slide) return

    if (slide.ctaAction === 'starter_plans') {
      starterPlanSheet()
    } else if (slide.ctaAction === 'external_url' && slide.ctaTarget) {
      window.open(slide.ctaTarget, '_blank', 'noopener,noreferrer')
    } else if (slide.ctaTarget) {
      navigate(slide.ctaTarget)
    }
  }

  if (!config.enabled || !audienceAllowed || activeSlides.length === 0 || !currentSlide) {
    return null
  }

  const gradTheme = BANNER_GRADIENTS[currentSlide.grad] || BANNER_GRADIENTS.indigo

  return (
    <section
      aria-label={label}
      className={`relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg transition-all duration-300 text-white select-none ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        boxShadow: `0 12px 28px -8px ${gradTheme.glow}`,
      }}
    >
      {/* Background Gradient & Pattern */}
      <div
        className={`absolute inset-0 bg-gradient-to-r ${gradTheme.bg} transition-colors duration-500`}
      />

      {/* Decorative Glow Orb & Ambient Light */}
      <div
        className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-black/15 blur-xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Background Giant Watermark Icon */}
      <div
        className="absolute -left-3 bottom-0 translate-y-3 opacity-15 pointer-events-none transition-transform duration-500 scale-125 sm:scale-150 rotate-[-12deg]"
        aria-hidden="true"
      >
        <Icon name={currentSlide.icon || 'dumbbell'} size={140} />
      </div>

      {/* Slide Content Card */}
      <div
        className="relative z-10 p-4 sm:p-5 flex flex-col justify-between min-h-[148px] sm:min-h-[160px] cursor-pointer"
        onClick={() => handleAction(null, currentSlide)}
      >
        {/* Top Badges & Controls */}
        <div className="flex items-center justify-between gap-2">
          

          {/* Left side: Admin button & Nav Arrows */}
          <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
            {isAdmin && manageLink && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  navigate(manageLink)
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/35 hover:bg-black/50 text-white/90 hover:text-white text-[10px] font-bold backdrop-blur-sm transition-all border border-white/20 cursor-pointer shadow-xs"
                title="مدیریت بنرها در پنل ادمین"
              >
                <Icon name="gear" size={11} />
                <span>مدیریت بنرها</span>
              </button>
            )}

            {/* Navigation Arrows (discreet on desktop).
                The row keeps the page direction instead of forcing LTR: the reading direction runs
                right to left, so the first button sits at the right and "previous" points right,
                while "next" sits at the left and points left. */}
            {activeSlides.length > 1 && (
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={prevSlide}
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 flex items-center justify-center text-white transition-all backdrop-blur-xs cursor-pointer"
                  aria-label="بنر قبلی"
                  title="بنر قبلی"
                >
                  <Icon name="chevronRight" size={14} />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 flex items-center justify-center text-white transition-all backdrop-blur-xs cursor-pointer"
                  aria-label="بنر بعدی"
                  title="بنر بعدی"
                >
                  <Icon name="chevronLeft" size={14} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Center: Title & Subtitle */}
        <div className="my-2.5 sm:my-3 max-w-[85%] sm:max-w-[80%] text-start">
          <h3 className="text-sm sm:text-base md:text-lg font-black tracking-tight text-white mb-1 drop-shadow-xs">
            {currentSlide.title}
          </h3>
          {currentSlide.subtitle && (
            <p className="text-[11px] sm:text-xs text-white/90 font-medium leading-relaxed line-clamp-2">
              {currentSlide.subtitle}
            </p>
          )}
        </div>

        {/* Bottom: Action CTA Button & Dots Indicators */}
        <div className="flex items-center justify-between gap-3 pt-1">
          {/* Action CTA Button */}
          <button
            type="button"
            onClick={e => handleAction(e, currentSlide)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-[13px] font-black transition-all transform active:scale-[0.98] ${gradTheme.btn}`}
          >
            <span>{currentSlide.ctaText || 'مشاهده'}</span>
            <Icon name="arrowLeft" size={13} />
          </button>

          {/* Pagination Indicators / Dots */}
          {activeSlides.length > 1 && (
            <div
              className="flex items-center gap-1.5 p-1 rounded-full bg-black/20 backdrop-blur-xs"
              onClick={e => e.stopPropagation()}
              role="tablist"
              aria-label="انتخاب اسلاید"
            >
              {activeSlides.map((slide, idx) => {
                const isSelected = idx === activeIdx
                return (
                  <button
                    key={slide.id || idx}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`اسلاید ${toPersianDigits(idx + 1)}`}
                    onClick={() => setActiveIdx(idx)}
                    className="p-0.5 rounded-full cursor-pointer focus:outline-hidden"
                  >
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        isSelected
                          ? 'w-5 sm:w-6 h-1.5 bg-white shadow-xs'
                          : 'w-1.5 h-1.5 bg-white/45 hover:bg-white/70'
                      }`}
                    />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
