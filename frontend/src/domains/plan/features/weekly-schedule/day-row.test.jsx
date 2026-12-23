// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import WeeklyScheduleSection from './WeeklyScheduleSection.jsx'
import { todayISO, startOfWeek, weekDayOffset, isoOf, SATURDAY } from '@shared/lib/i18n/format.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('@app/sheets.jsx', () => ({
  dayAssignSheet: vi.fn(),
  menuSheet: vi.fn(),
  confirmSheet: vi.fn(),
  workoutDetailSheet: vi.fn(),
}))

vi.mock('../../components/RoutinePreviewDrawer.jsx', () => ({
  default: () => <div data-testid="routine-preview" />,
}))

vi.mock('@shared/lib/i18n/i18n.js', async importOriginal => {
  const actual = await importOriginal()
  return {
    ...actual,
    t: (k, ...args) => {
      let out = k
      args.forEach((a, i) => { out = out.replace(`{${i}}`, String(a)) })
      return out
    },
    tn: (one, many, n) => (n === 1 ? one : many).replace('{0}', String(n)),
    baseLang: () => 'en',
    getLang: () => 'en',
  }
})

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

function isoForWeekday(wd) {
  const ws = startOfWeek(todayISO(), 1) // Monday start for English test
  const d = new Date(ws)
  d.setDate(ws.getDate() + weekDayOffset(wd, 1))
  return isoOf(d)
}

describe('WeeklyScheduleSection — semantic day card colors', () => {
  it('assigns distinct semantic data-status values for completed, bonus, substituted, missed, today, upcoming, and rest', () => {
    const today = todayISO()
    const todayWd = new Date(today + 'T12:00:00').getDay()

    // Pick a past day, a future day, and another day in the same week
    const allWds = [1, 2, 3, 4, 5, 6, 0]
    const pastWd = allWds.find(wd => isoForWeekday(wd) < today)
    const pastWd2 = allWds.find(wd => wd !== pastWd && isoForWeekday(wd) < today)
    const futureWd = allWds.find(wd => isoForWeekday(wd) > today)
    const futureWd2 = allWds.find(wd => wd !== futureWd && isoForWeekday(wd) > today)

    const routines = [
      { id: 'r-done', name: 'Push', ex: [] },
      { id: 'r-missed', name: 'Pull', ex: [] },
      { id: 'r-sub', name: 'Legs', ex: [] },
      { id: 'r-today', name: 'Cardio', ex: [] },
      { id: 'r-future', name: 'Upper', ex: [] },
      { id: 'r-bonus', name: 'Abs', ex: [] },
    ]

    const week = {}
    const workouts = []

    if (pastWd !== undefined) {
      week[pastWd] = ['r-missed'] // missed past day
    }
    if (pastWd2 !== undefined) {
      week[pastWd2] = ['r-done'] // completed past day
      workouts.push({ id: 'w-done', d: isoForWeekday(pastWd2), routineId: 'r-done', routineIds: ['r-done'], entries: [] })
    }
    week[todayWd] = ['r-today'] // today pending
    if (futureWd !== undefined) {
      week[futureWd] = ['r-future'] // upcoming
    }

    // Bonus workout on an unplanned day (or if no spare day, test with another state)
    const usedWds = new Set([pastWd, pastWd2, todayWd, futureWd].filter(x => x !== undefined))
    const bonusWd = allWds.find(wd => !usedWds.has(wd))
    if (bonusWd !== undefined) {
      workouts.push({ id: 'w-bonus', d: isoForWeekday(bonusWd), routineId: 'r-bonus', routineIds: ['r-bonus'], entries: [] })
    }

    const S = {
      unit: 'kg',
      weekStart: 1,
      routines,
      week,
      workouts,
      dayPlan: {},
    }

    act(() => {
      root.render(<WeeklyScheduleSection S={S} update={vi.fn()} nav={vi.fn()} mode="week" />)
    })

    const card = wd => host.querySelector(`.plan-day[data-day="${wd}"]`)

    if (pastWd !== undefined) {
      expect(card(pastWd).getAttribute('data-status')).toBe('missed')
      expect(card(pastWd).innerHTML).toContain('from-slate-500')
    }
    if (pastWd2 !== undefined) {
      expect(card(pastWd2).getAttribute('data-status')).toBe('completed')
      expect(card(pastWd2).innerHTML).toContain('from-emerald-500')
    }
    expect(card(todayWd).getAttribute('data-status')).toBe('today')
    expect(card(todayWd).innerHTML).toContain('from-amber-500')

    if (futureWd !== undefined) {
      expect(card(futureWd).getAttribute('data-status')).toBe('upcoming')
      expect(card(futureWd).innerHTML).toContain('from-blue-500')
    }
    if (bonusWd !== undefined) {
      expect(card(bonusWd).getAttribute('data-status')).toBe('bonus')
      expect(card(bonusWd).innerHTML).toContain('from-cyan-500')
    }
  })

  it('assigns substituted status (purple) only to the planned target day when its routine is completed on another day', () => {
    const routines = [{ id: 'r-sub', name: 'Legs', ex: [] }]
    const S = {
      unit: 'kg',
      weekStart: 1,
      routines,
      week: { 2: ['r-sub'] }, // planned Tuesday
      workouts: [
        { id: 'w-sub', d: isoForWeekday(1), routineId: 'r-sub', routineIds: ['r-sub'], entries: [] }, // done Monday
      ],
      dayPlan: {},
    }

    act(() => {
      root.render(<WeeklyScheduleSection S={S} update={vi.fn()} nav={vi.fn()} mode="week" />)
    })

    const mon = host.querySelector('.plan-day[data-day="1"]')
    const tue = host.querySelector('.plan-day[data-day="2"]')
    expect(tue.getAttribute('data-status')).toBe('substituted')
    expect(tue.innerHTML).toContain('data-tone="purple"')
    expect(tue.textContent).toContain('Replaced on')
    expect(mon.getAttribute('data-status')).not.toBe('substituted')
    expect(mon.innerHTML).not.toContain('from-purple-600')
  })
})
