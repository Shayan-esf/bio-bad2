// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachOverviewPage from './CoachOverviewPage.jsx'

vi.mock('framer-motion', () => ({
  motion: {
    div: React.forwardRef(({ children, layout, initial, animate, exit, ...rest }, ref) => (
      <div ref={ref} {...rest}>
        {children}
      </div>
    )),
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}))

const mocks = vi.hoisted(() => ({ openSheet: vi.fn() }))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ openSheet: mocks.openSheet }),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const atRisk = {
  id: 'tr_1',
  name: 'سهراب مرادی',
  initials: 'س‌م',
  churnRiskLevel: 'critical',
  daysSinceLastSession: 9,
  hasPendingCheckin: false,
  planStatus: 'active',
  planExpiryDays: 14,
  membershipTier: 'private',
  sessionQuota: { totalPackageSessions: 12, completedSessions: 11, remainingSessions: 1 },
}

const pending = {
  id: 'tr_2',
  name: 'آرمان رستگار',
  initials: 'آ‌ر',
  churnRiskLevel: 'low',
  daysSinceLastSession: 1,
  hasPendingCheckin: true,
  planStatus: 'active',
  planExpiryDays: 20,
  membershipTier: 'semi_private',
  sessionQuota: { totalPackageSessions: 24, completedSessions: 10, remainingSessions: 14 },
}

const steady = {
  id: 'tr_3',
  name: 'نیما راد',
  initials: 'ن‌ر',
  churnRiskLevel: 'low',
  daysSinceLastSession: 0,
  hasPendingCheckin: false,
  planStatus: 'active',
  planExpiryDays: 30,
  membershipTier: 'semi_private',
  sessionQuota: { totalPackageSessions: 20, completedSessions: 5, remainingSessions: 15 },
}

const classes = [
  { id: 'c1', title: 'کراس‌فیت', schedule: 'زوج‌ها ۱۸:۳۰', capacity: 15, booked: 12, totalPlannedSessions: 12, completedSessions: 10 },
  { id: 'c2', title: 'کالیستنیکس', schedule: 'فردها ۱۰:۰۰', capacity: 10, booked: 4, totalPlannedSessions: 12, completedSessions: 4 },
]

const defaultProps = {
  trainees: [atRisk, pending, steady],
  classes,
  pendingRequestsCount: 4,
  onNavigate: vi.fn(),
  onOpenDossier: vi.fn(),
  onOpenFollowUp: vi.fn(),
  onExtendPlan: vi.fn(),
  onAddTrainee: vi.fn(),
  onOpenCheckins: vi.fn(),
  onOpenAtRisk: vi.fn(),
}

let container
let root

beforeEach(() => {
  Object.values(defaultProps).forEach(value => value?.mockClear?.())
  mocks.openSheet.mockClear()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = props => act(() => root.render(<CoachOverviewPage {...defaultProps} {...props} />))

const buttonByText = text =>
  [...container.querySelectorAll('button')].find(b => b.textContent.includes(text))

describe('CoachOverviewPage', () => {
  it('leads with the live urgent count and the nearest action', () => {
    render()

    const hero = container.querySelector('.coach-hero')
    expect(hero.textContent).toContain('۲')
    expect(hero.textContent).toContain('اقدام فوری امروز')
    expect(hero.textContent).toContain('سهراب مرادی')

    act(() => buttonByText('بررسی پرونده').click())
    expect(defaultProps.onOpenDossier).toHaveBeenCalledWith('tr_1')
  })

  it('feeds live numbers into the KPI ribbon', () => {
    render()

    const ribbon = container.querySelector('[aria-label="شاخص‌های زنده پنل مربی"]')
    expect(ribbon.textContent).toContain('شاگردان فعال')
    expect(ribbon.textContent).toContain('در خطر ریزش')
    expect(ribbon.textContent).toContain('۳')
    expect(ribbon.textContent).toContain('۴')
  })

  it('opens a short explanation inside a centered sheet when a KPI is tapped', () => {
    render()

    act(() => buttonByText('در خطر ریزش').click())

    expect(mocks.openSheet).toHaveBeenCalledTimes(1)
    const [renderSheet, options] = mocks.openSheet.mock.calls[0]
    expect(options).toEqual({ kind: 'center' })

    const sheetContainer = document.createElement('div')
    const sheetRoot = createRoot(sheetContainer)
    act(() => sheetRoot.render(renderSheet(() => {})))
    expect(sheetContainer.textContent).toContain('نشانه‌های ریزش')
    expect(sheetContainer.textContent).toContain('مبنای شمارش:')
    act(() => sheetRoot.unmount())
  })

  it('lists the classes and the priority trainees', () => {
    render()

    expect(container.textContent).toContain('کلاس‌های در جریان')
    expect(container.textContent).toContain('کراس‌فیت')
    expect(container.textContent).toContain('شاگردان شاخص')
    expect(container.textContent).toContain('۹ روز بدون تمرین')
  })

  it('wires every shortcut to its action', () => {
    render()

    act(() => buttonByText('ثبت شاگرد').click())
    expect(defaultProps.onAddTrainee).toHaveBeenCalled()

    act(() => buttonByText('بررسی ارزیابی‌ها').click())
    expect(defaultProps.onOpenCheckins).toHaveBeenCalled()

    act(() => buttonByText('پیگیری ریزش').click())
    expect(defaultProps.onOpenAtRisk).toHaveBeenCalled()

    act(() => buttonByText('بانک برنامه تمرینی').click())
    expect(defaultProps.onNavigate).toHaveBeenCalledWith('workout_bank')

    act(() => buttonByText('بانک رژیم').click())
    expect(defaultProps.onNavigate).toHaveBeenCalledWith('diet_bank')

    act(() => buttonByText('بانک مکمل').click())
    expect(defaultProps.onNavigate).toHaveBeenCalledWith('supplement_bank')

    act(() => buttonByText('پکیج ۳۶۰ و مقایسه').click())
    expect(defaultProps.onNavigate).toHaveBeenCalledWith('bundles_compare')
  })

  it('stays calm when there is nothing to do and offers first steps', () => {
    render({ trainees: [], classes: [], pendingRequestsCount: 0 })

    expect(container.textContent).toContain('مورد فوری‌ای وجود ندارد')
    expect(container.textContent).toContain('ثبت اولین شاگرد')
    expect(container.textContent).toContain('ثبت اولین کلاس')
    expect(container.textContent).not.toContain('NaN')
  })
})
