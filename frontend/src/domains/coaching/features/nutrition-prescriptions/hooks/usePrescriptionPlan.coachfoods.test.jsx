// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn(), setRemoteAuth: vi.fn() }))

import { DEF, useStore } from '@store/core/useStore.js'
import usePrescriptionPlan from './usePrescriptionPlan.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const clone = value => JSON.parse(JSON.stringify(value))
const trainee = { id: 't1', name: 'سهراب مرادی', nutrition: {}, dietPlan: null }

let host, root, plan

function Probe() {
  plan = usePrescriptionPlan({
    selectedTrainee: trainee,
    onSendPlan: vi.fn(),
    onUpdateNutrition: vi.fn(),
  })
  return null
}

beforeEach(() => {
  localStorage.clear()
  useStore.setState({ S: clone(DEF), user: null, ready: false })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => root.render(<Probe />))
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  localStorage.clear()
  useStore.setState({ S: clone(DEF), user: null, ready: false })
})

describe('the coach food library', () => {
  it('saves a hand-made food into the synced bank instead of device storage', () => {
    const food = {
      id: 'coach_fav_1',
      nameFa: 'خورش فسنجان رژیمی',
      category: 'coach_custom',
      kcalPer100g: 180,
    }

    act(() => plan.persistCustomFood(food))

    const bank = useStore.getState().S.trainer.bank
    expect(bank).toHaveLength(1)
    expect(bank[0]).toMatchObject({ kind: 'food', title: 'خورش فسنجان رژیمی' })
    expect(bank[0].payload.kcalPer100g).toBe(180)

    // The picker's "غذاهای من" tab reads the same records back.
    act(() => plan.foodSearch.setSelectedFoodCategory('coach_custom'))
    expect(plan.foodSearch.filteredFoods.map(f => f.nameFa)).toEqual(['خورش فسنجان رژیمی'])

    // The device-only key is no longer written.
    expect(localStorage.getItem('biopad_coach_custom_foods')).toBeNull()
  })

  it('replaces a second version of the same dish instead of doubling it', () => {
    act(() => plan.persistCustomFood({ id: 'a', nameFa: 'خورش فسنجان', kcalPer100g: 210 }))
    act(() => plan.persistCustomFood({ id: 'b', nameFa: 'خورش فسنجان', kcalPer100g: 190 }))

    const bank = useStore.getState().S.trainer.bank
    expect(bank).toHaveLength(1)

    act(() => plan.foodSearch.setSelectedFoodCategory('coach_custom'))
    expect(plan.foodSearch.filteredFoods[0].kcalPer100g).toBe(190)
  })
})
