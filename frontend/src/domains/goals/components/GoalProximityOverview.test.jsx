// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GoalProximityOverview from './GoalProximityOverview.jsx'
import { useStore } from '@store/core/useStore.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('GoalProximityOverview', () => {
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

  it('renders overview with proximity indicators for weight, habits, and workouts', () => {
    const today = new Date().toISOString().slice(0, 10)
    act(() => {
      useStore.setState({
        S: {
          bodyweight: [
            { d: '2026-10-01', w: 80 },
            { d: today, w: 77.5 },
          ],
          targetW: 75,
          goals: {
            type: 'fat_loss',
            startWeightKg: 80,
            targetWeightKg: 75,
            weeklyPaceKg: 0.5,
            habits: {
              workoutDaysPerWeek: 4,
              dailyWaterMl: 3000,
              dailyCalories: 2000,
              dailyProteinG: 160,
            },
          },
          workouts: [{ d: today, name: 'Leg Day' }],
          calories: {
            goals: { targetKcal: 2000, proteinGrams: 160 },
            days: { [today]: { lunch: [{ id: '1', kcal: 600, protein: 50 }] } },
          },
        },
      })
    })

    const onSelectTab = vi.fn()
    act(() => root.render(<GoalProximityOverview onSelectTab={onSelectTab} />))
    expect(host.querySelector('div[aria-expanded="false"]')).toBeTruthy()
    act(() => host.querySelector('div[aria-expanded="false"]').click())

    const text = host.textContent
    expect(text).toContain('میزان نزدیکی به اهداف')
    expect(text).toContain('وزن و ترکیب بدنی')
    expect(text).toContain('تعهد تمرینات هفته')
    expect(text).toContain('کالری روزانه')
    expect(text).toContain('پروتئین روزانه')
    expect(text).toContain('هیدراتاسیون و آب')
  })

  it('switches tabs when clicking on a goal card', () => {
    act(() => {
      useStore.setState({
        S: {
          goals: {
            habits: { workoutDaysPerWeek: 4 },
          },
        },
      })
    })

    const onSelectTab = vi.fn()
    act(() => root.render(<GoalProximityOverview onSelectTab={onSelectTab} />))
    act(() => host.querySelector('div[aria-expanded="false"]').click())

    const weightCard = host.querySelectorAll('div[role="button"]')[1]
    act(() => weightCard.click())
    expect(onSelectTab).toHaveBeenCalledWith('macro')
  })
})
