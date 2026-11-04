// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import TodaySmartEventsBanner from '../../../domains/today/features/smart-events/TodaySmartEventsBanner.jsx'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

const mockBwSheet = vi.fn()
vi.mock('@app/sheets.jsx', () => ({
  bwSheet: () => mockBwSheet(),
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn().mockResolvedValue({ rules: [] }),
}))

let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mockNavigate.mockClear()
  mockBwSheet.mockClear()
  sessionStorage.clear()
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('TodaySmartEventsBanner', () => {
  it('opens bwSheet when weight log button ("ثبت وزن") is clicked', async () => {
    // S with 2 workouts and no bodyweight -> triggers weight_initial ("ثبت وزن")
    const S = {
      workouts: [{ d: '2026-10-10' }, { d: '2026-10-12' }],
      bodyweight: [],
    }

    await act(async () => {
      root.render(
        <TodaySmartEventsBanner
          S={S}
          todayRoutines={[]}
          doneToday={null}
          todayName=""
        />
      )
    })

    const buttons = [...host.querySelectorAll('button')]
    const weightBtn = buttons.find(b => b.textContent.includes('ثبت وزن'))
    expect(weightBtn).toBeTruthy()

    await act(async () => {
      weightBtn.click()
    })

    expect(mockBwSheet).toHaveBeenCalledTimes(1)
  })

  it('routes properly when route-based smart event is clicked', async () => {
    // S with 4 days since last workout -> triggers inactivity_reengagement (/plan)
    const S = {
      workouts: [{ d: '2026-10-01' }],
      bodyweight: [{ d: '2026-10-18', w: 75 }], // current weight so no weight alert
    }

    await act(async () => {
      root.render(
        <TodaySmartEventsBanner
          S={S}
          todayRoutines={[]}
          doneToday={null}
          todayName=""
        />
      )
    })

    const buttons = [...host.querySelectorAll('button')]
    const planBtn = buttons.find(b => b.textContent.includes('انتخاب تمرین'))
    expect(planBtn).toBeTruthy()

    await act(async () => {
      planBtn.click()
    })

    expect(mockNavigate).toHaveBeenCalledWith('/plan')
  })
})
