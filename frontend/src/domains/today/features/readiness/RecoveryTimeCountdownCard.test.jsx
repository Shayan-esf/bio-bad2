import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import RecoveryTimeCountdownCard from './RecoveryTimeCountdownCard.jsx'
import { useStore } from '../../../../store/core/useStore.js'

describe('RecoveryTimeCountdownCard', () => {
  it('renders estimated badge and connection prompt when wearable sensor is not connected', () => {
    useStore.setState({
      S: {
        workouts: [],
        readiness: {},
      },
    })

    render(<RecoveryTimeCountdownCard />)

    // Should indicate estimation / tracker required
    expect(screen.getByText(/ساعت و زمان دقیق ریکاوری/i)).toBeDefined()
    expect(screen.getByText(/ساعت دقیق ریکاوری فقط با پایشگر سلامت به دست می‌آید/i)).toBeDefined()
    expect(screen.getByText(/اتصال پایشگر سلامت برای محاسبه دقیق/i)).toBeDefined()
  })

  it('renders sensor synced state when biometrics are present', () => {
    useStore.setState({
      S: {
        workouts: [],
        readiness: {
          '2026-10-24': {
            hrvRmssd: 78,
            restingHeartRate: 52,
            recorded: true,
          },
        },
      },
    })

    render(<RecoveryTimeCountdownCard />)

    expect(screen.getByText(/پایشگر شما متصل است/i)).toBeDefined()
  })
})
