// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminTraineesTab from '../../../views/admin/tabs/AdminTraineesTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn(path => {
    if (path === '/api/admin/coaches') return Promise.resolve({ coaches: [{ id: 'c1', name: 'استاد علوی' }] })
    if (path === '/api/admin/trainees') {
      return Promise.resolve({
        trainees: [
          {
            id: 'tr_test_1',
            name: 'سهراب مرادی',
            phone: '09120000000',
            membershipTier: 'private',
            planStatus: 'needs_renewal',
            planExpiryDays: 4,
            currentPlanName: 'دوره هایپرتروفی',
            split: 'PPL',
            daysPerWeek: 4,
            complianceRate: 92,
            hasPendingCheckin: true,
          },
        ],
      })
    }
    return Promise.resolve({})
  }),
}))

vi.mock('../../../store/ui/useUI.js', () => ({
  useUI: selector => (selector ? selector({ toast: vi.fn() }) : { toast: vi.fn() }),
}))

vi.mock('../../../store/core/useStore.js', () => ({
  useStore: {
    getState: () => ({ S: { trainer: { trainees: [] } }, update: vi.fn() }),
  },
}))

describe('AdminTraineesTab', () => {
  let host
  let root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders title, KPI stats and trainees table', async () => {
    await act(async () => {
      root.render(<AdminTraineesTab />)
    })

    // Settle async api call
    await act(async () => {
      await new Promise(r => setTimeout(r, 10))
    })

    const text = host.textContent
    expect(text).toContain('مدیریت و پایش برنامه‌های شاگردان')
    expect(text).toContain('سهراب مرادی')
    expect(text).toContain('دوره هایپرتروفی')
    expect(text).toContain('به‌روزرسانی برنامه')
    expect(text).toContain('مقایسه')
    expect(text).toContain('پرونده')
  })
})
