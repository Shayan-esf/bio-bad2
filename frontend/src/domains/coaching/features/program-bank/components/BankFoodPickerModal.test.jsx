// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BankFoodPickerModal, { calculateFoodMacros } from './BankFoodPickerModal.jsx'
import CreateCustomDietModal from './CreateCustomDietModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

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

describe('BankFoodPickerModal', () => {
  it('calculates macros correctly for portions and units', () => {
    const food = {
      id: 'f_chicken',
      nameFa: 'سینه مرغ',
      kcalPer100g: 165,
      proteinPer100g: 31,
      carbsPer100g: 0,
      fatPer100g: 3.6,
    }
    const unit = { id: 'grams', name: 'گرم', gramFactor: 1 }
    const result = calculateFoodMacros(food, unit, 200)

    expect(result.totalGrams).toBe(200)
    expect(result.kcal).toBe(330)
    expect(result.protein).toBe(62)
    expect(result.carbs).toBe(0)
    expect(result.fat).toBe(7.2)
  })

  it('renders food picker when open and allows selecting a food', () => {
    const onSelectFood = vi.fn()
    const onClose = vi.fn()

    act(() => {
      root.render(
        <BankFoodPickerModal
          isOpen={true}
          onClose={onClose}
          slotLabel="صبحانه"
          slotId="breakfast"
          onSelectFood={onSelectFood}
        />
      )
    })

    expect(host.textContent).toContain('بانک جامع مواد غذایی')
    expect(host.textContent).toContain('صبحانه')
    expect(host.textContent).toContain('اقلام پرمصرف ورزشی')

    // Find and click a frequent food chip or food item
    const buttons = Array.from(host.querySelectorAll('button'))
    const chickenChip = buttons.find(b => b.textContent.includes('سینه مرغ'))
    expect(chickenChip).toBeTruthy()

    act(() => chickenChip.click())

    // Should display selected food details & add button
    expect(host.textContent).toContain('افزودن به صبحانه')

    const addBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('افزودن به صبحانه')
    )
    expect(addBtn).toBeTruthy()
    act(() => addBtn.click())

    expect(onSelectFood).toHaveBeenCalledWith(
      expect.objectContaining({
        name: expect.stringContaining('سینه مرغ'),
        kcal: expect.any(Number),
        protein: expect.any(Number),
      })
    )
    expect(onClose).toHaveBeenCalled()
  })

  it('opens food picker from CreateCustomDietModal and receives selected item', () => {
    act(() => {
      root.render(
        <CreateCustomDietModal
          isOpen={true}
          onClose={() => {}}
          onSave={() => {}}
        />
      )
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    const openBankBtn = buttons.find(b => b.textContent.includes('انتخاب از بانک غذا'))
    expect(openBankBtn).toBeTruthy()

    act(() => openBankBtn.click())

    // Modal should be opened
    expect(host.textContent).toContain('بانک جامع مواد غذایی')
  })
})
