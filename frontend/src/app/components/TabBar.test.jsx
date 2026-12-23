// @vitest-environment happy-dom
// The tab bar is fixed on screen and re-renders on every store write — once a second for the
// whole of a rest. Its buttons must survive that: a component declared inside the render body is
// a new function each time, which React reads as a different type and rebuilds from scratch.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TabBar from './TabBar.jsx'
import { DEF, useStore } from '@store/core/useStore.js'
import { todayISO } from '@shared/lib/i18n/format.js'

let mockNav = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNav,
  useLocation: () => ({ pathname: '/home' }),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root, originalS, originalUser

beforeEach(() => {
  mockNav.mockClear()
  const store = useStore.getState()
  originalS = store.S
  originalUser = store.user
  useStore.setState({ S: JSON.parse(JSON.stringify(DEF)), user: { id: 1, name: 'test' } })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  useStore.setState({ S: originalS, user: originalUser })
})

const tabs = () => [...host.querySelectorAll('#tabbar button')]

describe('the tab bar across a store write', () => {
  it('keeps the very same buttons instead of rebuilding them every tick', () => {
    act(() => { root.render(<TabBar onStart={() => {}} />) })
    const before = tabs()
    expect(before).toHaveLength(6)

    // What a rest does once a second: S is replaced, so everything reading it re-renders.
    act(() => { useStore.getState().update(s => { s.restSec = 91 }, false) })

    const after = tabs()
    expect(after).toHaveLength(before.length)
    after.forEach((el, i) => expect(el).toBe(before[i]))
  })

  it('still lights the tab for the route it is on, and follows a change of state', () => {
    act(() => { root.render(<TabBar onStart={() => {}} />) })
    expect(tabs()[0].className).toBe('on')
    expect(tabs()[1].className).toBe('')
    expect(tabs()[2].className).toBe('start')

    act(() => { useStore.getState().update(s => { s.active = { id: 'a', entries: [], cur: 0, start: Date.now() } }, false) })
    expect(tabs()[2].className).toBe('start rec')
    expect(tabs()[0].className).toBe('on')
  })
})

// Settings → "Show connection status" off (#369, #330): a stuck sync shows as a dot on Home, the
// tab Settings opens from, and the tab's name says it.
describe('the connection dot on Home', () => {
  const home = () => tabs()[0]
  it('is there for a sync problem only while the banner is switched off', () => {
    const original = useStore.getState().sync
    try {
      useStore.setState({ sync: { status: 'error', lastError: { status: 502 }, pending: true } })
      act(() => { root.render(<TabBar onStart={() => {}} />) })
      expect(home().querySelector('.tab-dot')).toBeNull()
      act(() => { useStore.getState().update(s => { s.connStatus = false }, false) })
      expect(home().querySelector('.tab-dot')).not.toBeNull()
      expect(home().getAttribute('aria-label')).toBe('Home, Connection problem')
      act(() => { useStore.setState({ sync: { status: 'ok', lastError: null, pending: false } }) })
      expect(home().querySelector('.tab-dot')).toBeNull()
      expect(home().getAttribute('aria-label')).toBeNull()
    } finally { useStore.setState({ sync: original }) }
  })
})

describe('the tab icons and labels', () => {
  const icon = el => el.querySelector('svg')?.getAttribute('data-icon')
  const startLabel = el => el.querySelector('.tab-start-label').textContent
  it('uses workout artwork for Start and preserves the five tab icons and labels', () => {
    act(() => { root.render(<TabBar onStart={() => {}} />) })
    const [home, plan, start, health, stats, exercises] = tabs()
    const links = [home, plan, health, stats, exercises]
    expect(links.map(icon)).toEqual(['today', 'calendar', 'heart', 'chart', 'dumbbell'])
    expect(links.map(el => el.lastElementChild.textContent)).toEqual(['Home', 'Plan', 'Health', 'Stats', 'Exercises'])
    expect(start.querySelector('img').getAttribute('src')).toContain('dumbbell-3d.webp')
    expect(startLabel(start)).toBe('Start')
    expect(start.getAttribute('aria-label')).toBe('Start workout')
  })

  it('shows a minimized session’s running time, still named Resume', () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date(2026, 9, 5, 18, 0, 0))
      act(() => { useStore.getState().update(s => { s.active = { id: 'a', entries: [], cur: 0, start: Date.now() - 754_000 } }, false) })
      act(() => { root.render(<TabBar onStart={() => {}} />) })
      const start = tabs()[2]
      expect(startLabel(start)).toBe('12:34')
      expect(start.getAttribute('aria-label')).toBe('Resume')
      act(() => { vi.advanceTimersByTime(2000) })
      expect(startLabel(start)).toBe('12:36')
      expect(tabs()[2]).toBe(start)   // the same button, only its text ticks

      // a past workout being edited has no clock running
      act(() => { useStore.getState().update(s => { s.active.editingWorkoutId = 'w1' }, false) })
      expect(startLabel(start)).toBe('Edit')
      expect(start.getAttribute('aria-label')).toBe('Edit workout')
    } finally { vi.useRealTimers() }
  })

  it('opens Health when the Health tab is tapped', () => {
    act(() => { root.render(<TabBar onStart={() => {}} />) })
    act(() => { tabs()[3].click() })
    expect(mockNav).toHaveBeenCalledExactlyOnceWith('/health')
  })
})

describe('the start workout button', () => {
  it('starts the scheduled workout with the assigned nonempty routines', () => {
    const onStart = vi.fn()
    act(() => {
      useStore.getState().update(s => {
        const weekday = new Date(todayISO() + 'T12:00:00').getDay()
        s.routines = [{ id: 'a', ex: [{ id: 'exercise' }] }, { id: 'empty', ex: [] }, { id: 'b', ex: [{ id: 'exercise' }] }]
        s.week = { [weekday]: ['a', 'empty', 'b'] }
      }, false)
      root.render(<TabBar onStart={onStart} />)
    })
    act(() => { tabs()[2].querySelector('.cir').click() })
    expect(onStart).toHaveBeenCalledExactlyOnceWith(['a', 'b'])
    expect(mockNav).not.toHaveBeenCalled()
  })

  it('opens the workout picker on a rest day and resumes an existing session', () => {
    const onStart = vi.fn()
    act(() => {
      useStore.getState().update(s => { s.dayPlan = { [todayISO()]: 'rest' } }, false)
      root.render(<TabBar onStart={onStart} />)
    })
    act(() => { tabs()[2].click() })
    expect(mockNav).toHaveBeenCalledExactlyOnceWith('/workout')
    mockNav.mockClear()
    act(() => { useStore.getState().update(s => { s.active = { id: 'a', entries: [], cur: 0, start: Date.now() } }, false) })
    act(() => { tabs()[2].click() })
    expect(mockNav).toHaveBeenCalledExactlyOnceWith('/workout')
    expect(onStart).not.toHaveBeenCalled()
  })
})
