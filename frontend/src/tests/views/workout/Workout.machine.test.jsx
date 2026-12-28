// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Workout from '../../../views/workout/Workout.jsx'
import { DEF, useStore } from '../../../store/core/useStore.js'
import { registerCustom } from '../../../domains/exercises/lib/exercises.js'
import { _setLangState } from '../../../shared/lib/i18n/i18n-core.js'

vi.mock('../../../app/lib/sound.js', () => ({ beep: vi.fn(), vibrate: vi.fn(), alertBuzz: vi.fn(), unlock: vi.fn() }))
vi.mock('../../../shared/api/api.js', () => ({ api: vi.fn(() => Promise.resolve({})) }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, container

function mount(entry, more = {}, customEx = []) {
  if (root) unmount()
  const S = JSON.parse(JSON.stringify(DEF))
  S.customEx = customEx
  registerCustom(customEx)
  S.active = {
    id: 'machine-test', d: '2026-10-24', start: Date.now(), routineId: null, name: 'Workout', bw: null, cur: 0, ...more,
    entries: [entry],
  }
  useStore.setState({ S, user: null })
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root.render(<MemoryRouter><Workout /></MemoryRouter>))
}

function unmount() {
  act(() => root.unmount())
  container.remove()
  root = null
}
afterEach(() => {
  if (root) unmount()
  registerCustom([])
  _setLangState('en', null, null, null)
})

const heads = () => [...container.querySelectorAll('.sethead span')].map(s => s.textContent.trim()).filter(Boolean)

describe('machine exercise units: minutes and level', () => {
  it('displays Minutes and Level headers for machine timed exercises in Persian', () => {
    _setLangState('fa', null, null, null)
    mount({
      id: '2138', // stationary bike
      target: { mode: 'time', sets: 1, min: 15, level: 5 },
      sets: [{ min: 15, sec: 900, level: 5, w: 5, done: false }],
    })

    const h = heads()
    expect(h).toContain('دقیقه')
    expect(h).toContain('لول')
  })

  it('displays Minutes and Level headers in English for machine timed exercises', () => {
    _setLangState('en', null, null, null)
    mount({
      id: '2138', // stationary bike
      target: { mode: 'time', sets: 1, min: 10, level: 4 },
      sets: [{ min: 10, sec: 600, level: 4, w: 4, done: false }],
    })

    const h = heads()
    expect(h).toContain('Minutes')
    expect(h).toContain('Level')
  })

  it('detects machine by equipment or name keyword and uses minutes and level', () => {
    _setLangState('fa', null, null, null)
    // Custom exercise with machine equipment in time mode
    mount({
      id: 'custom-machine',
      target: { mode: 'time', sets: 1 },
      sets: [{ sec: 300, w: 3, done: false }],
    }, {}, [{ id: 'custom-machine', n: 'elliptical trainer', eq: 'elliptical machine' }])

    const h = heads()
    expect(h).toContain('دقیقه')
    expect(h).toContain('لول')
  })

  it('non-machine timed exercises keep Seconds and Weight headers', () => {
    _setLangState('fa', null, null, null)
    // Barbell bench press set to time mode (non-machine)
    mount({
      id: '0025', // barbell bench press
      target: { mode: 'time', sets: 1, sec: 45, weight: 60 },
      sets: [{ sec: 45, w: 60, done: false }],
    })

    const h = heads()
    expect(h).toContain('ثانیه')
    expect(h.some(txt => txt.includes('وزنه'))).toBe(true)
  })
})
