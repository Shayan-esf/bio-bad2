import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { api } from '@shared/api/api.js'
import { publicMediaUrl } from '@shared/api/public-media-url.js'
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
  const reduceMotion = useReducedMotion()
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
    if (!config.enabled || !config.autoPlay || isPaused || reduceMotion || activeSlides.length <= 1) {
      return undefined
    }
    const intervalMs = config.interval || 6500
    const timer = setInterval(nextSlide, intervalMs)
    return () => clearInterval(timer)
  }, [config.enabled, config.autoPlay, config.interval, isPaused, reduceMotion, activeSlides.length, nextSlide])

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

  const handleKeyDown = e => {
    if (activeSlides.length <= 1) return
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      nextSlide()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      prevSlide()
    }
  }

  if (!config.enabled || !audienceAllowed || activeSlides.length === 0 || !currentSlide) {
    return null
  }

  const gradTheme = BANNER_GRADIENTS[currentSlide.grad] || BANNER_GRADIENTS.indigo
  const hasImage = Boolean(currentSlide.image)
  const tagLabel = !hasImage ? (currentSlide.tag || currentSlide.badge) : ''
  const isAutoPlaying = Boolean(config.enabled && config.autoPlay && !isPaused && !reduceMotion && activeSlides.length > 1)
  const intervalMs = config.interval || 6500

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={`group relative isolate w-full touch-pan-y overscroll-x-contain overflow-hidden rounded-3xl bg-slate-950 text-white ring-1 ring-white/12 ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false)
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        boxShadow: `0 16px 36px -14px ${gradTheme.glow}, 0 4px 12px -4px rgba(15, 23, 42, 0.28)`,
      }}
    >
      {/* Crossfading Slide Backgrounds (Image or Gradient Fallback) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {activeSlides.map((slide, idx) => {
          const isCurrent = idx === activeIdx
          const slideGrad = BANNER_GRADIENTS[slide.grad] || BANNER_GRADIENTS.indigo
          const slideImg = slide.image ? publicMediaUrl(slide.image) : ''

          return (
            <div
              key={slide.id || idx}
              className={`absolute inset-0 ${
                reduceMotion ? '' : 'transition-all duration-500 ease-out'
              } ${isCurrent ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03]'}`}
            >
              {slideImg ? (
                <>
                  <img
                    src={slideImg}
                    alt=""
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="h-full w-full object-cover object-[20%_20%] sm:object-[15%_22%]"
                  />
                  {/* Localized RTL legibility scrim: ONLY behind the right-side text, 100% clear over Sara & Araz on the left */}
                  <div className="absolute inset-0 bg-gradient-to-l from-slate-950/85 from-0% via-slate-950/50 via-36% to-transparent to-58%" />
                </>
              ) : (
                <>
                  <div className={`absolute inset-0 bg-gradient-to-l ${slideGrad.bg}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/15 to-white/[0.06]" />
                  <div className="absolute -bottom-5 end-3 -rotate-12 text-white/[0.09]">
                    <Icon name={slide.icon || 'dumbbell'} size={96} />
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Stretched Full-Card Action Button (keeps valid non-nested button semantics) */}
      <button
        type="button"
        data-banner-cta="true"
        onClick={e => handleAction(e, currentSlide)}
        aria-label={`${currentSlide.title}${currentSlide.ctaText ? ` — ${currentSlide.ctaText}` : ''}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
      />

      {/* Foreground Code-Rendered Content */}
      <div
        role="group"
        aria-roledescription="slide"
        aria-label={`اسلاید ${toPersianDigits(activeIdx + 1)} از ${toPersianDigits(activeSlides.length)}`}
        className="pointer-events-none relative z-20 flex min-h-[160px] flex-col justify-between gap-2 px-4 pb-3 pt-4 sm:min-h-[176px] sm:px-6 sm:pb-3.5 sm:pt-5"
      >
        {isAdmin && manageLink && (
          <button
            type="button"
            onClick={() => navigate(manageLink)}
            className="pointer-events-auto absolute end-3 top-3 z-30 grid size-7 cursor-pointer place-items-center rounded-full border border-white/15 bg-slate-950/45 text-white/85 backdrop-blur-md transition hover:bg-slate-950/70 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-white after:absolute after:-inset-2 after:content-['']"
            aria-label="مدیریت بنرها"
            title="مدیریت بنرها"
          >
            <Icon name="gear" size={14} />
            <span className="sr-only">مدیریت بنرها</span>
          </button>
        )}

        {/* Top: Clean Headline + Short Subtitle (anchored strictly inside the right-side scrim) */}
        <div
          aria-live={config.autoPlay ? 'off' : 'polite'}
          className={`text-start ${
            hasImage ? 'max-w-[56%] sm:max-w-[48%]' : 'max-w-full'
          } ${isAdmin && manageLink && !hasImage ? 'pe-9' : ''}`}
        >
          {tagLabel && (
            <p className="mb-1 text-[11px] font-semibold leading-snug text-white/80">
              {tagLabel}
            </p>
          )}

          <h3 className="mb-1 text-[15px] font-black leading-snug tracking-tight text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.5)] sm:text-[17.5px]">
            {currentSlide.title}
          </h3>

          {currentSlide.subtitle && (
            <p className="m-0 line-clamp-2 max-w-[30ch] text-[11.5px] leading-relaxed text-white/85 [text-shadow:0_1px_6px_rgba(0,0,0,0.45)] sm:text-[12.5px]">
              {currentSlide.subtitle}
            </p>
          )}
        </div>

        {/* Bottom: Minimalist Slider Controls */}
        {activeSlides.length > 1 && (
          <div className="mt-auto flex items-center justify-end">
            <div
              className="pointer-events-auto inline-flex shrink-0 items-center rounded-full bg-slate-950/25 px-1 py-0.5 backdrop-blur-xs"
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={prevSlide}
                aria-label="بنر قبلی"
                className="relative grid size-[18px] cursor-pointer place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-white after:absolute after:-inset-2 after:content-['']"
              >
                <Icon name="chevronRight" size={11} />
              </button>

              <div
                className="flex items-center px-0.5"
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
                      className="relative grid h-[18px] min-w-[10px] cursor-pointer place-items-center rounded-full px-[2px] focus-visible:outline-2 focus-visible:outline-white after:absolute after:-inset-x-0.5 after:-inset-y-2.5 after:content-['']"
                    >
                      <span
                        className={`relative block overflow-hidden rounded-full transition-all duration-300 ${
                          isSelected
                            ? 'h-1 w-3.5 bg-white/35'
                            : 'h-1 w-1 bg-white/45 hover:bg-white/80'
                        }`}
                      >
                        {isSelected && (
                          <span
                            key={`prog-${activeIdx}-${isAutoPlaying ? 'run' : 'idle'}`}
                            className="block h-full rounded-full bg-white"
                            style={
                              isAutoPlaying
                                ? {
                                    width: '100%',
                                    transformOrigin: 'right center',
                                    animation: `biopad-banner-progress ${intervalMs}ms linear forwards`,
                                  }
                                : { width: '100%' }
                            }
                          />
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="بنر بعدی"
                className="relative grid size-[18px] cursor-pointer place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-white after:absolute after:-inset-2 after:content-['']"
              >
                <Icon name="chevronLeft" size={11} />
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes biopad-banner-progress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </section>
  )
}
