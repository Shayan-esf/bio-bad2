// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TodayGoalRingCard from './TodayGoalRingCard.jsx'
import TodayGoalDetailSheet from './TodayGoalDetailSheet.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { GoalSettingSheet } from '@domains/goals/index.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { todayISO } from '@shared/lib/i18n/format.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('TodayGoalRingCard', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders the ring and only the missions the athlete actually has', () => {
    const today = todayISO()
    act(() => {
      useStore.setState({
        S: {
          bodyweight: [{ d: '2026-10-01', w: 80 }],
          targetW: 75,
          goals: {
            type: 'fat_loss',
            startWeightKg: 80,
            targetWeightKg: 75,
            weeklyPaceKg: 0.5,
            habits: {
              workoutDaysPerWeek: 4,
              dailyWaterMl: 3000,
            },
          },
          workouts: [{ d: today, name: 'Push' }],
          calories: {
            goals: { targetKcal: 2000, proteinGrams: 160 },
            days: { [today]: { lunch: [{ id: '1', kcal: 800, protein: 70 }] } },
          },
        },
      })
    })

    act(() => root.render(<TodayGoalRingCard />))

    const text = host.textContent
    expect(text).toContain('مأموریت‌های امروز')
    expect(text).toContain('۱ از ۴ مأموریت انجام شده')
    expect(text).toContain('تمرین')
    expect(text).toContain('پروتئین')
    expect(text).toContain('کالری')
    expect(text).toContain('آب')
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('25')
    expect(host.querySelectorAll('button')).toHaveLength(2)
  })

  it('opens the full goal hub from the set-goal button', () => {
    act(() => {
      useStore.setState({ S: { bodyweight: [{ d: '2026-10-01', w: 80 }], targetW: 75, goals: {} } })
    })
    act(() => root.render(<TodayGoalRingCard />))

    const openSheet = vi.spyOn(useUI.getState(), 'openSheet').mockImplementation(() => {})
    try {
      const btn = [...host.querySelectorAll('button')].find(button => button.textContent === 'تنظیم هدف')
      act(() => btn.click())
      expect(openSheet).toHaveBeenCalledTimes(1)
      const renderSheet = openSheet.mock.calls[0][0]
      const el = renderSheet(() => {})
      expect(el.type).toBe(GoalSettingSheet)
      expect(el.props.initialTab).toBe('macro')
    } finally {
      openSheet.mockRestore()
    }
  })

  it('opens TodayGoalDetailSheet from the mission details button', async () => {
    act(() => {
      useStore.setState({ S: { bodyweight: [{ d: '2026-10-01', w: 80 }], goals: {} } })
    })
    act(() => root.render(<TodayGoalRingCard />))

    const openSheet = vi.spyOn(useUI.getState(), 'openSheet').mockImplementation(() => {})
    try {
      const btn = host.querySelector('button[aria-label="جزئیات مأموریت‌ها"]')
      act(() => btn.click())
      expect(openSheet).toHaveBeenCalledTimes(1)
      const [renderSheet, options] = openSheet.mock.calls[0]
      expect(options).toEqual({ cls: 'today-goal-sheet-full' })
      const el = renderSheet(() => {})
      expect(el.type).toBe(React.Suspense)
      const sheetHost = document.createElement('div')
      document.body.appendChild(sheetHost)
      const sheetRoot = createRoot(sheetHost)
      try {
        await act(async () => {
          sheetRoot.render(el)
        })
        await act(async () => {
          await new Promise(r => setTimeout(r, 0))
        })
        expect(sheetHost.textContent).toContain('جزئیات تعهد و اهداف روزانه')
      } finally {
        act(() => sheetRoot.unmount())
        sheetHost.remove()
      }
    } finally {
      openSheet.mockRestore()
    }
  })

  it('displays recovery badge when today is a scheduled rest day', () => {
    act(() => {
      useStore.setState({
        S: {
          routines: [{ id: 'r1', name: 'Workout 1' }],
          week: {},
          workouts: [],
          goals: {},
        },
      })
    })
    act(() => root.render(<TodayGoalRingCard />))

    const text = host.textContent
    expect(text).toContain('ریکاوری')
  })

  it('strictly displays only the 4 main items even if sleep and custom habits exist', () => {
    const today = todayISO()
    act(() => {
      useStore.setState({
        S: {
          goals: {
            habits: {
              workoutDaysPerWeek: 4,
              dailyWaterMl: 3000,
              dailyCalories: 2200,
              dailyProteinG: 160,
              dailySleepHours: 8,
              custom: [{ id: 'c1', label: '6666', icon: 'sparkles' }],
            },
          },
          workouts: [{ d: today, name: 'Chest Day' }],
          sleep: { [today]: { minutes: 480 } },
          calories: {
            goals: { targetKcal: 2200, proteinGrams: 160 },
            days: { [today]: { lunch: [{ id: '1', kcal: 600, protein: 45 }] } },
          },
        },
      })
    })
    act(() => root.render(<TodayGoalRingCard />))

    const text = host.textContent
    expect(text).toContain('تمرین')
    expect(text).toContain('پروتئین')
    expect(text).toContain('کالری')
    expect(text).toContain('آب')
    expect(text).not.toContain('6666')
    expect(text).not.toContain('خواب')
    expect(text).toContain('از ۴')
  })
})
