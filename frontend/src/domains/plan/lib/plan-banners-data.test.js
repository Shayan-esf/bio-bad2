import { describe, it, expect } from 'vitest'
import {
  DEFAULT_PLAN_BANNERS,
  BANNER_GRADIENTS,
  mergeBanners,
  mergePlanBanners
} from './plan-banners-data.js'

describe('plan-banners-data', () => {
  it('provides comprehensive default plan banners', () => {
    expect(DEFAULT_PLAN_BANNERS.enabled).toBe(true)
    expect(DEFAULT_PLAN_BANNERS.slides.length).toBeGreaterThanOrEqual(3)

    const coachSlide = DEFAULT_PLAN_BANNERS.slides.find(s => s.id === 'coach_mentorship')
    expect(coachSlide).toBeDefined()
    expect(coachSlide.ctaTarget).toBe('/coaches')

    const challengeSlide = DEFAULT_PLAN_BANNERS.slides.find(s => s.id === 'thirty_day_challenges')
    expect(challengeSlide).toBeDefined()
    expect(challengeSlide.ctaTarget).toBe('/thirty-day-challenges')

    const starterSlide = DEFAULT_PLAN_BANNERS.slides.find(s => s.id === 'starter_ready_plans')
    expect(starterSlide).toBeDefined()
    expect(starterSlide.ctaAction).toBe('starter_plans')

    const videoSlide = DEFAULT_PLAN_BANNERS.slides.find(s => s.id === 'video_challenges')
    expect(videoSlide).toBeDefined()
    expect(videoSlide.ctaAction).toBe('route')
    expect(videoSlide.ctaTarget).toBe('/video-courses')
    expect(videoSlide.icon).toBe('video')
  })

  it('contains valid gradient presets', () => {
    expect(BANNER_GRADIENTS.indigo).toBeDefined()
    expect(BANNER_GRADIENTS.amber).toBeDefined()
    expect(BANNER_GRADIENTS.emerald).toBeDefined()
    expect(BANNER_GRADIENTS.rose).toBeDefined()
  })

  it('falls back on the default audience when the stored config has none', () => {
    const defaults = { slides: [], audience: { noPlan: true, hasPlan: true, coachPrescribed: false } }
    const merged = mergeBanners(defaults, { slides: [] })
    expect(merged.audience).toEqual({ noPlan: true, hasPlan: true, coachPrescribed: false })
  })

  it('keeps every audience flag the admin stored', () => {
    const defaults = { slides: [], audience: { noPlan: true, hasPlan: true, coachPrescribed: false } }
    const merged = mergeBanners(defaults, {
      slides: [],
      audience: { noPlan: true, hasPlan: false, coachPrescribed: true },
    })
    expect(merged.audience).toEqual({ noPlan: true, hasPlan: false, coachPrescribed: true })
  })

  it('safely merges null or invalid stored data with defaults', () => {
    const res = mergePlanBanners(null)
    expect(res.enabled).toBe(true)
    expect(res.slides.length).toBe(DEFAULT_PLAN_BANNERS.slides.length)
  })

  it('preserves valid custom slides and falls back on invalid gradient', () => {
    const custom = {
      enabled: true,
      autoPlay: false,
      interval: 8000,
      slides: [
        {
          id: 'custom_1',
          title: 'Custom Title',
          grad: 'non_existent_grad',
          ctaAction: 'route',
          ctaTarget: '/custom',
        }
      ]
    }
    const merged = mergePlanBanners(custom)
    expect(merged.autoPlay).toBe(false)
    expect(merged.interval).toBe(8000)
    expect(merged.slides.length).toBe(1)
    expect(merged.slides[0].title).toBe('Custom Title')
    expect(merged.slides[0].grad).toBe('indigo') // fell back to indigo
  })
})
