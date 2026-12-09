// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import RestTimer from './RestTimer.jsx'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('@app/lib/sound.js', () => ({ beep: vi.fn(), chime: vi.fn(), vibrate: vi.fn(), alertBuzz: vi.fn() }))

let host, root, originalS

beforeEach(() => {
  vi.useFakeTimers()
  originalS = useStore.getState().S
  useStore.setState({
    S: {
      ...originalS,
      sound: false,
      intraHydrationPacer: true,
      hydration: {},
    },
  })
  useUI.setState({ timer: null, work: null, timerFlashId: 0 })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.render(null))
  useUI.getState().stopRest()
  useUI.getState().stopWork()
  useStore.setState({ S: originalS })
  host.remove()
  vi.useRealTimers()
})

describe('RestTimer without hydration pacer modal', () => {
  it('does not render any intra-workout hydration pacer banner during rest', () => {
    act(() => useUI.getState().startRest(90, 0))
    act(() => root.render(<RestTimer />))

    expect(host.querySelector('.intra-pacer-banner')).toBeNull()
    expect(document.body.classList.contains('resting-pacer')).toBe(false)
  })
})
