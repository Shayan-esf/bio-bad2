// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Workout from '../../../views/workout/Workout.jsx'
import { DEF, useStore } from '../../../store/core/useStore.js'
import { useUI } from '../../../store/ui/useUI.js'
import { _setLangState } from '../../../shared/lib/i18n/i18n-core.js'

vi.mock('../../../app/lib/sound.js', () => ({ beep: vi.fn(), vibrate: vi.fn(), alertBuzz: vi.fn(), unlock: vi.fn() }))
vi.mock('../../../shared/api/api.js', () => ({ api: vi.fn(() => Promise.resolve({})) }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, container

function mount(entries = [], more = {}) {
  if (root) unmount()
  const S = JSON.parse(JSON.stringify(DEF))
  S.active = {
    id: 'ctrl-test', d: '2026-10-24', start: Date.now() - 60000, routineId: null, name: 'Workout', bw: null, cur: 0, ...more,
    entries,
  }
  useStore.setState({ S, user: null })
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root.render(<MemoryRouter><Workout /></MemoryRouter>))
}

function unmount() {
  act(() => root?.unmount())
  container?.remove()
  root = null
}

afterEach(() => {
  if (root) unmount()
  _setLangState('en', null, null, null)
  useUI.setState({ timer: null, sheets: [] })
})

describe('workout-ctrl-card features', () => {
  it('opens the named exercise picker and navigates to the selected exercise', () => {
    const makeEntry = id => ({ id, target: { mode: 'reps' }, sets: [{ w: 50, r: 10, done: false }] })
    mount([makeEntry('0025'), makeEntry('0283')])

    const picker = container.querySelector('.workout-exercise-picker')
    expect(picker.textContent).toContain('Exercise 1 of 2')
    act(() => picker.click())
    const sheet = useUI.getState().sheets.at(-1)
    const items = sheet.render(() => {}).props.items
    expect(items[0].on).toBe(true)
    expect(items[1].label).toBeTruthy()
    act(() => { useUI.getState().closeSheet(sheet.id); items[1].onClick() })

    expect(useStore.getState().S.active.cur).toBe(1)
    expect(container.querySelector('.workout-exercise-picker').textContent).toContain('Exercise 2 of 2')
  })

  it('keeps the active workout clock frozen during a pause and restores the session on resume', () => {
    mount([], { start: Date.now() - 3_900_000 })
    const clock = container.querySelector('.whdr-clock')
    expect(clock.textContent).toMatch(/^1:05:\d{2}$/)
    act(() => clock.click())

    expect(useStore.getState().S.active.pausedAt).toBeGreaterThan(0)
    expect(clock.closest('[inert]')).toBeTruthy()
    const resume = container.querySelector('[aria-labelledby="paused-workout-title"] .primary')
    act(() => resume.click())

    expect(useStore.getState().S.active.pausedAt).toBeUndefined()
    expect(clock.closest('[inert]')).toBeNull()
  })

  it('selects exercises from the progress steps and shows the clock below the set count', () => {
    const makeEntry = (id, checks) => ({
      id, target: { mode: 'reps' },
      sets: checks.map(done => ({ w: 50, r: 10, done })),
    })
    const entries = [
      makeEntry('0025', [true, false]),
      makeEntry('0283', [true]),
      makeEntry('0025', [false]),
    ]
    mount(entries)

    const count = container.querySelector('.whdr-status .whdr-set-count')
    const progress = container.querySelector('.whdr .wprog[role="group"]')
    const steps = [...progress.children]
    expect(count.textContent).toBe('2 of 4 sets')
    expect(count.closest('.whdr-bar').nextElementSibling).toBe(progress)
    expect(count.parentElement.nextElementSibling).toBe(container.querySelector('.whdr-session-time'))
    expect(container.querySelector('.whdr-estimate').textContent).toMatch(/About .* left/)
    expect(steps).toHaveLength(3)
    expect(steps.map(step => step.hasAttribute('data-complete'))).toEqual([false, true, false])
    expect(steps[0].hasAttribute('data-current')).toBe(true)
    act(() => steps[2].click())
    expect(useStore.getState().S.active.cur).toBe(2)
    expect(steps[2].getAttribute('aria-current')).toBe('step')

    act(() => useStore.setState(({ S }) => ({
      S: { ...S, active: { ...S.active, entries: [makeEntry('0025', [true, true]), ...entries.slice(1)] } },
    })))

    expect(count.textContent).toBe('3 of 4 sets')
    expect(steps.map(step => step.hasAttribute('data-complete'))).toEqual([true, true, false])
  })

  it('stops the clock at the last work set and saves that time even when Finish is delayed', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    try {
      const lastSetAt = Date.now()
      mount([{
        id: '0025', target: { mode: 'reps' },
        sets: [{ w: 50, r: 10, done: false }],
      }], { start: lastSetAt - 45 * 60_000 })
      expect(container.querySelector('.whdr-session-time').textContent).toContain('Duration45:00')
      act(() => container.querySelector('[role="checkbox"]').click())
      expect(useUI.getState().sheets).toHaveLength(1)
      expect(container.querySelector('.whdr-clock-complete').textContent).toBe('45:00')

      act(() => vi.advanceTimersByTime(8 * 60_000))
      expect(container.querySelector('.whdr-clock-complete').textContent).toBe('45:00')
      act(() => container.querySelector('.btn-workout-finish').click())
      expect(useStore.getState().S.workouts.at(-1).end).toBe(lastSetAt)
      expect(useStore.getState().S.active).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('renders compact set progress bar with completed vs total sets and percent', () => {
    _setLangState('fa', null, null, null)
    mount([
      {
        id: '0025',
        target: { mode: 'reps', sets: 2 },
        sets: [
          { w: 50, r: 10, done: true },
          { w: 50, r: 10, done: false },
        ],
      },
      {
        id: '0283',
        target: { mode: 'reps', sets: 2 },
        sets: [
          { w: 10, r: 12, done: false },
          { w: 10, r: 12, done: false },
        ],
      },
    ])

    const progBox = container.querySelector('.whdr-status')
    expect(progBox).toBeTruthy()
    expect(progBox.querySelector('[role="progressbar"]').getAttribute('aria-label')).toBe('پیشرفت ست‌ها')
    // 1 of 4 sets done = 25%
    expect(progBox.textContent).toContain('۱')
    expect(progBox.textContent).toContain('۴')
    expect(progBox.textContent).toContain('۲۵٪')

    const bar = container.querySelector('.workout-ctrl-set-fill')
    expect(bar.style.width).toBe('25%')
  })

  it('shows duration in the header and keeps volume and exercise completion in the live stats strip', () => {
    _setLangState('fa', null, null, null)
    mount([
      {
        id: '0025',
        target: { mode: 'reps', sets: 2 },
        sets: [
          // completed volume = 50 * 10 = 500
          { w: 50, r: 10, done: true },
          { w: 50, r: 10, done: false },
        ],
      },
    ])

    const statsStrip = container.querySelector('.workout-live-stats-strip')
    expect(statsStrip).toBeTruthy()
    // Volume pill
    expect(statsStrip.textContent).toContain('حجم تمرین')
    expect(statsStrip.textContent).toContain('۵۰۰')

    // Duration pill
    expect(statsStrip.textContent).not.toContain('مدت زمان')
    expect(container.querySelector('.whdr-session-time').textContent).toContain('مدت زمان')

    // Exercise completion
    expect(statsStrip.textContent).toContain('حرکات')
    expect(statsStrip.textContent).toContain('۰/۱')
  })

  it('renders quick rest button and triggers rest timer on click', () => {
    _setLangState('fa', null, null, null)
    mount([
      {
        id: '0025',
        target: { mode: 'reps', sets: 1, restSec: 60 },
        sets: [{ w: 50, r: 10, done: false }],
      },
    ])

    const restBtn = container.querySelector('.btn-workout-action.rest')
    expect(restBtn).toBeTruthy()
    expect(restBtn.textContent).toContain('استراحت سریع')

    act(() => {
      restBtn.click()
    })

    const tm = useUI.getState().timer
    expect(tm).toBeTruthy()
    expect(tm.total).toBe(60)
  })

  it('adds 30s when rest timer is already active and shows pulse and countdown', () => {
    mount([
      {
        id: '0025',
        target: { mode: 'reps', sets: 1 },
        sets: [{ w: 50, r: 10, done: false }],
      },
    ])

    // Start timer with 45s left
    act(() => {
      useUI.getState().startRest(45, 0)
    })

    const restWrap = container.querySelector('.btn-workout-action-wrap.rest')
    expect(restWrap.className).toContain('is-timer-active')
    const pulseDot = container.querySelector('.w-rest-pulse-dot')
    expect(pulseDot).toBeTruthy()
    const stopBtn = container.querySelector('.btn-workout-action-stop')
    expect(stopBtn).toBeTruthy()

    // Click to add 30s
    const restBtn = container.querySelector('.btn-workout-action.rest')
    act(() => {
      restBtn.click()
    })

    expect(useUI.getState().timer.left).toBe(75)

    // Click stop button
    act(() => {
      stopBtn.click()
    })

    expect(useUI.getState().timer).toBeNull()
  })

  it('renders photos and videos media button with badge when session has media', () => {
    _setLangState('fa', null, null, null)
    mount([
      {
        id: '0025',
        target: { mode: 'reps', sets: 1 },
        sets: [{ w: 50, r: 10, done: false }],
      },
    ], {
      media: [
        { hash: 'h1', kind: 'photo', mime: 'image/jpeg', w: 100, h: 100 },
        { hash: 'h2', kind: 'photo', mime: 'image/jpeg', w: 100, h: 100 },
      ],
    })

    const mediaBtn = container.querySelector('.btn-workout-action.media')
    expect(mediaBtn).toBeTruthy()
    expect(mediaBtn.className).toContain('has-media')
    expect(mediaBtn.textContent).toContain('عکس‌ها و ویدیوها')

    const badge = container.querySelector('.w-action-badge')
    expect(badge).toBeTruthy()
    expect(badge.textContent).toBe('۲')
  })
})
