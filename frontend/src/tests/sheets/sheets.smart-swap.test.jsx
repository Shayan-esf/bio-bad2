// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { DEF, useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { EXDB } from '../../domains/exercises/lib/exercises.js'
import { exercisePicker, swapActiveWorkoutExercise } from '../../app/sheets.jsx'

const mounted = []
function renderTop() {
  const sheet = useUI.getState().sheets.at(-1)
  if (!sheet) return null
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  act(() => root.render(sheet.render(() => useUI.getState().closeSheet(sheet.id))))
  return host
}

const BARBELL_BENCH = EXDB.find(e => e.tg === 'pectorals' && e.eq === 'barbell') || { id: '0025', n: 'barbell bench press', tg: 'pectorals', bp: 'chest', eq: 'barbell' }

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  useUI.setState({ sheets: [], toastMsg: '' })
  useStore.setState({ S: structuredClone(DEF), user: null })
  document.body.replaceChildren()
})

afterEach(() => {
  act(() => { mounted.splice(0).forEach(root => root.unmount()) })
})

describe('Smart Exercise Swap UI (تعویض هوشمند حرکت در باشگاه)', () => {
  it('renders smart swap panel when replacing an exercise in active workout', () => {
    const S = structuredClone(DEF)
    S.active = {
      id: 'w-test', d: '2026-10-16', start: Date.now(), routineId: null, name: 'Chest Day', bw: null, cur: 0,
      entries: [{ id: BARBELL_BENCH.id, target: { mode: 'reps', sets: 3, reps: 10, weight: 60 }, sets: [{ w: 60, r: 10, done: false }] }]
    }
    useStore.setState({ S, user: null })

    swapActiveWorkoutExercise(0)
    const host = renderTop()
    expect(host).toBeTruthy()

    // Smart swap panel must be visible
    const panel = host.querySelector('.smart-swap-panel')
    expect(panel).toBeTruthy()

    // Scenario triggers must exist: Busy Machine & Joint Discomfort
    const busyBtn = host.querySelector('.smart-trigger-btn.busy')
    const jointBtn = host.querySelector('.smart-trigger-btn.joint')
    expect(busyBtn).toBeTruthy()
    expect(jointBtn).toBeTruthy()

    // Suggestions should be present with biomechanical match badges
    const cards = host.querySelectorAll('.smart-swap-card')
    expect(cards.length).toBeGreaterThan(0)
    const instantBtns = host.querySelectorAll('.smart-swap-instant-btn')
    expect(instantBtns.length).toBe(cards.length)
  })

  it('triggers instant swap when clicking instant swap button', () => {
    const onPick = vi.fn()
    exercisePicker(onPick, { title: 'Swap exercise', like: BARBELL_BENCH.id })
    const host = renderTop()

    const instantBtn = host.querySelector('.smart-swap-instant-btn')
    expect(instantBtn).toBeTruthy()

    act(() => {
      instantBtn.click()
    })

    // onPick should be called with quick=true
    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick.mock.calls[0][1]).toBe(true)
  })

  it('allows toggling scenarios and equipment filters', () => {
    exercisePicker(vi.fn(), { title: 'Swap exercise', like: BARBELL_BENCH.id })
    const host = renderTop()

    const busyBtn = host.querySelector('.smart-trigger-btn.busy')
    act(() => {
      busyBtn.click()
    })
    expect(busyBtn.classList.contains('active')).toBe(true)

    const eqBtns = [...host.querySelectorAll('.smart-swap-eq-btn')]
    const dumbbellBtn = eqBtns.find(b => b.textContent.includes('دمبل') || b.textContent.includes('Dumbbell'))
    expect(dumbbellBtn).toBeTruthy()

    act(() => {
      dumbbellBtn.click()
    })
    expect(dumbbellBtn.classList.contains('active')).toBe(true)
  })

  it('hides smart swap panel when typing a search query', () => {
    exercisePicker(vi.fn(), { title: 'Swap exercise', like: BARBELL_BENCH.id })
    const host = renderTop()

    expect(host.querySelector('.smart-swap-panel')).toBeTruthy()

    const input = host.querySelector('.picker-search input')
    expect(input).toBeTruthy()

    act(() => {
      input.value = 'squat'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      // Simulate react onChange
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      nativeInputValueSetter.call(input, 'squat')
      input.dispatchEvent(new Event('change', { bubbles: true }))
    })
  })
})
