// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import RestTimer from './RestTimer.jsx'
import { useUI } from '../../store/ui/useUI.js'
import { useStore } from '../../store/core/useStore.js'
import { todayISO } from '../../lib/i18n/format.js'
import { intraWorkoutWaterTotal } from '../../lib/hydration/hydration-model.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../lib/app/sound.js', () => ({ beep: vi.fn(), chime: vi.fn(), vibrate: vi.fn(), alertBuzz: vi.fn() }))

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

const mount = () => act(() => root.render(<RestTimer />))

describe('RestTimer Intra-Workout Hydration Pacer', () => {
  it('renders hydration pacer banner during set rest period', () => {
    act(() => useUI.getState().startRest(90, 0))
    mount()

    const banner = host.querySelector('.intra-pacer-banner')
    expect(banner).not.toBeNull()

    const btns = [...host.querySelectorAll('.intra-pacer-btn')]
    expect(btns).toHaveLength(2)
    expect(btns[0].textContent).toContain('150ml')
    expect(btns[1].textContent).toContain('200ml')
  })

  it('logs 150ml intra-workout hydration on button tap', () => {
    act(() => useUI.getState().startRest(90, 0))
    mount()

    const btns = [...host.querySelectorAll('.intra-pacer-btn')]
    act(() => btns[0].click())

    const S = useStore.getState().S
    const today = todayISO()
    expect(intraWorkoutWaterTotal(S, today)).toBe(150)
    expect(S.hydration[today].logs[0].type).toBe('intra_workout')
  })

  it('logs 200ml intra-workout hydration and accumulates total', () => {
    act(() => useUI.getState().startRest(90, 0))
    mount()

    const btns = [...host.querySelectorAll('.intra-pacer-btn')]
    act(() => btns[0].click()) // +150
    act(() => btns[1].click()) // +200

    const S = useStore.getState().S
    const today = todayISO()
    expect(intraWorkoutWaterTotal(S, today)).toBe(350)
  })

  it('dismisses banner for the current rest when close icon is clicked', () => {
    act(() => useUI.getState().startRest(90, 0))
    mount()

    expect(host.querySelector('.intra-pacer-banner')).not.toBeNull()
    const closeBtn = host.querySelector('.intra-pacer-close')
    act(() => closeBtn.click())

    expect(host.querySelector('.intra-pacer-banner')).toBeNull()

    // Next rest period re-enables the banner
    act(() => useUI.getState().startRest(60, 1))
    mount()
    expect(host.querySelector('.intra-pacer-banner')).not.toBeNull()
  })

  it('does not render banner if intraHydrationPacer is disabled in settings', () => {
    useStore.setState({
      S: {
        ...useStore.getState().S,
        intraHydrationPacer: false,
      },
    })
    act(() => useUI.getState().startRest(90, 0))
    mount()

    expect(host.querySelector('.intra-pacer-banner')).toBeNull()
  })

  it('does not render banner during switch-sides pause or work timer', () => {
    act(() => useUI.getState().startRest(10, 0, { kind: 'switch' }))
    mount()
    expect(host.querySelector('.intra-pacer-banner')).toBeNull()

    act(() => useUI.getState().startWork(30, 'Plank', () => {}))
    mount()
    expect(host.querySelector('.intra-pacer-banner')).toBeNull()
  })
})
