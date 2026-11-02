// @vitest-environment happy-dom
// This file never ran: it imported @testing-library/react, which this repo does not depend on
// (see WorkplaceStretchCard.test.jsx for the same finding). Rendered with createRoot + act
// instead, the idiom every other component test here uses.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import TodayGoalRingCard from './TodayGoalRingCard.jsx'
import { useStore } from '@store/core/useStore.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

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

  it('renders goal ring and daily adherence information', () => {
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
              dailyCalories: 2000,
              dailySleepHours: 8,
            },
          },
        },
      })
    })

    act(() => root.render(<TodayGoalRingCard />))

    const text = host.textContent
    expect(text).toContain('هدف‌گذاری و تعهد روزانه')
    expect(text).toContain('تنظیم هدف')
    expect(text).toContain('تعهد امروز')
  })
})
