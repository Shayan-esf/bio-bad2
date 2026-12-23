// @vitest-environment happy-dom
// Issue #71 (the same rule Library and the exercise picker already keep): choosing a body part
// after picking an equipment type must not reset the equipment filter back to "any equipment"
// when the new body part still has exercises under it. MuscleExplorer used to clear it on every
// body-part tap regardless — the only one of the three exercise browsers that did.
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
// The first render indexes all 5,600+ catalogue exercises for search and the muscle map, which
// takes over a second here on its own and longer on a busy runner.
vi.setConfig({ testTimeout: 15000 })
import { createRoot } from 'react-dom/client'
import MuscleExplorer from './MuscleExplorer.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => {
  const state = { S: null }
  state.snapshot = () => ({ S: state.S, user: null, update: mut => { const next = structuredClone(state.S); mut(next); state.S = next } })
  return state
})
vi.mock('@store/core/useStore.js', () => {
  const useStore = selector => selector ? selector(mocks.snapshot()) : mocks.snapshot()
  useStore.getState = mocks.snapshot
  return { useStore }
})

const mounted = []
async function render(props = {}) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  await act(async () => { root.render(<MuscleExplorer {...props} />) })
  await vi.waitFor(() => {
    if (!host.querySelector('[role="button"][aria-label="Chest"]')) throw new Error('waiting for BodyMap')
  })
  return host
}
const chipByText = (host, text) =>
  [...host.querySelectorAll('.chips .chip')].find(b => b.textContent.trim() === text)
const pickMuscle = (host, label) => {
  const el = host.querySelector(`[role="button"][aria-label="${label}"]`)
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

beforeEach(() => {
  mocks.S = {
    unit: 'kg', lang: 'en', body: 'male', routines: [], workouts: [], customEx: [], exWeights: {},
    equipProfiles: [], activeEquipId: null, equipFilterOn: false, favEx: [],
  }
  document.body.innerHTML = ''
})
afterEach(() => { act(() => { mounted.splice(0).forEach(root => root.unmount()) }) })

describe('MuscleExplorer opens the dedicated equipment modal without chip rows', () => {
  it('renders the Equipment button instead of body-part or equipment chip rows', async () => {
    const host = await render()
    expect(host.querySelector('.chips')).toBeNull()
    act(() => { pickMuscle(host, 'Biceps') })

    // Muscle chips, body part chips and inline equipment chips must not exist
    expect(host.querySelectorAll('.chips .chip').length).toBe(0)
    expect(chipByText(host, 'lower arms')).toBeFalsy()
    expect(chipByText(host, 'upper arms')).toBeFalsy()
    expect(chipByText(host, 'Any equipment')).toBeFalsy()
    expect(chipByText(host, 'dumbbell')).toBeFalsy()

    const eqBtn = [...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'Equipment')
    expect(eqBtn, 'Equipment modal trigger button should be rendered').toBeTruthy()
  })
})

describe('MuscleExplorer muscle priority', () => {
  // The chest map counts a triceps dip because the chest assists it. Listing it among the
  // presses read as "chest is not the priority of these exercises" — so assists go last.
  it('lists every lift built for the muscle before the ones where it only assists', async () => {
    const host = await render()
    act(() => { pickMuscle(host, 'Chest') })
    const allLabels = [...host.querySelectorAll('.list .item .ss')]
      .map(el => el.textContent.split('·')[0].trim())
    expect(allLabels).toContain('Primary target')

    const assistTab = [...host.querySelectorAll('[role="tab"]')].find(b => b.textContent.includes('Also trains'))
    expect(assistTab, 'Also trains tab should be available').toBeTruthy()
    act(() => { assistTab.click() })
    const assistLabels = [...host.querySelectorAll('.list .item .ss')]
      .map(el => el.textContent.split('·')[0].trim())
    expect(assistLabels.length).toBeGreaterThan(0)
    expect(assistLabels.every(l => l === 'Also trains')).toBe(true)
  })
})

describe('MuscleExplorer search: the × and live count the Library has (#338)', () => {
  function type(el, value) {
    Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value').set.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
  it('shows a count while narrowed and a × that empties only the text', async () => {
    const host = await render()
    act(() => { pickMuscle(host, 'Biceps') })
    const input = host.querySelector('.search input')
    const count = () => host.querySelector('.search .search-count')
    const clear = () => host.querySelector('.search .clear')
    const rows = () => host.querySelectorAll('.list .item').length
    expect(count()).toBeNull()
    expect(clear()).toBeNull()
    act(() => type(input, 'curl'))
    expect(clear().getAttribute('aria-label')).toBe('Clear')
    expect(Number(count().textContent)).toBeGreaterThan(0)
    expect(rows()).toBe(Math.min(40, Number(count().textContent)))
    act(() => clear().click())
    expect(input.value).toBe('')
    expect(clear()).toBeNull()
    expect(count()).toBeNull()
  })
})
