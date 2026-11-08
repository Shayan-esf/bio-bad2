// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn(), setRemoteAuth: vi.fn() }))

import { DEF, useStore } from '@store/core/useStore.js'
import { LEGACY_BANK_KEYS } from '@domains/coaching/lib/coach-bank/coach-bank.js'
import { useCoachBank } from './useCoachBank.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const clone = value => JSON.parse(JSON.stringify(value))
const STORE_KEY = 'gym_state_v1'

let host, root, bankApi

function Probe() {
  bankApi = useCoachBank({ coachId: 'coach_test' })
  return null
}

function mountProbe() {
  act(() => root.render(<Probe />))
}

beforeEach(() => {
  localStorage.clear()
  useStore.setState({ S: clone(DEF), user: null, ready: false })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  localStorage.clear()
  useStore.setState({ S: clone(DEF), user: null, ready: false })
})

describe('useCoachBank', () => {
  it('saves a record into the synced trainer document and reads it back by kind', () => {
    mountProbe()

    act(() => {
      bankApi.saveCoachBankItem({
        kind: 'workout',
        title: 'الگوی حجم ۸ هفته',
        payload: { days: [{ title: 'روز ۱' }], split: 'حجم' },
      })
    })

    const saved = useStore.getState().S.trainer.bank
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({ kind: 'workout', coachId: 'coach_test', isCoachBank: true })

    // The same array is what goes to the server and to the device copy.
    expect(JSON.parse(localStorage.getItem(STORE_KEY)).trainer.bank[0].title).toBe('الگوی حجم ۸ هفته')
    expect(bankApi.bankByKind.workout).toHaveLength(1)
  })

  it('deletes a record by id', () => {
    mountProbe()

    let item
    act(() => {
      item = bankApi.saveCoachBankItem({ kind: 'diet', title: 'کات', payload: { targetCalories: 1800 } })
    })
    act(() => bankApi.deleteCoachBankItem(item.id))

    expect(useStore.getState().S.trainer.bank).toHaveLength(0)
    expect(bankApi.bankByKind.diet).toHaveLength(0)
  })

  it('moves the device-only routine library into the bank once, on mount', () => {
    localStorage.setItem(
      LEGACY_BANK_KEYS.routines,
      JSON.stringify([{ id: 'custom_split_1', title: 'الگوی قدیمی', desc: 'حجم', days: [{ title: 'روز ۱' }] }])
    )

    mountProbe()

    const saved = useStore.getState().S.trainer.bank
    expect(saved.map(r => r.id)).toEqual(['cbank_custom_split_1'])
    expect(saved[0].payload.split).toBe('الگوی قدیمی')
    expect(localStorage.getItem(LEGACY_BANK_KEYS.routines)).toBeNull()

    act(() => root.unmount())
    root = createRoot(host)
    mountProbe()
    expect(useStore.getState().S.trainer.bank).toHaveLength(1)
  })

  it('serves the migrated foods to the picker in food-record shape', () => {
    localStorage.setItem(
      LEGACY_BANK_KEYS.foods,
      JSON.stringify([{ id: 'coach_fav_1', nameFa: 'خورش فسنجان', kcalPer100g: 210, category: 'coach_custom' }])
    )

    mountProbe()

    expect(bankApi.coachCustomFoods).toEqual([
      { id: 'coach_fav_1', nameFa: 'خورش فسنجان', kcalPer100g: 210, category: 'coach_custom' },
    ])
  })
})
