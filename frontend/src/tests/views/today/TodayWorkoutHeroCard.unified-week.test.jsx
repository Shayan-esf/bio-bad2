// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { isoOf, todayISO } from '@shared/lib/i18n/format.js'

const openSheetMock = vi.fn()
const toastMock = vi.fn()

vi.mock('../../../app/sheets.jsx', () => ({
  workoutDetailSheet: vi.fn(),
  dayOverrideSheet: vi.fn(),
  exerciseDetailSheet: vi.fn(),
  logPastWorkoutSheet: vi.fn(),
}))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: {
    getState: () => ({
      openSheet: openSheetMock,
      toast: toastMock,
    }),
  },
}))

import TodayWorkoutHeroCard from '../../../domains/today/features/workout-hero/TodayWorkoutHeroCard.jsx'
import { RestReasonSheet } from '../../../domains/today/features/workout-hero/components/RestReasonSheet.jsx'
import { dayOverrideSheet } from '../../../app/sheets.jsx'

let host, root
beforeAll(async () => {
  await setLang('fa')
})
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  openSheetMock.mockClear()
  toastMock.mockClear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

function buildWeekStartContainingToday() {
  const now = new Date(todayISO() + 'T12:00:00')
  const start = new Date(now)
  start.setDate(now.getDate() - 2)
  return start
}

describe('TodayWorkoutHeroCard — unified two-part week strip & rest reasons', () => {
  it('renders 7 days of this week with no past/next week navigation arrows', () => {
    const wkStart = buildWeekStartContainingToday()
    act(() => {
      root.render(
        <TodayWorkoutHeroCard
          S={{ unit: 'kg', workouts: [], routines: [], week: {}, dayPlan: {}, dayNotes: {} }}
          nav={vi.fn()}
          todayRoutines={[]}
          routine={null}
          todayName=""
          doneToday={null}
          onToday={vi.fn()}
          wkStart={wkStart}
          doneDays={new Set()}
          frozenDays={[]}
          plannedPerWeek={4}
          doneThisWeek={1}
          weekGoalPct={25}
        />
      )
    })

    const strip = host.querySelector('[role="group"][aria-label="روزهای این هفته"]')
    expect(strip).not.toBeNull()
    const dayButtons = strip.querySelectorAll('button')
    expect(dayButtons.length).toBe(7)
    expect(host.textContent).toContain('این هفته')
    expect(host.textContent).not.toContain('هفته قبل')
    expect(host.textContent).not.toContain('هفته بعد')
  })

  it('switches hero details when selecting another day in the strip', () => {
    const wkStart = buildWeekStartContainingToday()
    const nextDay = new Date(wkStart)
    nextDay.setDate(wkStart.getDate() + 4)
    const nextDayIso = isoOf(nextDay)
    const nextRoutine = {
      id: 'r-push',
      name: 'پرس سینه و سرشانه',
      ex: [{ id: 'ex1', sets: 3, reps: '10' }],
    }

    act(() => {
      root.render(
        <TodayWorkoutHeroCard
          S={{
            unit: 'kg',
            workouts: [],
            routines: [nextRoutine],
            week: {},
            dayPlan: { [nextDayIso]: 'r-push' },
            dayNotes: {},
          }}
          nav={vi.fn()}
          todayRoutines={[]}
          routine={null}
          todayName=""
          doneToday={null}
          onToday={vi.fn()}
          wkStart={wkStart}
          doneDays={new Set()}
          frozenDays={[]}
          plannedPerWeek={3}
          doneThisWeek={0}
          weekGoalPct={0}
        />
      )
    })

    // Initially on today (rest day)
    expect(host.textContent).toContain('روز استراحت و ریکاوری')

    // Click the 5th day button (index 4 -> nextDayIso)
    const strip = host.querySelector('[role="group"][aria-label="روزهای این هفته"]')
    const dayButtons = strip.querySelectorAll('button')
    act(() => {
      dayButtons[4].click()
    })

    expect(host.textContent).toContain('پرس سینه و سرشانه')
    expect(host.textContent).toContain('مشاهده جزئیات برنامه')
  })

  it('displays rest reason selector and reflects saved rest reason in hero & strip', () => {
    const wkStart = buildWeekStartContainingToday()
    const today = todayISO()

    act(() => {
      root.render(
        <TodayWorkoutHeroCard
          S={{
            unit: 'kg',
            workouts: [],
            routines: [],
            week: {},
            dayPlan: {},
            dayNotes: {
              [today]: { tag: 'travel', _ts: Date.now() },
            },
          }}
          nav={vi.fn()}
          todayRoutines={[]}
          routine={null}
          todayName=""
          doneToday={null}
          onToday={vi.fn()}
          wkStart={wkStart}
          doneDays={new Set()}
          frozenDays={[]}
          plannedPerWeek={3}
          doneThisWeek={0}
          weekGoalPct={0}
        />
      )
    })

    expect(host.textContent).toContain('دلیل استراحت: سفر')
    expect(host.querySelector('[data-icon="plane"]')).not.toBeNull()

    // Clicking a rest day directly in the week strip opens the bottom rest-reason modal
    const strip = host.querySelector('[role="group"][aria-label="روزهای این هفته"]')
    const dayButtons = strip.querySelectorAll('button')
    act(() => {
      dayButtons[0].click()
    })
    expect(openSheetMock).toHaveBeenCalledTimes(1)

    const reasonBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('انتخاب دلیل استراحت'))
    expect(reasonBtn).toBeTruthy()
    act(() => {
      reasonBtn.click()
    })
    expect(openSheetMock).toHaveBeenCalledTimes(2)
  })

  it('RestReasonSheet lets user pick a reason or swap the day with another workout', () => {
    const closeMock = vi.fn()
    dayOverrideSheet.mockClear()
    const today = todayISO()

    act(() => {
      root.render(<RestReasonSheet iso={today} close={closeMock} />)
    })

    expect(host.textContent).toContain('بیماری')
    expect(host.textContent).toContain('سفر')
    expect(host.textContent).toContain('آسیب‌دیدگی')
    expect(host.textContent).toContain('استراحت')

    const swapBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('جایگزینی با برنامه تمرینی روز دیگر')
    )
    expect(swapBtn).toBeTruthy()
    act(() => {
      swapBtn.click()
    })

    expect(closeMock).toHaveBeenCalledTimes(1)
    expect(dayOverrideSheet).toHaveBeenCalledWith(today)
  })

  it('marks substituted / off-routine completed days in purple so they stand out from regular routine days', () => {
    const wkStart = buildWeekStartContainingToday()
    const mon = new Date(wkStart)
    const tue = new Date(wkStart)
    tue.setDate(wkStart.getDate() + 1)
    const monIso = isoOf(mon)
    const tueIso = isoOf(tue)
    const pullRoutine = { id: 'r-pull', name: 'روز دوم: زیربغل', ex: [{ id: 'ex1', sets: 3, reps: '10' }] }

    act(() => {
      root.render(
        <TodayWorkoutHeroCard
          S={{
            unit: 'kg',
            routines: [pullRoutine],
            week: { [tue.getDay()]: ['r-pull'] },
            dayPlan: {},
            dayNotes: {},
            workouts: [
              { id: 'w-sub', d: monIso, routineId: 'r-pull', routineIds: ['r-pull'], name: 'روز دوم: زیربغل', vol: 500 },
            ],
          }}
          nav={vi.fn()}
          todayRoutines={[]}
          routine={null}
          todayName=""
          doneToday={null}
          onToday={vi.fn()}
          wkStart={wkStart}
          doneDays={new Set([monIso])}
          frozenDays={[]}
          plannedPerWeek={4}
          doneThisWeek={1}
          weekGoalPct={25}
        />
      )
    })

    const strip = host.querySelector('[role="group"][aria-label="روزهای این هفته"]')
    const dayButtons = strip.querySelectorAll('button')
    // Monday (index 0) was off-routine / substituted source -> purple
    expect(dayButtons[0].getAttribute('aria-label')).toContain('جایگزین / خارج از روتین')
    expect(dayButtons[0].innerHTML).toContain('bg-purple-600')
    // Tuesday (index 1) had Pull scheduled and performed on Monday -> NOT purple substituted state
    expect(dayButtons[1].getAttribute('aria-label')).not.toContain('جایگزین‌شده')
    expect(dayButtons[1].innerHTML).not.toContain('bg-purple-500/18')
  })
})
