import { describe, expect, it, vi, beforeEach } from 'vitest'
import {
  HEALTH_PROVIDERS,
  getProviderType,
  getProviderStatus,
  requestHealthPermissions,
  enableHealthProvider,
  disableHealthProvider,
  loadHealthConfig,
  readHealthProfile,
  readWorkoutHistory
} from './health-provider.js'

vi.mock('@app/lib/mobile.js', () => ({
  MOBILE: true,
  isAndroid: vi.fn(),
  isIOS: vi.fn()
}))

vi.mock('./health-sync.js', () => ({
  healthStatus: vi.fn().mockResolvedValue({ status: 'available', granted: true }),
  enableHealth: vi.fn().mockResolvedValue({ ok: true, health: { on: true } }),
  disableHealth: vi.fn().mockResolvedValue({ on: false }),
  loadHealth: vi.fn().mockResolvedValue({ on: true, written: {} }),
  openHealthConnect: vi.fn().mockResolvedValue({ ok: true }),
  syncHealth: vi.fn().mockResolvedValue({ ok: true }),
  syncHealthDelta: vi.fn().mockResolvedValue({ ok: true }),
  syncHealthVitalsToBackend: vi.fn().mockResolvedValue({ ok: true })
}))

vi.mock('./healthkit.js', () => ({
  healthKitStatus: vi.fn().mockResolvedValue({ status: 'available', granted: true }),
  requestHealthKitPermissions: vi.fn().mockResolvedValue({ granted: true }),
  loadHealthKit: vi.fn().mockResolvedValue({ on: true, written: {} }),
  saveHealthKit: vi.fn().mockResolvedValue(true),
  openHealthKitSettings: vi.fn().mockResolvedValue(true),
  syncHealthKit: vi.fn().mockResolvedValue({ ok: true, synced: 1 }),
  syncHealthKitVitalsToBackend: vi.fn().mockResolvedValue({ ok: true }),
  readHealthKitProfile: vi.fn().mockResolvedValue({ age: 29, biologicalSex: 'female', heightCm: 168, weightKg: 58 }),
  readHealthKitWorkoutHistory: vi.fn().mockResolvedValue({ totalWorkouts: 85, experienceYearsRange: '2_to_4y', inferredFitnessLevel: 'intermediate', inferredWorkoutDaysPerWeek: 4 })
}))

describe('Health Provider Layer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('detects Android Health Connect when on Android', async () => {
    const { isAndroid, isIOS } = await import('@app/lib/mobile.js')
    isAndroid.mockResolvedValue(true)
    isIOS.mockResolvedValue(false)

    const provider = await getProviderType()
    expect(provider).toBe(HEALTH_PROVIDERS.HEALTH_CONNECT)

    const status = await getProviderStatus()
    expect(status.provider).toBe(HEALTH_PROVIDERS.HEALTH_CONNECT)
    expect(status.granted).toBe(true)
  })

  it('detects Apple HealthKit when on iOS', async () => {
    const { isAndroid, isIOS } = await import('@app/lib/mobile.js')
    isAndroid.mockResolvedValue(false)
    isIOS.mockResolvedValue(true)

    const provider = await getProviderType()
    expect(provider).toBe(HEALTH_PROVIDERS.HEALTHKIT)

    const status = await getProviderStatus()
    expect(status.provider).toBe(HEALTH_PROVIDERS.HEALTHKIT)
    expect(status.granted).toBe(true)
  })

  it('enables HealthKit provider when on iOS', async () => {
    const { isAndroid, isIOS } = await import('@app/lib/mobile.js')
    isAndroid.mockResolvedValue(false)
    isIOS.mockResolvedValue(true)

    const res = await enableHealthProvider({ workouts: [] })
    expect(res.ok).toBe(true)
    expect(res.health.on).toBe(true)
  })

  it('disables HealthKit provider when on iOS', async () => {
    const { isAndroid, isIOS } = await import('@app/lib/mobile.js')
    isAndroid.mockResolvedValue(false)
    isIOS.mockResolvedValue(true)

    const res = await disableHealthProvider()
    expect(res.on).toBe(false)
  })

  it('reads profile from HealthKit when on iOS', async () => {
    const { isAndroid, isIOS } = await import('@app/lib/mobile.js')
    isAndroid.mockResolvedValue(false)
    isIOS.mockResolvedValue(true)

    const profile = await readHealthProfile()
    expect(profile).toEqual({ age: 29, biologicalSex: 'female', heightCm: 168, weightKg: 58 })
  })

  it('reads workout history from HealthKit when on iOS', async () => {
    const { isAndroid, isIOS } = await import('@app/lib/mobile.js')
    isAndroid.mockResolvedValue(false)
    isIOS.mockResolvedValue(true)

    const history = await readWorkoutHistory()
    expect(history.totalWorkouts).toBe(85)
    expect(history.experienceYearsRange).toBe('2_to_4y')
    expect(history.inferredFitnessLevel).toBe('intermediate')
  })
})
