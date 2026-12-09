// @vitest-environment happy-dom
// Plan → Schedule → This week (v1.3.11): one row per weekday, whatever is on it. #276 had moved
// "add a second routine" into a small ＋ in a planned day's header; the day's own picker now does
// all of it (one routine, several for a combined day, or a rest day), so every day is one
// tappable row that opens it, planned or not. The Coach, once a banner over the week, is the
// last entry of the Plan menu.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Plan from '../../../views/plan/Plan.jsx'
import { dayAssignSheet, menuSheet, workoutDetailSheet } from '../../../app/sheets.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => {
  const state = { S: null, coach: false, nav: null }
  state.snapshot = () => ({
    S: state.S,
    user: null,
    update: mut => {
      const next = structuredClone(state.S)
      mut(next)
      state.S = next
    },
  })
  return state
})
vi.mock('../../../store/core/useStore.js', () => {
  const useStore = selector => (selector ? selector(mocks.snapshot()) : mocks.snapshot())
  useStore.getState = mocks.snapshot
  return { useStore, DEF: { reminder: { time: '17:30' } }, hasData: () => false }
})
vi.mock('react-router-dom', () => ({ useNavigate: () => mocks.nav }))
vi.mock('../../../app/lib/mobile.js', () => ({ MOBILE: false, isAndroid: () => Promise.resolve(false), shareExport: vi.fn(), syncReminder: vi.fn() }))
vi.mock('../../../domains/coaching/lib/coach/coach.js', () => ({ coachAvailable: () => mocks.coach }))
vi.mock('../../../app/sheets.jsx', () => ({
  starterPlanSheet: vi.fn(), dayAssignSheet: vi.fn(), menuSheet: vi.fn(), confirmSheet: vi.fn(), workoutDetailSheet: vi.fn(),
  planHasRoutines: s => (s.routines || []).some(r => r.ex.length), exportPlanFile: vi.fn(), printWholePlan: vi.fn(), importPlanFile: vi.fn(),
}))

let host, root
beforeEach(() => {
  vi.clearAllMocks()
  localStorage.removeItem('gym_plan_view')
  mocks.coach = false
  mocks.nav = vi.fn()
  mocks.S = {
    // bodyweight is in the default state (store/core/state.js); the nutrition card on this page
    // reads it through lastBW, so a fixture without it crashes the whole render.
    unit: 'kg', workouts: [], exWeights: {}, bodyweight: [], week: { 1: ['r1'] }, dayPlan: {},
    routines: [{ id: 'r1', name: 'Push', emoji: null, ex: [] }, { id: 'r2', name: 'Pull', emoji: null, ex: [] }],
  }
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const mount = () => act(() => root.render(<Plan />))
const day = name => host.querySelector(`.plan-day[aria-label="${name}"]`)

describe('Plan — the weekday rows', () => {
  it('a planned day is one row with no buttons of its own; a tap opens the day’s picker', () => {
    mount()
    const monday = day('Monday')
    expect(monday.querySelector('.tt').textContent).toBe('Push')
    expect(monday.querySelectorAll('button').length).toBe(0)
    act(() => monday.click())
    expect(dayAssignSheet).toHaveBeenCalledWith(1)
  })

  it('an empty day is a rest day that asks to be planned, and opens the same picker', () => {
    mount()
    const tuesday = day('Tuesday')
    expect(tuesday.textContent).toContain('Rest day')
    expect(tuesday.textContent).toContain('Tap to plan something')
    act(() => tuesday.click())
    expect(dayAssignSheet).toHaveBeenCalledWith(2)
  })

  it('opens on the keyboard too', () => {
    mount()
    act(() => { day('Friday').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })) })
    expect(dayAssignSheet).toHaveBeenCalledWith(5)
  })

  it('shows completion confirmation and report button when a workout is completed and details are toggled', () => {
    mocks.S.workouts = [
      { id: 'w1', d: '2026-11-02', routineId: 'r1', routineIds: ['r1'], entries: [{ id: 'e1', sets: [{ done: true, w: 50, r: 10 }] }] }
    ]
    mount()
    const monday = day('Monday')
    // Header should indicate completion
    expect(monday.textContent).toMatch(/Completed|تکمیل شد/)

    // Toggle day details via the chevron
    const chevron = monday.querySelector('span[title*="preview"], span[title*="جزئیات"]')
    expect(chevron).toBeTruthy()
    act(() => chevron.click())

    // Expanded details show confirmation checkmark and report buttons
    expect(monday.textContent).toMatch(/Workout completed!|تمرین این روز با موفقیت تکمیل شد/)
    expect(monday.textContent).toMatch(/Export Report|گزارش و خروجی/)

    const reportBtn = Array.from(monday.querySelectorAll('button')).find(b => b.textContent.includes('Report') || b.textContent.includes('گزارش'))
    expect(reportBtn).toBeTruthy()
    act(() => reportBtn.click())
    expect(workoutDetailSheet).toHaveBeenCalledWith(expect.objectContaining({ id: 'w1' }))
  })

  it('displays routine substitution clearly between Monday (performer) and Tuesday (target)', () => {
    // Session 3 was originally scheduled for Tuesday (2)
    mocks.S.week = { 2: ['r3'] }
    mocks.S.routines = [
      { id: 'r3', name: 'جلسه سوم: سرشانه و کول', emoji: null, ex: [] }
    ]
    // User completed Session 3 on Monday (2026-11-02)
    mocks.S.workouts = [
      {
        id: 'w-sub',
        d: '2026-11-02',
        routineId: 'r3',
        routineIds: ['r3'],
        name: 'جلسه سوم: سرشانه و کول',
        entries: [],
      }
    ]

    mount()
    const monday = day('Monday')
    const tuesday = day('Tuesday')

    // Monday (where workout was performed):
    // 1. Shows Session 3 routine name
    expect(monday.textContent).toContain('جلسه سوم: سرشانه و کول')
    // 2. Shows it was substituted for Tuesday
    expect(monday.textContent).toMatch(/جایگزین سه‌شنبه|Replaced Tuesday/)
    // 3. Shows completion status
    expect(monday.textContent).toMatch(/تکمیل شد|Completed/)

    // Tuesday (original planned day):
    // 1. Shows Session 3 routine name
    expect(tuesday.textContent).toContain('جلسه سوم: سرشانه و کول')
    // 2. Shows it was completed on Monday
    expect(tuesday.textContent).toMatch(/انجام‌شده در دوشنبه|Done on Monday/)
    // 3. Does not show purple substitution badge on the original planned day
    expect(tuesday.textContent).not.toMatch(/جلسه جایگزین|Substituted/)
  })
})

describe('Plan — the menu', () => {
  const openMenu = () => {
    act(() => host.querySelector('button[aria-label="Plan options"]').click())
    return menuSheet.mock.calls.at(-1)[0]
  }

  it('has no Coach banner on the page; the Coach is the menu’s last entry when it is available', () => {
    mocks.coach = true
    mount()
    expect(host.textContent).not.toContain('Plan design and reviews')
    const menu = openMenu()
    const coach = menu.items.filter(Boolean).at(-1)
    expect(coach.label).toBe('Coach')
    act(() => coach.onClick())
    expect(mocks.nav).toHaveBeenCalledWith('/coach')
  })

  it('leaves the Coach out where it is not available', () => {
    mount()
    expect(openMenu().items.filter(Boolean).map(i => i.label)).not.toContain('Coach')
  })

  it('greys out share and print while there is nothing to share, and says why', () => {
    mount()
    const menu = openMenu()
    const item = label => menu.items.find(i => i && i.label === label)
    expect(item('Export plan file').disabled).toBe(true)
    expect(item('Print / Save as PDF').disabled).toBe(true)
    expect(item('Import a plan file').disabled).toBeFalsy()
    expect(menu.subtitle).toContain('Add an exercise to a routine first')
  })
})
