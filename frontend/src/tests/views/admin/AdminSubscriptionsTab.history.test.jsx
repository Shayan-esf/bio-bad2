// @vitest-environment happy-dom
// QA: the history sub-tab read `activeCount` / `totalRevenue` from nowhere, so opening it threw
// "ReferenceError: activeCount is not defined" and the admin console's ErrorBoundary swallowed the
// whole tab. This mount test is the regression guard the linter could not provide.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminSubscriptionsTab from '../../../views/admin/tabs/AdminSubscriptionsTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ answers: {} }))

vi.mock('../../../shared/api/api.js', () => ({
  api: path => {
    const key = String(path).split('?')[0]
    return key in mocks.answers ? Promise.resolve(mocks.answers[key]) : Promise.reject(new Error('not found'))
  },
}))
vi.mock('../../../store/core/useStore.js', () => {
  // Zustand returns the same object until the store changes; a fresh S per selector call would
  // re-run every effect that lists it as a dependency.
  const S = {}
  const update = fn => {
    if (typeof fn === 'function') fn({})
  }
  const snap = () => ({ S, update })
  const useStore = selector => (selector ? selector(snap()) : snap())
  useStore.getState = snap
  return { useStore }
})
vi.mock('../../../store/ui/useUI.js', () => {
  const toast = () => {}
  const snap = () => ({ toast })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))

const HISTORY = [
  {
    id: 'sub_1',
    coachName: 'استاد علی امینی',
    traineeName: 'امیرحسین رضایی',
    traineePhone: '۰۹۱۲۴۴۵۵۶۶۷',
    packageName: 'پکیج ماهانه برنامه تمرینی و تغذیه',
    originalPrice: 1400000,
    discount: 200000,
    finalPrice: 1200000,
    status: 'approved',
    startDate: '2026-11-01',
    endDate: '2026-12-01',
    createdAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'sub_2',
    coachName: 'سارا احمدی',
    traineeName: 'مریم صادقی',
    packageName: 'کوچینگ VIP تمام‌عیار بیوپاد',
    originalPrice: 2400000,
    discount: 0,
    finalPrice: 2400000,
    status: 'pending',
    startDate: '2026-10-20',
    endDate: '—',
    createdAt: '2026-10-20T10:00:00.000Z',
  },
  {
    id: 'sub_3',
    coachName: 'رضا کمالی',
    traineeName: 'پویا مرادی',
    packageName: 'جلسه تمرینی خصوصی',
    originalPrice: 450000,
    discount: 0,
    finalPrice: 450000,
    status: 'rejected',
    startDate: '2026-09-10',
    endDate: '—',
    createdAt: '2026-09-10T10:00:00.000Z',
  },
  {
    id: 'sub_4',
    coachName: 'استاد علی امینی',
    traineeName: 'مهرداد کاظمی',
    packageName: 'پکیج ماهانه هایپرتروفی پیشرفته',
    originalPrice: 1400000,
    discount: 0,
    finalPrice: 1400000,
    status: 'cancelled',
    startDate: '2026-09-05',
    endDate: '—',
    createdAt: '2026-09-05T10:00:00.000Z',
  },
]

let host
let root

beforeEach(() => {
  document.body.innerHTML = ''
  mocks.answers = {
    '/api/admin/subscription-receipts': { receipts: [] },
    '/api/admin/subscriptions': { config: null },
    '/api/admin/subscriptions/history': { history: HISTORY },
  }
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 0)))

async function openHistoryTab() {
  act(() => root.render(<AdminSubscriptionsTab />))
  await settle()

  const chip = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('تاریخچه اشتراک‌ها'))
  expect(chip).toBeDefined()
  act(() => chip.click())
  await settle()
}

describe('AdminSubscriptionsTab history', () => {
  it('renders the KPI summary and rows without a ReferenceError', async () => {
    await openHistoryTab()

    // KPI cards: 4 rows, 1 approved, and only the approved row's 1,200,000 counts as turnover.
    expect(host.textContent).toContain('۴ اشتراک')
    expect(host.textContent).toContain('۱ فعال')
    expect(host.textContent).toContain('۱٬۲۰۰٬۰۰۰ تومان')

    // Filter chips derive from the same summary.
    expect(host.textContent).toContain('فعال (۱)')
    expect(host.textContent).toContain('در انتظار (۱)')
    expect(host.textContent).toContain('منقضی یا لغو شده (۲)')

    // Every row renders, with a status label that matches what the API actually wrote.
    expect(host.textContent).toContain('امیرحسین رضایی')
    expect(host.textContent).toContain('مریم صادقی')
    expect(host.textContent).toContain('پویا مرادی')
    expect(host.textContent).toContain('مهرداد کاظمی')
    expect(host.textContent).toContain('اشتراک فعال')
    expect(host.textContent).toContain('در انتظار تایید')
    expect(host.textContent).toContain('رد شده')
    expect(host.textContent).toContain('لغو شده')
  })

  it('filters to closed rows and keeps their counts in sync', async () => {
    await openHistoryTab()

    const closedChip = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('منقضی یا لغو شده'))
    act(() => closedChip.click())
    await settle()

    expect(host.textContent).toContain('پویا مرادی')
    expect(host.textContent).toContain('مهرداد کاظمی')
    expect(host.textContent).not.toContain('امیرحسین رضایی')
    expect(host.textContent).not.toContain('مریم صادقی')
  })
})
