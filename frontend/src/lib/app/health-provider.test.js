import { describe, expect, it, vi } from 'vitest'
import {
  HEALTH_PROVIDERS,
  getProviderType,
  getProviderStatus,
  syncHealth,
  getMorningVitals
} from './health-provider.js'

vi.mock('./mobile.js', () => ({
  MOBILE: false,
  isAndroid: async () => false,
  isIOS: async () => false
}))

describe('health-provider abstraction layer', () => {
  it('identifies provider as NONE on non-mobile platform', async () => {
    const type = await getProviderType()
    expect(type).toBe(HEALTH_PROVIDERS.NONE)
  })

  it('reports unsupported on non-mobile platform status', async () => {
    const status = await getProviderStatus()
    expect(status).toEqual({
      provider: HEALTH_PROVIDERS.NONE,
      status: 'unsupported',
      granted: false
    })
  })

  it('safely handles syncHealth on unsupported platform', async () => {
    const res = await syncHealth(null)
    expect(res).toEqual({ ok: false, reason: 'unsupported_platform' })
  })

  it('returns null morning vitals on unsupported platform', async () => {
    const vitals = await getMorningVitals()
    expect(vitals).toBeNull()
  })
})
