// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { logPastWorkoutSheet } from '../../app/sheets.jsx'
import { todayISO } from '../../shared/lib/i18n/format.js'

const mounted = []
function type(el, value) {
  Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value').set.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}
function mountTopSheet() {
  const sheet = useUI.getState().sheets.at(-1)
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  act(() => root.render(sheet.render(() => useUI.getState().closeSheet(sheet.id))))
  return host
}
const button = (host, text) => [...host.querySelectorAll('button')].find(b => b.textContent.trim() === text)

describe('log a past workout', () => {
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    // Late in the evening, so the default 18:00 start on today's date is already over: a past
    // session has to have ended before now.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 7, 26, 21, 0))
    useUI.setState({ sheets: [], toasts: [] })
    useStore.setState(s => ({ S: { ...s.S, active: null, routines: [], workouts: [{ id: 'old', d: todayISO(), start: 1, end: 2, name: 'Old', entries: [], prs: [] }] } }))
    document.body.innerHTML = ''
  })
  afterEach(() => { act(() => { mounted.splice(0).forEach(root => root.unmount()) }); vi.useRealTimers() })

  it('refuses while a workout is running', () => {
    const toast = vi.fn()
    useUI.setState({ toast })
    useStore.setState(s => ({ S: { ...s.S, active: { id: 'a', entries: [] } } }))
    logPastWorkoutSheet()
    expect(useUI.getState().sheets).toHaveLength(0)
    expect(toast).toHaveBeenCalledWith('Finish the current workout first.')
  })

  it('asks what to do when the day already has a workout', () => {
    logPastWorkoutSheet()
    const host = mountTopSheet()
    expect(host.querySelector('h3').textContent).toBe('Log a past workout')
    act(() => { host.querySelector('button[aria-label="Date"]').click() })
    act(() => { button(document.querySelector('[role=dialog][aria-label="Date"]'), 'Today').click() })
    act(() => { button(host, 'Continue').click() })
    const prompt = mountTopSheet()
    expect(prompt.textContent).toContain('There is already a workout on that day.')
    expect(['Replace', 'Add as second workout', 'Cancel'].map(t => !!button(prompt, t))).toEqual([true, true, true])
    expect(useStore.getState().S.active).toBeNull()
  })

  it('a workout with photos or videos says Replace moves them to the new one', () => {
    const ref = n => ({ kind: 'image', hash: String(n).repeat(64), mime: 'image/webp', size: 10, width: 8, height: 6, at: 1 })
    logPastWorkoutSheet({ iso: todayISO() })
    let host = mountTopSheet()
    act(() => { button(host, 'Continue').click() })
    expect(mountTopSheet().textContent).not.toContain('new workout.')
    useStore.setState(s => ({ S: { ...s.S, workouts: [{ ...s.S.workouts[0], media: [ref(1), ref(2)] }] } }))
    logPastWorkoutSheet({ iso: todayISO() })
    host = mountTopSheet()
    act(() => { button(host, 'Continue').click() })
    expect(mountTopSheet().textContent).toContain('Its 2 photos or videos move to the new workout.')
  })

  it('renders labeled date and time controls and distinct artwork for each field', () => {
    logPastWorkoutSheet()
    const host = mountTopSheet()
    expect(host.querySelector('button[aria-label="Date"][aria-haspopup=dialog]')).toBeTruthy()
    expect(host.querySelector('button[aria-label="Start time"][aria-haspopup=dialog]')).toBeTruthy()
    const images = [...host.querySelectorAll('.past-workout .lrow img')].map(img => img.getAttribute('src'))
    expect(images).toHaveLength(4)
    expect(new Set(images).size).toBe(images.length)
  })

  it('starts a backfilled session straight away on a free day', () => {
    logPastWorkoutSheet({ iso: '2020-01-02' })
    const host = mountTopSheet()
    act(() => { button(host, 'Continue').click() })
    const A = useStore.getState().S.active
    expect(A.d).toBe('2020-01-02')
    expect(new Date(A.start).getHours()).toBe(18)
    expect(A.backfill).toEqual({ durationMin: 60, replaceId: null })
  })

  // The same keystroke clamp as the saved workout's duration: a 60 emptied to type 45 read 145.
  it('lets the duration be emptied and retyped, and never starts a session of no length', () => {
    logPastWorkoutSheet({ iso: '2020-01-02' })
    const host = mountTopSheet()
    const field = host.querySelector('input.num')
    act(() => { type(field, '') })
    expect(field.value).toBe('')
    act(() => { type(field, '45') })
    act(() => { button(host, 'Continue').click() })
    expect(useStore.getState().S.active.backfill.durationMin).toBe(45)
  })

  // An emptied duration is neither the default hour nor a silent minute (QA 1.3.9): nothing
  // starts until a length is typed, and the sheet says so.
  it('an emptied duration starts nothing and asks for a length', () => {
    logPastWorkoutSheet({ iso: '2020-01-02' })
    const host = mountTopSheet()
    act(() => { type(host.querySelector('input.num'), '') })
    expect(host.textContent).toContain('Enter how long it took (at least 1 minute).')
    act(() => { button(host, 'Continue').click() })
    expect(useStore.getState().S.active).toBeFalsy()
    act(() => { type(host.querySelector('input.num'), '1') })
    act(() => { button(host, 'Continue').click() })
    expect(useStore.getState().S.active.backfill.durationMin).toBe(1)
  })

  it('refuses a session that would still be running now, and one longer than a day', () => {
    useUI.setState({ toast: vi.fn() })
    vi.setSystemTime(new Date(2026, 7, 26, 1, 42))
    {
      logPastWorkoutSheet({ iso: '2026-08-26' })
      let host = mountTopSheet()
      act(() => { host.querySelector('button[aria-label="Start time"]').click() })
      const clock = mountTopSheet()
      act(() => { type(clock.querySelector('input[aria-label="Hour"]'), '23') })
      act(() => { type(clock.querySelector('input[aria-label="Minute"]'), '30') })
      act(() => { button(clock, 'Done').click() })
      act(() => { button(host, 'Continue').click() })
      expect(useStore.getState().S.active).toBeFalsy()
      expect(useUI.getState().toast).toHaveBeenLastCalledWith('That’s still in the future. Try an earlier start.')
      logPastWorkoutSheet({ iso: '2026-08-20' })
      host = mountTopSheet()
      act(() => { type(host.querySelector('input.num'), '99999') })
      expect(host.textContent).toContain('That’s more than a day. Keep it to 24 hours or less.')
      act(() => { button(host, 'Continue').click() })
      expect(useStore.getState().S.active).toBeFalsy()
      act(() => { type(host.querySelector('input.num'), '90') })
      act(() => { button(host, 'Continue').click() })
      expect(useStore.getState().S.active.d).toBe('2026-08-20')
    }
  })

  it('allows direct completion when a routine is selected', () => {
    const routine = { id: 'r1', name: 'Upper Body', ex: [{ id: 'bench_press', sets: [{ w: 60, r: 10, done: false }] }] }
    useStore.setState(s => ({
      S: {
        ...s.S,
        routines: [routine],
        workouts: [],
      },
    }))
    logPastWorkoutSheet({ iso: '2026-08-20', routineIds: ['r1'] })
    const host = mountTopSheet()
    const directBtn = button(host, 'Log as completed (all sets done)')
    expect(directBtn).toBeTruthy()
    const editBtn = button(host, 'Continue')
    expect(editBtn).toBeTruthy()

    act(() => { directBtn.click() })

    // Workout completed directly and filed in history
    const workouts = useStore.getState().S.workouts
    expect(workouts).toHaveLength(1)
    expect(workouts[0].d).toBe('2026-08-20')
    expect(workouts[0].entries[0].sets.every(s => s.done)).toBe(true)
    expect(useStore.getState().S.active).toBeNull()
  })
})
