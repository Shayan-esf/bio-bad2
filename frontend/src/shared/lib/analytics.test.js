import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockPosthog = {
  init: vi.fn(),
  capture: vi.fn(),
  identify: vi.fn(),
  reset: vi.fn(),
  register: vi.fn(),
}

vi.mock('posthog-js', () => ({ default: mockPosthog }))

import {
  initAnalytics,
  isAnalyticsEnabled,
  resolveAnalyticsHost,
  trackEvent,
  trackPageView,
  identifyUser,
  resetAnalytics,
  _resetAnalyticsStateForTest,
} from './analytics.js'

describe('analytics wrapper', () => {
  beforeEach(() => {
    _resetAnalyticsStateForTest()
    vi.clearAllMocks()
  })

  it('resolves proxy host for web root, web subpath, mobile server URL, and explicit HTTPS URLs', () => {
    expect(resolveAnalyticsHost('/api/analytics', { appBase: '/', mobile: false })).toBe('/api/analytics')
    expect(resolveAnalyticsHost('/api/analytics', { appBase: '/gym/', mobile: false })).toBe('/gym/api/analytics')
    expect(resolveAnalyticsHost('/api/analytics', { serverUrl: 'https://gym.example.com/', mobile: true }))
      .toBe('https://gym.example.com/api/analytics')
    expect(resolveAnalyticsHost('/api/analytics', { serverUrl: '', mobile: true }))
      .toBe('https://us.i.posthog.com')
    expect(resolveAnalyticsHost('https://eu.i.posthog.com/', { mobile: false }))
      .toBe('https://eu.i.posthog.com')
  })

  it('no-ops cleanly when no project key is configured', async () => {
    const ok = await initAnalytics({ key: '' })
    expect(ok).toBe(false)
    expect(isAnalyticsEnabled()).toBe(false)
    trackEvent('workout_started', { count: 3 })
    trackPageView('/home')
    identifyUser({ id: 'u1' })
    resetAnalytics()
    expect(mockPosthog.init).not.toHaveBeenCalled()
    expect(mockPosthog.capture).not.toHaveBeenCalled()
  })

  it('lazy-loads posthog-js, flushes queued events, and avoids PII on identify', async () => {
    const initPromise = initAnalytics({
      key: 'phc_test_123',
      host: '/api/analytics',
      uiHost: 'https://us.posthog.com',
      platform: 'web',
    })
    expect(isAnalyticsEnabled()).toBe(true)

    trackEvent('workout_started', { routine: 'push' })
    trackPageView('/workout', { lang: 'fa' })
    identifyUser({ id: 'u42', admin: false, role: 'member', email: 'secret@example.com' }, { lang: 'fa' })

    const ok = await initPromise
    expect(ok).toBe(true)
    expect(mockPosthog.init).toHaveBeenCalledTimes(1)
    expect(mockPosthog.capture).toHaveBeenCalledWith('workout_started', { routine: 'push' })
    expect(mockPosthog.capture).toHaveBeenCalledWith('$pageview', expect.objectContaining({ route: '/workout', lang: 'fa' }))
    expect(mockPosthog.identify).toHaveBeenCalledWith('u42', { role: 'member', is_admin: false, lang: 'fa' })

    resetAnalytics()
    expect(mockPosthog.reset).toHaveBeenCalledTimes(1)
  })
})
