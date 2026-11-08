// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn().mockResolvedValue(null), setRemoteAuth: vi.fn() }))

import { DEF, useStore } from '@store/core/useStore.js'
import NutritionPrescriptionSection from './NutritionPrescriptionSection.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const clone = value => JSON.parse(JSON.stringify(value))
const trainee = {
  id: 't1',
  name: 'سهراب مرادی',
  nutrition: { targetCalories: 2600, supplements: [] },
  dietPlan: null,
}

let host, root

beforeEach(() => {
  localStorage.clear()
  useStore.setState({
    S: clone(DEF),
    user: null,
    ready: false,
  })
  useStore.getState().update(draft => {
    draft.trainer = draft.trainer || {}
    draft.trainer.bank = [
      {
        id: 'cbank_diet_1',
        kind: 'diet',
        title: 'رژیم کات تابستانی',
        subtitle: 'نسخهٔ سهراب',
        payload: { title: 'رژیم کات تابستانی', targetCalories: 2400, proteinGrams: 190, weeklyDays: { 0: { dayName: 'شنبه', meals: { breakfast: [{ name: 'سفیده تخم‌مرغ' }], lunch: [], dinner: [], snack: [] } } } },
      },
    ]
  })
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

function render() {
  act(() =>
    root.render(
      <NutritionPrescriptionSection
        selectedTrainee={trainee}
        onSendPlan={vi.fn()}
        onUpdateNutrition={vi.fn()}
      />
    )
  )
}

const buttonByText = text =>
  [...host.querySelectorAll('button')].find(b => b.textContent.includes(text))

describe('the diet studio bank doors', () => {
  it('opens the coach diet bank from the header', () => {
    render()

    act(() => buttonByText('از بانک رژیم من').click())

    expect(host.textContent).toContain('بانک رژیم‌های آمادهٔ مربی')
    expect(host.textContent).toContain('رژیم کات تابستانی')
  })

  it('shows the coach supplement protocols on the one-click rail', () => {
    useStore.getState().update(draft => {
      draft.trainer.bank.push({
        id: 'cbank_sup_1',
        kind: 'supplement',
        title: 'استک مکمل سهراب',
        payload: { supplements: [{ name: 'کراتین', dosage: '۵ گرم', timing: 'بعد از تمرین', method: 'با آب' }] },
      })
    })

    render()

    expect(host.textContent).toContain('استک مکمل سهراب')
  })
})
