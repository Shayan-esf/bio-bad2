// @vitest-environment happy-dom
// The weekday rows mark a day done only from that week's own workouts. A session with the same
// routine on the same weekday in an earlier week used to keep the row green forever.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { dayRow } from '../../../domains/plan/features/weekly-schedule/day-row.jsx'
import { todayISO, startOfWeek, weekDayOffset, isoOf, SATURDAY } from '../../../shared/lib/i18n/format.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const TUESDAY = 2
const weekStart = startOfWeek(todayISO(), SATURDAY)
const isoOfWeekday = offset => {
  const d = new Date(weekStart)
  d.setDate(weekStart.getDate() + offset)
  return isoOf(d)
}
const dayIso = isoOfWeekday(weekDayOffset(TUESDAY, SATURDAY))

const routine = { id: 'r4', name: 'روز چهارم: پا', emoji: null, ex: [] }

const scope = S => ({
  S,
  checkCardio: () => false,
  checkWarmup: () => false,
  expandedDays: {},
  handlePointerDown: () => {},
  handlePointerMove: () => {},
  handlePointerUp: () => {},
  isFa: true,
  isLongPressRef: { current: false },
  nav: () => {},
  routineMuscles: () => [],
  squircleColor: () => 'purple',
  toggleDay: () => {},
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

const mount = workouts => act(() => root.render(
  <div>{dayRow(TUESDAY, [routine], scope({ workouts, routines: [routine], week: { 2: ['r4'] }, dayPlan: {} }))}</div>
))

describe('Plan — a weekday row resets with the week', () => {
  it('is not done from a workout of the same weekday in an earlier week', () => {
    mount([{ id: 'old', d: isoOfWeekday(weekDayOffset(TUESDAY, SATURDAY) - 7), routineIds: ['r4'], entries: [] }])
    expect(host.textContent).not.toMatch(/تکمیل شد|Completed/)
  })

  it('is done from this week’s workout', () => {
    mount([{ id: 'now', d: dayIso, routineIds: ['r4'], entries: [] }])
    expect(host.textContent).toMatch(/تکمیل شد|Completed/)
  })

  it('is done when the workout carries a start but no day', () => {
    mount([{ id: 'undated', start: new Date(dayIso + 'T12:00:00').getTime(), routineIds: ['r4'], entries: [] }])
    expect(host.textContent).toMatch(/تکمیل شد|Completed/)
  })
})
