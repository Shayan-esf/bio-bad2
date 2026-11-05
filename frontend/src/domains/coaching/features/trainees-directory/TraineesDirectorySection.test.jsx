// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TraineesDirectorySection from './TraineesDirectorySection.jsx'

vi.mock('framer-motion', () => ({
  motion: {
    div: React.forwardRef(({ children, whileHover, transition, ...rest }, ref) => (
      <div ref={ref} {...rest}>{children}</div>
    )),
  },
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const trainee = {
  id: 'tr_1',
  name: 'سهراب مرادی',
  initials: 'س‌م',
  age: 28,
  goal: 'افزایش حجم',
  split: 'PPL',
  membershipTier: 'private',
  planStatus: 'active',
  planExpiryDays: 14,
  daysSinceLastSession: 1,
  churnRiskLevel: 'low',
  hasPendingCheckin: true,
  pendingCheckinCount: 1,
  sessionQuota: { totalPackageSessions: 24, completedSessions: 18, remainingSessions: 6 },
  biometrics: { weightKg: 78.5 },
  biopadSync: { sleepAvgHours: 7.5, waterAvgLiters: 3.2, recoveryBattery: 84 },
}

const defaultProps = {
  filteredTrainees: [trainee],
  traineesCount: 1,
  searchQuery: '',
  setSearchQuery: vi.fn(),
  tierFilter: 'all',
  setTierFilter: vi.fn(),
  churnRiskFilter: 'all',
  setChurnRiskFilter: vi.fn(),
  traineeFilter: 'all',
  setTraineeFilter: vi.fn(),
  onOpenIntakeModal: vi.fn(),
  onPunchTraineeSession: vi.fn(),
  onOpenTraineeDossier: vi.fn(),
  onOpenFollowUp: vi.fn(),
}

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = props => act(() => root.render(<TraineesDirectorySection {...defaultProps} {...props} />))

const buttonByText = text =>
  [...container.querySelectorAll('button')].find(b => b.textContent.includes(text))

describe('TraineesDirectorySection card', () => {
  it('drops the BioPad health telemetry from the card', () => {
    render()
    expect(container.textContent).not.toContain('آب')
    expect(container.textContent).not.toContain('خواب')
    expect(container.textContent).not.toContain('ریکاوری')
  })

  it('shows the pending check-in once, as the primary action', () => {
    render()
    const matches = [...container.querySelectorAll('button')].filter(b =>
      b.textContent.includes('بررسی ارزیابی')
    )
    expect(matches).toHaveLength(1)
    expect(container.textContent).not.toContain('پیگیری غیبت')
  })

  it('surfaces absence only for at-risk trainees and follows up with the right context', () => {
    render({
      filteredTrainees: [{ ...trainee, hasPendingCheckin: false, daysSinceLastSession: 10, churnRiskLevel: 'moderate' }],
    })

    expect(container.textContent).toContain('۱۰ روز از آخرین تمرین')
    const followUp = buttonByText('پیگیری')
    expect(followUp).toBeTruthy()
    act(() => followUp.click())
    expect(defaultProps.onOpenFollowUp).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'tr_1' }),
      'at_risk'
    )
  })

  it('keeps stable trainees quiet and punches the session', () => {
    render({ filteredTrainees: [{ ...trainee, hasPendingCheckin: false }] })

    expect(container.textContent).not.toContain('روز از آخرین تمرین')
    const punch = buttonByText('پانچ جلسه')
    expect(punch.textContent).toContain('۶')
    act(() => punch.click())
    expect(defaultProps.onPunchTraineeSession).toHaveBeenCalledWith('tr_1', expect.anything())
  })

  it('never invents a weight for a trainee with no logged weigh-in', () => {
    render({
      filteredTrainees: [{ ...trainee, biometrics: {} }],
    })

    expect(container.textContent).toContain('وزن ثبت نشده')
    expect(container.textContent).not.toContain('۷۵ کیلوگرم')
  })

  it('hides the session quota instead of showing a made-up package', () => {
    render({
      filteredTrainees: [{ ...trainee, sessionQuota: undefined, hasPendingCheckin: false }],
    })

    expect(container.textContent).not.toContain('سهمیه جلسات')
    expect(container.textContent).not.toContain('۱۲')
    expect(buttonByText('پانچ جلسه').textContent).toBe('پانچ جلسه')
  })
})
