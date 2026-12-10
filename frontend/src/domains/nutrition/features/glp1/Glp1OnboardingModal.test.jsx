// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import Glp1OnboardingIntroSheet from './Glp1OnboardingIntroSheet.jsx'
import Glp1OnboardingModal from './Glp1OnboardingModal.jsx'
import {
  applyGlp1Onboarding,
  getNextDoseInfo,
  getTreatmentWeekBadge,
  isGlp1OnboardingNeeded,
  jalaliToIso,
} from '../../lib/glp1/glp1-onboarding.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('glp1-onboarding logic', () => {
  it('detects when onboarding is needed vs already configured', () => {
    expect(isGlp1OnboardingNeeded(null)).toBe(true)
    expect(isGlp1OnboardingNeeded({ protocol: { drugId: 'semaglutide' }, injections: [] })).toBe(true)
    expect(isGlp1OnboardingNeeded({ protocol: { onboardingCompleted: true }, injections: [] })).toBe(false)
    expect(isGlp1OnboardingNeeded({ protocol: {}, injections: [{ date: '2026-12-01T09:00:00Z' }] })).toBe(false)
  })

  it('converts Jalali dates to Gregorian ISO and computes treatment week badge', () => {
    expect(jalaliToIso(1405, 9, 19)).toBe('2026-12-10')
    expect(getTreatmentWeekBadge('2026-12-10', new Date('2026-12-10T12:00:00Z'))).toBe('هفته یکم درمان')
    expect(getTreatmentWeekBadge('2026-12-01', new Date('2026-12-10T12:00:00Z'))).toBe('هفته دوم درمان')
  })

  it('calculates next dose countdown from days ago', () => {
    const info = getNextDoseInfo(2, 'weekly', new Date('2026-12-10T12:00:00Z'))
    expect(info.daysUntilNext).toBe(5)
    expect(info.labelFa).toBe('دوز بعدی ۵ روز دیگه')
  })

  it('applies onboarding answers into S.glp1 and logs the last injection for active users', () => {
    const now = new Date('2026-12-10T12:00:00Z')
    const next = applyGlp1Onboarding(undefined, {
      usageStatus: 'active',
      drugPresetId: 'spartina',
      doseMg: 2.5,
      courseStartDate: '2026-12-01',
      courseStartUnknown: false,
      lastShotDaysAgo: 2,
      lastSite: 'abdomen_left',
      lastSiteUnknown: false,
      reminderEnabled: true,
      reminderTime: '09:00',
    }, now)

    expect(next.protocol.onboardingCompleted).toBe(true)
    expect(next.protocol.drugId).toBe('tirzepatide')
    expect(next.protocol.customDrugName).toBe('اسپارتینا')
    expect(next.protocol.currentDoseMg).toBe(2.5)
    expect(next.protocol.courseStartDate).toBe('2026-12-01')
    expect(next.protocol.lastSite).toBe('abdomen_left')
    expect(next.protocol.reminderEnabled).toBe(true)
    expect(next.injections).toHaveLength(1)
    expect(next.injections[0].doseMg).toBe(2.5)
    expect(next.injections[0].site).toBe('abdomen_left')
  })
})

describe('Glp1Onboarding UI flow', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host.remove()
  })

  const clickButtonByText = text => {
    const buttons = Array.from(document.body.querySelectorAll('button'))
    const btn = buttons.find(el => el.textContent.trim() === text)
      || buttons.find(el => el.textContent.trim().includes(text))
    expect(btn, `Expected button containing "${text}"`).toBeTruthy()
    act(() => btn.click())
  }

  it('renders intro bottom sheet and triggers onStart', () => {
    const onStart = vi.fn()
    act(() => {
      root.render(<Glp1OnboardingIntroSheet isOpen onStart={onStart} onClose={vi.fn()} />)
    })

    expect(document.body.textContent).toContain('داروی لاغری')
    expect(document.body.textContent).toContain('اول اطلاعات داروت رو وارد کن تا همراه درمانت ساخته بشه')
    clickButtonByText('ایجاد همراه درمان')
    expect(onStart).toHaveBeenCalledTimes(1)
  })

  it('completes the full active-user questionnaire including disclaimer, dose help, and ready screen', () => {
    const onComplete = vi.fn()
    const onClose = vi.fn()

    act(() => {
      root.render(
        <Glp1OnboardingModal
          isOpen
          onClose={onClose}
          onComplete={onComplete}
          userName="شایان"
        />
      )
    })

    // Step 1: Status
    expect(document.body.textContent).toContain('از داروهای لاغری استفاده می‌کنی؟')
    clickButtonByText('آره، الان مصرف می‌کنم')
    clickButtonByText('بعدی')

    // Disclaimer sheet
    expect(document.body.textContent).toContain('جایگزین نظر پزشک نیست')
    clickButtonByText('متوجه شدم')

    // Step 2: Drug selection
    expect(document.body.textContent).toContain('کدوم دارو رو مصرف می‌کنی؟')
    clickButtonByText('اسپارتینا')
    clickButtonByText('بعدی')

    // Step 3: Dose + Help sheet
    expect(document.body.textContent).toContain('دوز داروت چقدره؟')
    clickButtonByText('نمی‌دونم دوز داروم چقدره')
    expect(document.body.textContent).toContain('دوز داروت روی قلم یا جعبه‌ش نوشته شده')
    clickButtonByText('متوجه شدم')
    clickButtonByText('۵ میلی‌گرم')
    clickButtonByText('بعدی')

    // Step 4: Start date
    expect(document.body.textContent).toContain('اولین بار کی داروت رو مصرف کردی؟')
    expect(document.body.textContent).toContain('هفته یکم درمان')
    clickButtonByText('بعدی')

    // Step 5: Last shot
    expect(document.body.textContent).toContain('آخرین بار کی تزریق کردی؟')
    clickButtonByText('۲ روز پیش')
    expect(document.body.textContent).toContain('دوز بعدی ۵ روز دیگه')
    clickButtonByText('بعدی')

    // Step 6: Last site
    expect(document.body.textContent).toContain('آخرین بار کجا تزریق کردی؟')
    clickButtonByText('شکم چپ')
    clickButtonByText('بعدی')

    // Step 7: Reminder
    expect(document.body.textContent).toContain('یادآور دارو')
    clickButtonByText('بعدی')

    // Step 8: Done screen
    expect(document.body.textContent).toContain('شایان عزیز، همراه درمانت آماده‌ست!')
    clickButtonByText('باشه')

    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({
      usageStatus: 'active',
      drugPresetId: 'spartina',
      doseMg: 5,
      lastShotDaysAgo: 2,
      lastSite: 'abdomen_left',
      reminderEnabled: true,
    }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
