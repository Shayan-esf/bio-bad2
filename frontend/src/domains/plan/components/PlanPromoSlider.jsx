import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { useReducedMotion } from 'framer-motion'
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

  if (!config.enabled || !audienceAllowed || activeSlides.length === 0 || !currentSlide) {
    return null
  }

  const gradTheme = BANNER_GRADIENTS[currentSlide.grad] || BANNER_GRADIENTS.indigo

  return (
    <section
      aria-label={label}
      className={`relative w-full touch-pan-y overflow-hidden rounded-2xl bg-slate-900 text-white shadow-md sm:rounded-3xl ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false)
      }}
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

      <div className="pointer-events-none absolute inset-0 bg-black/25" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-4 end-2 -rotate-12 text-white/[0.07]" aria-hidden="true">
        <Icon name={currentSlide.icon || 'dumbbell'} size={88} />
      </div>

      <div className="relative z-10 flex min-h-[132px] flex-col gap-2.5 bg-gradient-to-b from-white/[0.06] to-black/20 px-3.5 pb-3.5 pt-2 sm:min-h-[144px] sm:px-5 sm:pb-4">
        {isAdmin && manageLink && (
          <button
            type="button"
            onClick={() => navigate(manageLink)}
            className="absolute end-2.5 top-2.5 grid size-7 cursor-pointer place-items-center rounded-full bg-black/20 text-white/80 transition hover:bg-black/35 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-white after:absolute after:-inset-2 after:content-['']"
            aria-label="مدیریت بنرها"
            title="مدیریت بنرها"
          >
            <Icon name="gear" size={14} />
            <span className="sr-only">مدیریت بنرها</span>
          </button>
        )}

        {/* Center: Title & Subtitle */}
        <div aria-live={config.autoPlay ? 'off' : 'polite'} className={isAdmin && manageLink ? 'pe-9 text-start' : 'text-start'}>
          {(currentSlide.tag || currentSlide.badge) && (
            <p className="mb-0.5 text-[11px] font-semibold leading-snug text-white/80">
              {currentSlide.tag || currentSlide.badge}
            </p>
          )}
          <h3 className="mb-1 text-base font-extrabold leading-snug text-white sm:text-lg">
            {currentSlide.title}
          </h3>
          {currentSlide.subtitle && (
            <p className="m-0 line-clamp-2 max-w-[48ch] text-xs leading-relaxed text-white/90">
              {currentSlide.subtitle}
            </p>
          )}
        </div>

        {/* Bottom: Compact CTA & Unified Slider Controls */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {/* Action CTA Button */}
          <button
            type="button"
            onClick={e => handleAction(e, currentSlide)}
            className={`relative inline-flex h-8 max-w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-transform active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white after:absolute after:-inset-x-1 after:-inset-y-1.5 after:content-[''] ${gradTheme.btn}`}
          >
            <span>{currentSlide.ctaText || 'مشاهده'}</span>
            <Icon name="arrowLeft" size={13} />
          </button>

          {/* Compact Slider Controls: Prev + Dots + Next */}
          {activeSlides.length > 1 && (
            <div
              className="inline-flex max-w-full items-center gap-0.5 rounded-full bg-black/20 px-1 py-0.5 backdrop-blur-xs"
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={prevSlide}
                aria-label="بنر قبلی"
                className="relative grid size-6 cursor-pointer place-items-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-white after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-['']"
              >
                <Icon name="chevronRight" size={13} />
              </button>

              <div
                className="flex items-center"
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
                      className="relative grid h-6 min-w-4 cursor-pointer place-items-center rounded-full px-0.5 focus-visible:outline-2 focus-visible:outline-white after:absolute after:inset-x-0 after:-inset-y-2.5 after:content-['']"
                    >
                      <span
                        className={`block rounded-full transition-all duration-300 ${
                          isSelected
                            ? 'h-1.5 w-4 bg-white'
                            : 'h-1.5 w-1.5 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="بنر بعدی"
                className="relative grid size-6 cursor-pointer place-items-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-white after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-['']"
              >
                <Icon name="chevronLeft" size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
