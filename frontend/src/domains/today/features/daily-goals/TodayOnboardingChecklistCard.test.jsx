// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TodayOnboardingChecklistCard, {
  shouldShowOnboardingChecklist,
} from './TodayOnboardingChecklistCard.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  markAppIntroPending,
  markOnboardingChecklistDone,
} from '@domains/auth/lib/first-run.js'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('TodayOnboardingChecklistCard', () => {
  let host, root

  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockReset()
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders the 4 onboarding actions in Persian by default', () => {
    act(() => {
      useStore.setState({
        S: { workouts: [], bodyweight: [], measurements: [] },
      })
    })

    act(() =>
      root.render(
        <MemoryRouter>
          <TodayOnboardingChecklistCard />
        </MemoryRouter>
      )
    )

    const text = host.textContent
    expect(text).toContain('این‌ها را پر کن تا بقیه صفحه خودش کامل شود')
    expect(text).toContain('هر عددی که اینجا می‌بینی از ثبت‌های خودت می‌آید')
    expect(text).toContain('اولین تمرینت را ثبت کن')
    expect(text).toContain('وزن بدنت را یادداشت کن')
    expect(text).toContain('برنامه غذایی‌ات را ثبت کن')
    expect(text).toContain('مکمل‌ها و داروهایت را ثبت کن')
    expect(host.querySelectorAll('button')).toHaveLength(4)
  })

  it('renders English copy when language is English', () => {
    _setLangState('en', null, null, null)
    act(() => {
      useStore.setState({
        S: { workouts: [], bodyweight: [], measurements: [] },
      })
    })

    act(() =>
      root.render(
        <MemoryRouter>
          <TodayOnboardingChecklistCard />
        </MemoryRouter>
      )
    )

    const text = host.textContent
    expect(text).toContain('Fill these in and the rest of the page fills itself')
    expect(text).toContain('Log your first workout')
    expect(text).toContain('Write down your body weight')
    expect(text).not.toContain('Take your measurements')
    expect(text).toContain('Set up your meal plan')
    expect(text).toContain('Set up supplements and medications')
  })

  it('marks completed items and invokes the right action on click', () => {
    const onLogWorkout = vi.fn()
    act(() => {
      useStore.setState({
        S: {
          workouts: [{ d: '2026-12-09', name: 'Push' }],
          bodyweight: [],
          measurements: [],
        },
      })
    })

    act(() =>
      root.render(
        <MemoryRouter>
          <TodayOnboardingChecklistCard onLogWorkout={onLogWorkout} />
        </MemoryRouter>
      )
    )

    const buttons = [...host.querySelectorAll('button')]
    expect(buttons[0].querySelector('span.line-through')).not.toBeNull()
    expect(buttons[1].querySelector('span.line-through')).toBeNull()

    act(() => buttons[0].click())
    expect(onLogWorkout).toHaveBeenCalledTimes(1)

    const openSheet = vi.spyOn(useUI.getState(), 'openSheet').mockImplementation(() => {})
    try {
      act(() => buttons[1].click())
      expect(openSheet).toHaveBeenCalledTimes(1)
    } finally {
      openSheet.mockRestore()
    }

    act(() => buttons[2].click())
    expect(mockNavigate).toHaveBeenCalledWith('/diet-plan')
    act(() => buttons[3].click())
    expect(mockNavigate).toHaveBeenCalledWith('/nutrition?tab=settings&section=medications')
  })

  it('controls visibility based on first-run registration and completion state', () => {
    const userId = 'usr_new_1'
    const emptyS = { workouts: [], bodyweight: [], measurements: [] }
    const partialS = {
      workouts: [{ d: '2026-12-09', name: 'Push' }],
      bodyweight: [{ d: '2026-12-09', w: 78 }],
      measurements: [],
    }
    const completeS = {
      workouts: [{
        d: '2026-12-09',
        name: 'Push',
        media: [{
          kind: 'image',
          hash: 'a'.repeat(64),
          mime: 'image/jpeg',
          size: 1024,
          width: 100,
          height: 100,
        }],
      }],
      bodyweight: [{ d: '2026-12-09', w: 78 }],
      measurements: [{ d: '2026-12-09', waist: 82 }],
      dietPlan: { plans: [{ id: 'diet' }], activePlanId: 'diet' },
      nutrition: { targets: { activeMedicalSupplements: ['vitamin'] } },
    }

    // Existing user with partial data before feature rollout: do not hide TodayGoalRingCard
    expect(shouldShowOnboardingChecklist(partialS, 'usr_veteran', false)).toBe(false)

    // Fresh empty state: show checklist
    expect(shouldShowOnboardingChecklist(emptyS, userId, false)).toBe(true)

    // Newly registered user stays in checklist while completing items 1..3
    markAppIntroPending(userId)
    expect(shouldShowOnboardingChecklist(partialS, userId, false)).toBe(true)

    // Presenter mode shows the onboarding checklist instead of TodayGoalRingCard
    expect(shouldShowOnboardingChecklist(emptyS, userId, true)).toBe(true)
    expect(shouldShowOnboardingChecklist(partialS, userId, true)).toBe(true)

    // Completing all 4 items unlocks TodayGoalRingCard
    expect(shouldShowOnboardingChecklist(completeS, userId, false)).toBe(false)

    // Once marked done, TodayGoalRingCard stays unlocked
    markOnboardingChecklistDone(userId)
    expect(shouldShowOnboardingChecklist(partialS, userId, false)).toBe(false)
  })
})
