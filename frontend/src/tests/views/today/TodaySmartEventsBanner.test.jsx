// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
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

// The detector compares against the real today, so history has to be described in days rather
// than fixed dates — otherwise a case written today fails next week.
const daysAgo = n => {
  const d = new Date(Date.now() - n * 24 * 60 * 60 * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const inactiveTrainingHistory = {
  workouts: [{ d: daysAgo(4) }],
  bodyweight: [{ d: daysAgo(1), w: 75 }], // a recent weigh-in keeps the weight reminder away
}

let host, root
beforeAll(async () => {
  // The banner writes its labels in the chosen language, and the storage the boot-time language
  // comes from is cleared between cases — so the cases name the language they read.
  await setLang('fa')
})
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mockNavigate.mockClear()
  mockBwSheet.mockClear()
  sessionStorage.clear()
  // Only the silence keys are touched, not the whole storage: the boot-time language the store
  // seeds itself with lives there, and the labels these cases read depend on it. The silence is
  // disarmed so the cases below read the reminders themselves — it has its own cases at the end.
  localStorage.setItem('biopod_reminders_quiet_owner', localStorage.getItem('gym_owner') || '')
  localStorage.setItem('biopod_reminders_quiet_until', '0')
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('TodaySmartEventsBanner', () => {
  it('opens bwSheet when weight log button ("ثبت وزن") is clicked', async () => {
    // Two workouts and no weigh-in -> triggers weight_initial ("ثبت وزن"). The last session sits
    // two days back so the streak and inactivity reminders stay out of this one's way.
    const S = {
      workouts: [{ d: daysAgo(10) }, { d: daysAgo(2) }],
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
    const S = inactiveTrainingHistory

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

  const renderBanner = async () => {
    await act(async () => {
      root.render(
        <TodaySmartEventsBanner S={inactiveTrainingHistory} todayRoutines={[]} doneToday={null} todayName="" />
      )
    })
  }

  it('says nothing on the day this copy was signed into', async () => {
    localStorage.setItem('gym_owner', 'usr_new')
    await renderBanner()

    expect(host.textContent).toBe('')
    // The grace is spent, so a reload of the same session does not re-arm it
    const until = Number(localStorage.getItem('biopod_reminders_quiet_until'))
    expect(until).toBeGreaterThan(Date.now())
    expect(localStorage.getItem('biopod_reminders_quiet_owner')).toBe('usr_new')

    await act(async () => root.unmount())
    root = createRoot(host)
    await renderBanner()
    expect(host.textContent).toBe('')
    expect(Number(localStorage.getItem('biopod_reminders_quiet_until'))).toBe(until)
  })

  it('brings the reminders back once the quiet day is spent', async () => {
    localStorage.setItem('gym_owner', 'usr_new')
    localStorage.setItem('biopod_reminders_quiet_owner', 'usr_new')
    localStorage.setItem('biopod_reminders_quiet_until', String(Date.now() - 1000))
    await renderBanner()

    const planBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('انتخاب تمرین'))
    expect(planBtn).toBeTruthy()
  })
})
