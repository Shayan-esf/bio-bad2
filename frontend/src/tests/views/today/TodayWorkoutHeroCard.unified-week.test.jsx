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

const noteState = { dayNotes: {} }
vi.mock('@store/core/useStore.js', () => ({
  useStore: select => select({ S: noteState, update: change => change(noteState) }),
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
import { detectMusclesFromTitle, pickFocusRegions } from '../../../domains/today/features/workout-hero/components/WorkoutHeroArtwork.jsx'
import { RestReasonSheet } from '../../../domains/today/features/workout-hero/components/RestReasonSheet.jsx'
import { dayOverrideSheet } from '../../../app/sheets.jsx'

let host, root
beforeAll(async () => {
  await setLang('fa')
})
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  noteState.dayNotes = {}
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
  it('keeps the planned workout compact and shows set progress only during the session', () => {
    const routine = {
      id: 'legs',
      name: 'Leg day',
      ex: [{ id: 'planned-squat', name: 'Squat', sets: 3 }],
    }
    const state = { unit: 'kg', workouts: [], routines: [routine], week: {}, dayPlan: {} }
    const onToday = vi.fn()
    const renderCard = S => root.render(
      <TodayWorkoutHeroCard S={S} todayRoutines={[routine]} routine={routine} todayName={routine.name} onToday={onToday} />
    )

    act(() => renderCard(state))
    expect(host.querySelector('.workout-hero > .card-decor[aria-hidden="true"] svg')).not.toBeNull()
    expect(host.querySelectorAll('.workout-hero-metric')).toHaveLength(2)
    expect(host.querySelector('.workout-hero-metric').textContent).toContain('۱ حرکت')
    expect(host.querySelector('button.workout-hero-metric, .workout-hero button[aria-expanded], .workout-hero .bodymap')).toBeNull()
    expect(host.querySelector('progress')).toBeNull()
    const start = [...host.querySelectorAll('button')].find(button => button.textContent === 'شروع تمرین')
    act(() => start.click())
    expect(onToday).toHaveBeenCalledOnce()

    act(() => renderCard({
      ...state,
      active: {
        name: 'Upper body',
        entries: [
          { id: 'logged-press', sets: [{ done: true }] },
          { id: 'planned-squat', sets: [{ done: false }] },
        ],
      },
    }))
    expect(host.querySelectorAll('.workout-hero-metric')).toHaveLength(1)
    expect(host.querySelector('progress').getAttribute('value')).toBe('1')
    expect(host.querySelector('progress').getAttribute('max')).toBe('2')
  })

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
    expect(host.textContent).toContain('روز استراحت')

    // Click the 5th day button (index 4 -> nextDayIso)
    const strip = host.querySelector('[role="group"][aria-label="روزهای این هفته"]')
    const dayButtons = strip.querySelectorAll('button')
    act(() => {
      dayButtons[4].click()
    })

    expect(host.textContent).toContain('پرس سینه و سرشانه')
    expect(host.textContent).toContain('مشاهده برنامه تمرینی')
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
          frozenDays={[isoOf(new Date(wkStart.getTime() + 86400000))]}
          plannedPerWeek={3}
          doneThisWeek={0}
          weekGoalPct={0}
        />
      )
    })

    expect(host.querySelector('[data-state="frozen"] img')).not.toBeNull()
    expect(host.textContent).toContain('دلیل استراحت: سفر')
    expect(host.querySelector('[aria-current="date"] [data-state="travel"] img')).not.toBeNull()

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

  it('saves the illustrated travel reason for the selected date', () => {
    const today = todayISO()
    const close = vi.fn()
    act(() => root.render(<RestReasonSheet iso={today} close={close} />))
    const travel = [...host.querySelectorAll('button')].find(button => button.textContent.includes('سفر'))
    expect(travel.querySelector('img[src$="/travel.webp"]')).not.toBeNull()
    act(() => travel.click())
    expect(noteState.dayNotes[today].tag).toBe('travel')
    expect(close).toHaveBeenCalledOnce()
  })

  it('RestReasonSheet lets user swap the day with another workout', () => {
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

  it('uses the same completion mark for off-routine workouts while preserving their accessible label', () => {
    const wkStart = buildWeekStartContainingToday()
    const mon = new Date(wkStart)
    const tue = new Date(wkStart)
    tue.setDate(wkStart.getDate() + 1)
    const monIso = isoOf(mon)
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
    expect(dayButtons[0].getAttribute('aria-label')).toContain('جایگزین / خارج از روتین')
    expect(dayButtons[0].querySelector('[data-state="done"] img')).not.toBeNull()
    expect(dayButtons[1].getAttribute('aria-label')).not.toContain('جایگزین‌شده')
    expect(dayButtons[1].querySelector('[data-state="done"]')).toBeNull()
  })

  it('picks distinct zoomed regions for legs+abs and shoulders+biceps, and 1 region for >5/wk specialists', () => {
    const legsAndAbs = { quadriceps: 12, hamstring: 8, gluteal: 9, calves: 6, abs: 3 }
    const legsTitle = detectMusclesFromTitle('روز چهارم: عضلات پا، شکم و هوازی')
    const pickedLegsAbs = pickFocusRegions(legsAndAbs, 2, legsTitle)
    expect(pickedLegsAbs.map(r => r.region)).toEqual(['legs', 'core'])
    expect(pickedLegsAbs[0].highlight).toEqual(['quadriceps', 'hamstring', 'gluteal', 'calves'])
    expect(pickedLegsAbs[1].highlight).toEqual(['abs'])

    const shoulderAndBiceps = { deltoids: 30, biceps: 6 }
    const armTitle = detectMusclesFromTitle('جایگزین سرشانه، جلو بازو')
    const pickedArms = pickFocusRegions(shoulderAndBiceps, 2, armTitle)
    expect(pickedArms.map(r => r.region)).toEqual(['shoulders', 'biceps'])

    expect(pickFocusRegions(legsAndAbs, 1, legsTitle).map(r => r.region)).toEqual(['legs'])
  })

  it('shows session number eyebrow and trims trailing cardio from the hero title', () => {
    const routine = { id: 'r-legs', name: 'روز چهارم: عضلات پا، شکم و هوازی', ex: [{ id: 'ex1', sets: 3 }] }
    act(() => {
      root.render(
        <TodayWorkoutHeroCard
          S={{ unit: 'kg', workouts: [], routines: [routine], week: {}, dayPlan: {} }}
          todayRoutines={[routine]}
          routine={routine}
          todayName={routine.name}
          onToday={vi.fn()}
        />
      )
    })
    const heading = host.querySelector('.workout-hero h3')
    expect(heading.textContent).toBe('عضلات پا، شکم')
    expect(host.textContent).toContain('جلسه چهارم')
  })
})
