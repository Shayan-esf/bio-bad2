// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fetchFoods } from '@domains/nutrition/lib/calorie/calorie-api.js'
import NutritionQuickAdd from './NutritionQuickAdd.jsx'

vi.mock('@domains/nutrition/lib/calorie/calorie-api.js', () => ({ fetchFoods: vi.fn() }))
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root
beforeEach(() => {
  vi.useFakeTimers()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.useRealTimers()
})

const button = label => [...host.querySelectorAll('button')].find(item => item.textContent.trim() === label)
const input = (element, value) => act(() => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, value)
  element.dispatchEvent(new Event('input', { bubbles: true }))
})

it('logs a shortcut immediately and scales a searched food to the entered portion', async () => {
  const onAdd = vi.fn()
  const preset = { id: 'whey', title: 'وی', proteinGrams: 24 }
  fetchFoods.mockResolvedValue({
    foods: [{ id: 'chicken', nameFa: 'مرغ', proteinPer100g: 30 }],
    total: 1,
  })

  act(() => root.render(<NutritionQuickAdd isFa presets={[preset]} onAdd={onAdd} />))
  act(() => button('وی۲۴ گرم پروتئین').click())
  expect(onAdd).toHaveBeenCalledWith({ title: 'وی', proteinGrams: 24, presetId: 'whey' })

  input(host.querySelector('input[type="search"]'), 'مرغ')
  await act(() => vi.advanceTimersByTimeAsync(200))
  expect(fetchFoods).toHaveBeenCalledWith({ q: 'مرغ', limit: 8 })
  act(() => button('مرغ').click())
  input(host.querySelector('input[inputmode="decimal"]'), '۱۵۰')
  expect(host.textContent).toContain('۴۵ گرم پروتئین')
  act(() => button('ثبت غذا').click())
  expect(onAdd).toHaveBeenLastCalledWith({
    foodId: 'chicken', title: 'مرغ (۱۵۰ گرم)', type: 'protein', amount: 150, unit: 'گرم', proteinGrams: 45,
  })
})
