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

  it('keeps the filter groups behind one button instead of a wall above the list', () => {
    render()

    expect(buttonByText('فیلترها')).toBeTruthy()
    expect(container.textContent).not.toContain('پایدار')
    expect(container.textContent).not.toContain('ارزیابی معلق')
  })

  it('lifts whoever needs a decision into its own group above the rest', () => {
    render({
      filteredTrainees: [
        {
          ...trainee,
          id: 'tr_calm',
          name: 'آرام شاگرد',
          hasPendingCheckin: false,
          daysSinceLastSession: 1,
          churnRiskLevel: 'low',
          sessionQuota: { totalPackageSessions: 24, completedSessions: 10, remainingSessions: 14 },
        },
        trainee,
      ],
    })

    expect(container.textContent).toContain('نیازمند توجه')
    expect(container.textContent).toContain('بقیه شاگردان')

    const cards = [...container.querySelectorAll('.trainee-card')]
    expect(cards).toHaveLength(2)
    expect(cards[0].textContent).toContain('سهراب مرادی')
    expect(cards[1].textContent).toContain('آرام شاگرد')
  })

  it('stays quiet when nothing needs attention', () => {
    render({ filteredTrainees: [{ ...trainee, hasPendingCheckin: false }] })

    expect(container.textContent).not.toContain('نیازمند توجه')
    expect(container.textContent).not.toContain('بقیه شاگردان')
  })

  it('explains an empty filtered list and offers to clear the filters', () => {
    render({ filteredTrainees: [], traineesCount: 4, tierFilter: 'private' })

    expect(container.textContent).toContain('شاگردی با این فیلترها پیدا نشد')

    act(() => buttonByText('پاک کردن فیلترها').click())
    expect(defaultProps.setSearchQuery).toHaveBeenCalledWith('')
    expect(defaultProps.setTierFilter).toHaveBeenCalledWith('all')
    expect(defaultProps.setChurnRiskFilter).toHaveBeenCalledWith('all')
    expect(defaultProps.setTraineeFilter).toHaveBeenCalledWith('all')
  })

  it('invites the first trainee when the roster is empty for real', () => {
    render({ filteredTrainees: [], traineesCount: 0 })

    expect(container.textContent).toContain('هنوز شاگردی ثبت نشده')
    expect(buttonByText('ثبت اولین شاگرد')).toBeTruthy()
    expect(buttonByText('پاک کردن فیلترها')).toBeFalsy()
  })

  it('opens trainee dossier when clicking the card', () => {
    render()
    const card = container.querySelector('.trainee-card')
    expect(card).toBeTruthy()
    act(() => card.click())
    expect(defaultProps.onOpenTraineeDossier).toHaveBeenCalledWith('tr_1')
  })
})
