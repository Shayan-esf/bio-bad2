// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachBioPadBanner from './CoachBioPadBanner.jsx'
import { useStore } from '@store/core/useStore.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { readHealthVitals } from '../../health/platform/health-sync.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../health/platform/health-sync.js', () => ({
  initHealthSync: vi.fn(),
  loadHealth: vi.fn().mockResolvedValue({ on: false, written: {}, at: 0 }),
  healthStatus: vi.fn().mockResolvedValue({ status: 'available', granted: true }),
  readHealthAggregates: vi.fn().mockResolvedValue({ steps: 8500, activeCalories: 450 }),
  readHealthVitals: vi.fn().mockResolvedValue({
    sleep: [{ start: Date.now() - 8 * 3600000, end: Date.now(), stages: [] }],
    heartRate: [{ bpm: 62 }],
    restingHeartRate: [{ bpm: 58 }],
    hrv: [{ rmssd: 72 }],
  }),
}))

vi.mock('../../health/platform/health-api.js', () => ({
  fetchHealthLatest: vi.fn().mockResolvedValue({
    ok: true,
    hasData: true,
    lastSyncAt: Date.now(),
    latestVitals: {
      restingHeartRate: 58,
      hrvRmssd: 72,
      sleepMinutes: 480,
      sleepScore: 92,
      steps: 8500,
    },
  }),
}))

describe('CoachBioPadBanner', () => {
  let host, root

  beforeEach(() => {
    localStorage.clear()
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)

    // Set initial store state with complete athlete profile & health data
    useStore.setState({
      S: {
        profile: {
          fullName: 'سهراب مرادی',
          heightCm: 180,
          weightKg: 80,
          supplements: ['whey', 'creatine', 'magnesium'],
          sleepTime: '23:00',
          wakeTime: '07:00',
          caffeineSensitivity: 'normal',
        },
        calories: {
          water: { totalMl: 3200 },
        },
        bodyweight: [{ w: 80, fat: 14 }],
        nutrition: {
          logs: {
            // Keyed by the live day, not a literal date: useBiopadMetrics reads
            // S.nutrition.logs[todayISO()], so a hardcoded key stopped matching the day the
            // suite runs on and the 'مصرف امروز' chip silently disappeared from the render.
            [todayISO()]: {
              medicalSupplements: ['magnesium'],
            },
          },
        },
        healthMetrics: {
          providers: {
            healthConnect: { available: true, granted: true },
          },
        },
      },
      user: { name: 'سهراب مرادی' },
    })
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders banner header with settings gear button and health data metrics', async () => {
    const mockTrainee = {
      id: 'tr_1',
      name: 'سهراب مرادی',
      biopadSync: {
        sleepAvgHours: 7.5,
        waterAvgLiters: 3.2,
        recoveryBattery: 84,
        strainAvgRpe: 7.8,
      },
    }

    await act(async () => {
      root.render(<CoachBioPadBanner selectedTrainee={mockTrainee} onTriggerDeload={vi.fn()} />)
    })

    const text = host.textContent
    expect(text).toContain('تلمتری سلامت و ریکاوری (BioPad)')
    expect(text).toContain('داده‌های زنده Health Connect')
    expect(text).toContain('خواب شبانه')
    expect(text).toContain('آب مصرفی روزانه')
    expect(text).toContain('باتری ریکاوری')
    expect(text).toContain('ترکیب بدنی و BMI')
    expect(text).toContain('ضربان استراحت (RHR)')
    expect(text).toContain('شخصی‌سازی کارت‌ها')
  })

  it('opens customization panel when clicking settings button and toggles card visibility', async () => {
    const mockTrainee = {
      id: 'tr_1',
      name: 'سهراب مرادی',
    }

    await act(async () => {
      root.render(<CoachBioPadBanner selectedTrainee={mockTrainee} onTriggerDeload={vi.fn()} />)
    })

    // Initially settings panel is closed
    expect(host.textContent).not.toContain('شخصی‌سازی کارت‌های تلمتری بیوپاد')

    // Find and click the settings button
    const settingsBtn = Array.from(host.querySelectorAll('button')).find(btn =>
      btn.textContent.includes('شخصی‌سازی کارت‌ها')
    )
    expect(settingsBtn).toBeDefined()

    act(() => {
      settingsBtn.click()
    })

    // Panel is now open
    expect(host.textContent).toContain('شخصی‌سازی کارت‌های تلمتری بیوپاد')
    expect(host.textContent).toContain('بازنشانی به پیش‌فرض')
  })

  it('renders self-reported supplements registered in athlete profile with daily intake indicator', async () => {
    const mockTrainee = {
      id: 'tr_1',
      name: 'سهراب مرادی',
      nutrition: {
        supplements: [
          { name: 'ال-کارنیتین', dosage: '۲۰۰۰ میلی‌گرم', timing: 'قبل از تمرین' },
        ],
      },
    }

    await act(async () => {
      root.render(<CoachBioPadBanner selectedTrainee={mockTrainee} onTriggerDeload={vi.fn()} />)
    })

    const text = host.textContent
    expect(text).toContain('مکمل‌های خوداظهاری ورزشکار')
    expect(text).toContain('پروتئین وی (Whey)')
    expect(text).toContain('کراتین منوهیدرات')
    expect(text).toContain('منیزیم / بیزگلیسینات')
    expect(text).toContain('مصرف امروز')
    expect(text).toContain('ال-کارنیتین')
  })

  it('renders informative message when profile has no registered supplements', async () => {
    useStore.setState({
      S: {
        profile: {
          fullName: 'کاربر جدید',
          supplements: ['none'],
          heightCm: 175,
          weightKg: 70,
        },
        calories: {},
        nutrition: { logs: {} },
      },
      user: { name: 'کاربر جدید' },
    })

    const mockTrainee = {
      id: 'tr_2',
      name: 'کاربر جدید',
      nutrition: { supplements: [] },
    }

    await act(async () => {
      root.render(<CoachBioPadBanner selectedTrainee={mockTrainee} onTriggerDeload={vi.fn()} />)
    })

    const text = host.textContent
    expect(text).toContain('شاگرد هنوز مکمل‌های مصرفی خود را در پرسشنامه شناخت پروفایل ثبت نکرده است')
  })

  it('displays deload emergency button when recovery battery is critically low', async () => {
    const handleDeload = vi.fn()
    const mockTrainee = {
      id: 'tr_low_rec',
      name: 'سهراب مرادی',
      biopadSync: {
        recoveryBattery: 45, // < 65 triggers urgent deload alert
      },
    }

    // useBiopadMetrics reads HRV first, then the readiness engine, and only then biopadSync.recoveryBattery,
    // so the fixture above is reached only when the mock answers a fatigued HRV: 30 ms against the 58 ms
    // baseline is score 41, under the 65 that raises the urgent-deload alarm.
    vi.mocked(readHealthVitals).mockResolvedValueOnce({
      sleep: [], heartRate: [{ bpm: 78 }], restingHeartRate: [{ bpm: 68 }], hrv: [{ rmssd: 30 }],
    })
    await act(async () => {
      root.render(<CoachBioPadBanner selectedTrainee={mockTrainee} onTriggerDeload={handleDeload} />)
    })

    const deloadBtn = Array.from(host.querySelectorAll('button')).find(btn =>
      btn.textContent.includes('دی‌لود فوری')
    )
    expect(deloadBtn).toBeDefined()

    act(() => {
      deloadBtn.click()
    })

    expect(handleDeload).toHaveBeenCalledTimes(1)
  })
})
