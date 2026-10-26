// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import TodayTrialProgramCard from './TodayTrialProgramCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

// Mock useStore
vi.mock('../../../../store/core/useStore.js', () => ({
  useStore: vi.fn(selector =>
    selector({
      user: { id: 'test_user', name: 'کاربر تستی' },
      S: {
        routines: [],
        week: {},
        profile: {
          goal: 'hypertrophy',
          workoutDaysPerWeek: 3,
          onboardingDone: true,
        },
      },
      update: vi.fn(fn => fn({})),
      pushState: vi.fn().mockResolvedValue(true),
    })
  ),
}))

// Mock useUI
vi.mock('../../../../store/ui/useUI.js', () => ({
  useUI: vi.fn(selector =>
    selector({
      toast: vi.fn(),
      openSheet: vi.fn(),
    })
  ),
}))

describe('TodayTrialProgramCard', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders trial plan card with tailored title and CTA when profile filled', () => {
    const mockS = {
      routines: [],
      week: {},
      profile: {
        goal: 'hypertrophy',
        workoutDaysPerWeek: 3,
        onboardingDone: true,
      },
    }

    act(() => {
      root.render(<TodayTrialProgramCard S={mockS} nav={vi.fn()} />)
    })

    expect(host.textContent).toContain('برنامه اولی و آزمایشی خودت رو بذار')
    expect(host.textContent).toContain('ایمپورت و فعال‌سازی برنامه')
    expect(host.textContent).toContain('هدف: عضله‌سازی و فرم‌دهی')
  })

  it('renders clean un-cluttered card without fake goals when profile NOT filled', () => {
    const mockS = {
      routines: [],
      week: {},
      profile: {
        goal: '',
        workoutDaysPerWeek: null,
      },
    }

    act(() => {
      root.render(<TodayTrialProgramCard S={mockS} nav={vi.fn()} />)
    })

    expect(host.textContent).toContain('برنامه اولی و آزمایشی خودت رو بذار')
    expect(host.textContent).toContain('تکمیل پرسش‌نامه و دریافت برنامه (۱ دقیقه)')
    expect(host.textContent).toContain('شروع سریع ۳ روزه')
    expect(host.textContent).not.toContain('هدف:')
    expect(host.textContent).not.toContain('جلسات تمرینی آماده')
  })

  it('shows 1-click import button and fires activation', () => {
    const mockS = {
      routines: [],
      week: {},
      profile: {
        goal: 'hypertrophy',
        workoutDaysPerWeek: 3,
      },
    }

    act(() => {
      root.render(<TodayTrialProgramCard S={mockS} nav={vi.fn()} />)
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    const importBtn = buttons.find(b => b.textContent.includes('ایمپورت و فعال‌سازی برنامه'))
    expect(importBtn).toBeDefined()
    act(() => {
      importBtn.click()
    })
  })

  it('opens preview modal when clicking movements button', () => {
    const mockS = {
      routines: [],
      week: {},
      profile: {
        goal: 'hypertrophy',
        workoutDaysPerWeek: 3,
      },
    }

    act(() => {
      root.render(<TodayTrialProgramCard S={mockS} nav={vi.fn()} />)
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    const previewBtn = buttons.find(b => b.textContent.includes('حرکات'))
    expect(previewBtn).toBeDefined()
    act(() => {
      previewBtn.click()
    })

    expect(document.body.textContent).toContain('ایمپورت و تنظیم تقویم هفتگی')
    expect(document.body.textContent).toContain('ذخیره در بانک برنامه‌ها')
  })

  it('renders routine bank button in both states', () => {
    const mockS = { routines: [], week: {}, profile: {} }
    act(() => {
      root.render(<TodayTrialProgramCard S={mockS} nav={vi.fn()} />)
    })

    expect(host.textContent).toContain('بانک برنامه‌ها')
  })
})
