// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GoalSettingSheet from './GoalSettingSheet.jsx'
import { DEFAULT_GOALS } from '../lib/goals-model.js'
import { useStore } from '@store/core/useStore.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const typeInto = (input, value) => {
  const desc = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')
  desc.set.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

const buttonByText = (host, text) =>
  Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes(text))

describe('GoalSettingSheet — 1RM target list', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)

    useStore.setState({
      S: {
        bodyweight: [{ d: '2026-11-01', w: 80 }],
        goals: {
          ...DEFAULT_GOALS,
          type: 'fat_loss',
          startWeightKg: 80,
          targetWeightKg: 75,
          performance: {
            ...DEFAULT_GOALS.performance,
            target1RM: {
              bench_press: { labelFa: 'پرس سینه هالتر', targetKg: 100, exerciseId: '0025' },
              pull_up: { labelFa: 'بارفیکس', targetKg: 20, exerciseId: '0039' },
            },
          },
        },
      },
    })
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('persists adds and removals when the goal is saved', () => {
    act(() => root.render(<GoalSettingSheet initialTab="strength" close={vi.fn()} />))

    // The saved list is shown, not the hardcoded four lifts.
    expect(host.textContent).toContain('بارفیکس')
    expect(host.textContent).not.toContain('اسکوات پا')

    // Remove an existing lift…
    act(() => host.querySelector('button[aria-label="حذف بارفیکس"]').click())

    // …then add a custom one.
    act(() => host.querySelector('[data-testid="add-1rm-target-btn"]').click())
    act(() => {
      typeInto(host.querySelector('[data-testid="custom-exercise-name-input"]'), 'هیپ تراست')
      typeInto(host.querySelector('[data-testid="custom-exercise-kg-input"]'), '120')
    })
    act(() => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    act(() => buttonByText(host, 'ذخیره اهداف').click())

    const saved = useStore.getState().S.goals.performance.target1RM
    expect(saved.pull_up).toBeUndefined()
    expect(saved.bench_press.targetKg).toBe(100)
    expect(Object.values(saved).some(v => v.labelFa === 'هیپ تراست' && v.targetKg === 120)).toBe(true)
  })

  it('saves a fitness goal without forcing a weight target or milestones', () => {
    act(() => root.render(<GoalSettingSheet initialTab="macro" close={vi.fn()} />))

    const goalTypes = host.querySelectorAll('button[aria-pressed]')
    act(() => goalTypes[3].click())
    const weightToggle = host.querySelector('input[type="checkbox"]')
    expect(weightToggle.checked).toBe(true)
    act(() => weightToggle.click())
    act(() => buttonByText(host, 'ذخیره اهداف').click())

    const state = useStore.getState().S
    expect(state.goals.type).toBe('fitness')
    expect(state.goals.targetWeightKg).toBeNull()
    expect(state.goals.milestones).toEqual([])
    expect(state.targetW).toBeNull()
  })

  it('saves a personal daily habit in the goal editor', () => {
    act(() => root.render(<GoalSettingSheet initialTab="habits" close={vi.fn()} />))
    act(() => typeInto(host.querySelector('input[aria-label="نام عادت جدید"]'), 'قدم زدن عصر'))
    act(() => typeInto(host.querySelector('input[min="1000"]'), '8500'))
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
    act(() => buttonByText(host, 'ذخیره اهداف').click())

    expect(useStore.getState().S.goals.habits.custom.some(habit => habit.labelFa === 'قدم زدن عصر')).toBe(true)
    expect(useStore.getState().S.goals.activity.steps).toBe(8500)
  })
})
