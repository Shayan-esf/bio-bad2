// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachDietBankPickerModal from './CoachDietBankPickerModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const dietRecord = {
  id: 'cbank_diet_1',
  kind: 'diet',
  title: 'رژیم کات تابستانی',
  subtitle: 'نسخهٔ سهراب',
  payload: {
    title: 'رژیم کات تابستانی',
    targetCalories: 2400,
    proteinGrams: 190,
    carbsGrams: 220,
    fatsGrams: 70,
    weeklyDays: { 0: { dayName: 'شنبه', meals: { breakfast: [{ name: 'سفیده تخم‌مرغ' }], lunch: [], dinner: [], snack: [] } } },
  },
}

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

function render(props = {}) {
  const callbacks = {
    onClose: vi.fn(),
    onApplyRecord: vi.fn(),
    onSaveCurrentPlan: vi.fn(),
  }
  act(() =>
    root.render(
      <CoachDietBankPickerModal
        isOpen
        onClose={callbacks.onClose}
        records={[dietRecord]}
        currentPlanTitle="رژیم هایپرتروفی"
        onApplyRecord={callbacks.onApplyRecord}
        onSaveCurrentPlan={callbacks.onSaveCurrentPlan}
        {...props}
      />
    )
  )
  return callbacks
}

const buttonByText = text =>
  [...host.querySelectorAll('button')].find(b => b.textContent.includes(text))

const deepestByText = text =>
  [...host.querySelectorAll('*')].filter(el => el.textContent.includes(text)).pop()

describe('CoachDietBankPickerModal', () => {
  it('shows the coach templates with their targets', () => {
    render()

    expect(host.textContent).toContain('رژیم کات تابستانی')
    expect(host.textContent).toContain('۲۴۰۰ کیلوکالری')
    expect(host.textContent).toContain('۱۹۰g پروتئین')
  })

  it('loads a template and closes', () => {
    const { onApplyRecord, onClose } = render()

    act(() => deepestByText('رژیم کات تابستانی').click())

    expect(onApplyRecord).toHaveBeenCalledWith(dietRecord)
    expect(onClose).toHaveBeenCalled()
  })

  it('offers saving the plan being edited, naming it in the button', () => {
    const { onSaveCurrentPlan } = render()

    act(() => buttonByText('رژیم هایپرتروفی').click())

    expect(onSaveCurrentPlan).toHaveBeenCalled()
  })

  it('explains an empty bank instead of an empty list', () => {
    render({ records: [] })

    expect(host.textContent).toContain('هنوز رژیمی در بانک خودتان ذخیره نکرده‌اید')
  })
})
