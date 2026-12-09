// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ActiveWorkoutBar from './ActiveWorkoutBar.jsx'
import { DEF, useStore } from '@store/core/useStore.js'

const mockNav = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNav,
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root, originalS

beforeEach(() => {
  mockNav.mockClear()
  originalS = useStore.getState().S
  useStore.setState({ S: JSON.parse(JSON.stringify(DEF)) })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  document.body.classList.remove('has-active-workout-bar')
  useStore.setState({ S: originalS })
})

describe('ActiveWorkoutBar', () => {
  it('renders nothing when no live workout is active', () => {
    act(() => { root.render(<ActiveWorkoutBar />) })
    expect(host.querySelector('#active-workout-bar')).toBeNull()
    expect(document.body.classList.contains('has-active-workout-bar')).toBe(false)

    act(() => {
      useStore.getState().update(s => {
        s.active = { id: 'w1', start: Date.now(), entries: [], cur: 0, editingWorkoutId: 'old-1' }
      }, false)
    })
    expect(host.querySelector('#active-workout-bar')).toBeNull()

    act(() => {
      useStore.getState().update(s => {
        s.active = { id: 'w2', start: Date.now(), entries: [], cur: 0, backfill: true }
      }, false)
    })
    expect(host.querySelector('#active-workout-bar')).toBeNull()
  })

  it('shows current exercise, elapsed time, and navigates to /workout when clicked', () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date(2026, 9, 5, 18, 0, 0))
      act(() => {
        useStore.getState().update(s => {
          s.active = {
            id: 'a1',
            start: Date.now() - 125_000,
            cur: 0,
            entries: [{ id: 'bench', n: 'Barbell Bench Press', sets: [] }],
          }
        }, false)
      })
      act(() => { root.render(<ActiveWorkoutBar />) })

      const bar = host.querySelector('#active-workout-bar')
      expect(bar).not.toBeNull()
      expect(bar.classList.contains('is-running')).toBe(true)
      expect(document.body.classList.contains('has-active-workout-bar')).toBe(true)
      expect(bar.querySelector('.awb-title').textContent).toBeTruthy()
      expect(bar.querySelector('.awb-time').textContent).toBe('2:05')
      expect(bar.querySelector('.awb-btn svg')?.getAttribute('data-icon')).toBe('pause')

      act(() => { bar.click() })
      expect(mockNav).toHaveBeenCalledWith('/workout')
    } finally {
      vi.useRealTimers()
    }
  })

  it('toggles pause and resume from the circular action button without navigating', () => {
    vi.useFakeTimers()
    try {
      const t0 = new Date(2026, 9, 5, 18, 0, 0).getTime()
      vi.setSystemTime(t0)
      act(() => {
        useStore.getState().update(s => {
          s.active = {
            id: 'a2',
            start: t0 - 60_000,
            cur: 0,
            entries: [{ id: 'custom-1', n: 'Barbell Bench Press', sets: [] }],
          }
        }, false)
      })
      act(() => { root.render(<ActiveWorkoutBar />) })

      const btn = host.querySelector('#active-workout-bar .awb-btn')
      act(() => { btn.click() })

      expect(mockNav).not.toHaveBeenCalled()
      expect(useStore.getState().S.active.pausedAt).toBe(t0)
      expect(host.querySelector('#active-workout-bar').classList.contains('is-paused')).toBe(true)
      expect(host.querySelector('#active-workout-bar .awb-btn svg')?.getAttribute('data-icon')).toBe('play')

      // Advance 30s while paused and resume
      vi.setSystemTime(t0 + 30_000)
      act(() => { host.querySelector('#active-workout-bar .awb-btn').click() })

      expect(mockNav).not.toHaveBeenCalled()
      expect(useStore.getState().S.active.pausedAt).toBeUndefined()
      expect(useStore.getState().S.active.start).toBe(t0 - 60_000 + 30_000)
      expect(host.querySelector('#active-workout-bar').classList.contains('is-running')).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })
})
