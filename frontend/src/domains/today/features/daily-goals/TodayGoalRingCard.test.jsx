import { describe, it, expect } from 'vitest'
import React from 'react'
import { render, screen } from '@testing-library/react'
import TodayGoalRingCard from './TodayGoalRingCard.jsx'
import { useStore } from '../../../../store/core/useStore.js'

describe('TodayGoalRingCard', () => {
  it('renders goal ring and daily adherence information', () => {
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

    render(<TodayGoalRingCard />)

    expect(screen.getByText('هدف‌گذاری و تعهد روزانه')).toBeDefined()
    expect(screen.getByText('تنظیم هدف')).toBeDefined()
    expect(screen.getByText('تعهد امروز')).toBeDefined()
  })
})
