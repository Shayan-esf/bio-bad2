// @vitest-environment happy-dom
// The Start button in the tab bar (components/app/TabBar.jsx) and Home's today row both go straight
// into today's planned session the moment there is one, and only fall through to the Start
// screen when nothing is planned. So on any day with a routine, a freestyle session and the
// "Other routines" list are unreachable — the only other way in, "Choose a different workout"
// on the weigh-in sheet, does not exist with the weigh-in switched off. Home carries that door.
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { useStore } from '../../../store/core/useStore.js'
import { startFlow, beginWorkout, dayOverrideSheet } from '../../../app/sheets.jsx'
import Home from '../../../views/today/Home.jsx'

const nav = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => nav,
  Link: ({ to, children, ...rest }) => <a href={to} {...rest}>{children}</a>,
}))
vi.mock('../../../app/sheets.jsx', () => ({
  starterPlanSheet: vi.fn(), bwSheet: vi.fn(), goalSheet: vi.fn(), dayOverrideSheet: vi.fn(),
  calendarSheet: vi.fn(), startFlow: vi.fn(), beginWorkout: vi.fn(), bwDeltaColor: () => '', weighInsSheet: vi.fn(),
}))

const routines = [{ id: 'r1', name: 'Push', emoji: null, ex: [{ id: '0025' }] }]

let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  nav.mockClear(); startFlow.mockClear(); beginWorkout.mockClear(); dayOverrideSheet.mockClear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove(); vi.useRealTimers() })

// Every weekday points at a routine and the weigh-in is off: today is always planned, and the
// weigh-in sheet's own way through to the Start screen never opens.
const setS = (over = {}) => useStore.setState(s => ({
  S: {
    ...s.S, routines, dayPlan: {}, workouts: [], active: null, weighIn: false,
    week: { 0: ['r1'], 1: ['r1'], 2: ['r1'], 3: ['r1'], 4: ['r1'], 5: ['r1'], 6: ['r1'] }, ...over,
  },
  user: null,
}))
const mount = () => act(() => root.render(<Home />))
const door = () => [...host.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'More options')

describe('Home — the way to the Start screen when a plan already owns today', () => {
  it('offers the door on a planned day, where the Start button would start the plan', () => {
    setS(); mount()
    expect(door()).toBeTruthy()
  })

  it('opens the workout list modal without starting anything', () => {
    setS(); mount()
    act(() => { door().dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    expect(dayOverrideSheet).toHaveBeenCalled()
    expect(startFlow).not.toHaveBeenCalled()
  })

  it('is not there on a rest day, where only routine selection is offered', () => {
    setS({ week: { [(new Date().getDay() + 1) % 7]: ['r1'] } }); mount()
    expect(door()).toBeFalsy()
    const pickBtn = [...host.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'Choose workout')
    expect(pickBtn).toBeTruthy()
    act(() => { pickBtn.click() })
    expect(dayOverrideSheet).toHaveBeenCalled()
    const [, selectRoutine] = dayOverrideSheet.mock.lastCall
    vi.useFakeTimers()
    act(() => selectRoutine('r1'))
    expect(host.querySelector('[role="timer"]').textContent).toBe('4')
    act(() => vi.advanceTimersByTime(4000))
    expect(beginWorkout).toHaveBeenCalledExactlyOnceWith(['r1'])
  })

  it('goes away once a session is running — that screen resumes it, it does not choose', () => {
    setS({ active: { id: 'a', name: 'Push', start: Date.now(), cur: 0, entries: [] } })
    mount()
    expect(door()).toBeFalsy()
  })

  it('reads an open editor on a saved workout as an edit, not as a session in progress', () => {
    setS({ active: { id: 'w', name: 'Push', start: 1000, cur: 0, entries: [], editingWorkoutId: 'w' } })
    mount()
    const row = host.querySelector('.today-row')
    expect(row.querySelector('.ttl').textContent).toBe('Push')
    expect(row.querySelector('.tag').textContent).toBe('Edit')
    act(() => { row.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    expect(nav).toHaveBeenCalledWith('/workout')
  })

  it('still reads a running session as in progress', () => {
    setS({ active: { id: 'a', name: 'Push', start: Date.now(), cur: 0, entries: [] } })
    mount()
    const row = host.querySelector('.today-row')
    expect(row.querySelector('.ttl').textContent).toBe('Push (in progress)')
    expect(row.querySelector('.tag').textContent).toBe('Resume')
  })

  it('starts the planned routine only after the four-second countdown', () => {
    vi.useFakeTimers()
    setS()
    mount()
    const startBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('Start workout') || b.textContent.includes('شروع تمرین'))
    expect(startBtn).toBeTruthy()
    act(() => { startBtn.click() })
    expect(host.querySelector('[role="timer"]').textContent).toBe('4')
    act(() => vi.advanceTimersByTime(3999))
    expect(host.querySelector('[role="timer"]').textContent).toBe('1')
    expect(beginWorkout).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(1))
    expect(beginWorkout).toHaveBeenCalledExactlyOnceWith(['r1'])
    expect(startFlow).not.toHaveBeenCalled()
  })

  it('clears the timer when the countdown is cancelled', () => {
    vi.useFakeTimers()
    setS(); mount()
    const startBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('Start workout'))
    act(() => startBtn.click())
    const cancel = [...host.querySelectorAll('dialog button')].find(button => button.textContent.includes('Cancel'))
    act(() => cancel.click())
    act(() => vi.advanceTimersByTime(4000))
    expect(host.querySelector('dialog')).toBeNull()
    expect(beginWorkout).not.toHaveBeenCalled()
  })

  it('starts immediately on request without starting a second time after four seconds', () => {
    vi.useFakeTimers()
    setS(); mount()
    const startBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('Start workout'))
    act(() => startBtn.click())
    expect(host.querySelector('dialog').textContent).toContain('Push')
    const startNow = [...host.querySelectorAll('dialog button')].find(button => button.textContent.includes('Start now'))
    act(() => startNow.click())
    act(() => vi.advanceTimersByTime(4000))
    expect(beginWorkout).toHaveBeenCalledExactlyOnceWith(['r1'])
  })
})
