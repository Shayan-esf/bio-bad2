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

const dietRecord = {
  id: 'cbank_diet_1',
  kind: 'diet',
  title: 'رژیم کات تابستانی',
  subtitle: 'نسخهٔ سهراب',
  payload: {
    title: 'رژیم کات تابستانی',
    notes: 'آب زیاد، پرهیز از شیرینی',
    targetCalories: 2400,
    proteinGrams: 190,
    carbsGrams: 220,
    fatsGrams: 70,
    waterTargetLiters: 3,
    dietaryRestrictions: ['lactose_free'],
    weeklyDays: {
      0: {
        dayName: 'شنبه',
        isRestDay: false,
        targetKcal: 2400,
        coachNotes: '',
        mealNotes: {},
        meals: { breakfast: [{ name: 'سفیده تخم‌مرغ' }], lunch: [], dinner: [], snack: [] },
      },
    },
  },
}

let host, root, plan, toast, onUpdateNutrition

function Probe() {
  plan = usePrescriptionPlan({
    selectedTrainee: trainee,
    onSendPlan: vi.fn(),
    onUpdateNutrition,
    toast,
  })
  return null
}

beforeEach(() => {
  localStorage.clear()
  useStore.setState({ S: clone(DEF), user: null, ready: false })
  toast = vi.fn()
  onUpdateNutrition = vi.fn()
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

describe('the coach diet and supplement bank doors inside the prescription studio', () => {
  it('saves the working plan as a diet template with one sample day', () => {
    act(() => plan.handleCaloriesChange('2600'))
    act(() => plan.handleProteinChange('200'))

    act(() => plan.bank.handleSavePlanToDietBank())

    const record = useStore.getState().S.trainer.bank.find(item => item.kind === 'diet')
    expect(record.payload.targetCalories).toBe(2600)
    expect(record.payload.proteinGrams).toBe(200)
    expect(Object.keys(record.payload.weeklyDays || {})).toEqual(['0'])
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('بانک رژیم'))
  })

  it('loads a template into the targets and the day being edited', () => {
    act(() => plan.bank.handleApplyDietBankRecord(dietRecord))

    expect(plan.caloriesInput).toBe('2400')
    expect(plan.proteinInput).toBe('190')
    expect(plan.carbsInput).toBe('220')
    expect(plan.fatsInput).toBe('70')
    expect(plan.waterInput).toBe('3')
    expect(plan.dietaryRestrictions).toEqual(['lactose_free'])
    expect(plan.weeklyDays[0].meals.breakfast).toHaveLength(1)
    expect(onUpdateNutrition).toHaveBeenCalled()
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('رژیم کات تابستانی'))
  })

  it('leaves the other six days alone when a template only carries a sample day', () => {
    const before = clone(plan.weeklyDays[3])

    act(() => plan.bank.handleApplyDietBankRecord(dietRecord))

    expect(clone(plan.weeklyDays[3])).toEqual(before)
  })

  it('saves the supplement protocol into the bank without touching the biopad stacks', () => {
    act(() => plan.setSupplements([{ name: 'کراتین', dosage: '۵ گرم', timing: 'بعد از تمرین' }]))

    act(() => plan.bank.handleSaveStackToBank())

    const record = useStore.getState().S.trainer.bank.find(item => item.kind === 'supplement')
    expect(record.payload.supplements).toEqual([{ name: 'کراتین', dosage: '۵ گرم', timing: 'بعد از تمرین' }])
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('بانک مکمل'))
  })
})
