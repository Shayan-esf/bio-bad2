// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { api } from '@shared/api/api.js'
import SolarBusinessPanel from './SolarBusinessPanel.jsx'

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(async () => ({ ok: true })),
}))

const metrics = {
  revenue: 1200000,
  packagesSold: 2,
  sessionsCompleted: 9,
  avgPerSession: 133333,
  occupancyPct: 42,
  cancelRatePct: 5,
  topTrainees: [{ traineeId: 't1', name: 'سهراب مرادی', revenue: 900000, packages: 1 }],
  byPackage: [{ packageId: 'pro', label: 'پکیج ۱۲ جلسه', count: 1, revenue: 900000 }],
  clientHealth: [
    { traineeId: 't2', name: 'نیلوفر کریمی', lowOnSessions: true, remaining: 1, lapsed: true, quietDays: 90 },
    { traineeId: 't3', name: 'آرش رضایی', lowOnSessions: false, remaining: 6, lapsed: false, quietDays: 3 },
  ],
}

let host, root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  api.mockReset()
  api.mockResolvedValue({ ok: true, metrics })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const render = async () =>
  act(async () => {
    root.render(<SolarBusinessPanel coachId="c1" trainees={[{ id: 't1', name: 'سهراب مرادی' }]} toast={vi.fn()} />)
  })

describe('SolarBusinessPanel', () => {
  it('loads the monthly business report for the coach', async () => {
    await render()
    expect(api).toHaveBeenCalledWith(expect.stringContaining('/api/coach/solar/business?coachId=c1'))
    expect(host.textContent).toContain('درآمد ماه')
    expect(host.textContent).toContain('سهراب مرادی')
    expect(host.textContent).toContain('پکیج ۱۲ جلسه')
  })

  it('surfaces the clients that need follow-up', async () => {
    await render()
    expect(host.textContent).toContain('نیلوفر کریمی')
    expect(host.textContent).toContain('روز بیمراجعه')
    expect(host.textContent).toContain('سهمیه رو به پایان')
    expect(host.textContent).not.toContain('آرش رضایی')
  })

  it('steps to the previous month', async () => {
    await render()
    const prev = Array.from(host.querySelectorAll('button')).find(b => b.getAttribute('aria-label') === 'ماه قبل')
    await act(async () => {
      prev.click()
    })
    expect(api).toHaveBeenCalledTimes(2)
  })
})
