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
  useUI.setState({ timer: null })
})

describe('workout-ctrl-card features', () => {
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

    const progBox = container.querySelector('.workout-ctrl-set-progress')
    expect(progBox).toBeTruthy()
    expect(progBox.textContent).toContain('پیشرفت ست‌ها')
    // 1 of 4 sets done = 25%
    expect(progBox.textContent).toContain('۱')
    expect(progBox.textContent).toContain('۴')
    expect(progBox.textContent).toContain('۲۵٪')

    const bar = container.querySelector('.workout-ctrl-set-fill')
    expect(bar.style.width).toBe('25%')
  })

  it('renders minimal live stats strip with volume, duration, and exercise completion', () => {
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
    expect(statsStrip.textContent).toContain('مدت زمان')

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
