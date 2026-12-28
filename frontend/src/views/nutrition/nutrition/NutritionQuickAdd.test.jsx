// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { fetchFoods } from '@domains/nutrition/lib/calorie/calorie-api.js'
import NutritionQuickAdd from './NutritionQuickAdd.jsx'

vi.mock('@domains/nutrition/lib/calorie/calorie-api.js', () => ({ fetchFoods: vi.fn() }))
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root
beforeEach(async () => {
  await setLang('fa')
  vi.useFakeTimers()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(async () => {
  act(() => root.unmount())
  host.remove()
  vi.useRealTimers()
  await setLang('en')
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
    foods: [{
      id: 'chicken',
      nameFa: 'مرغ',
      categoryFa: 'پروتئین',
      kcalPer100g: 165,
      proteinPer100g: 30,
      carbsPer100g: 0,
      fatPer100g: 3.6,
    }],
    total: 1,
  })

  act(() => root.render(<NutritionQuickAdd isFa presets={[preset]} onAdd={onAdd} />))
  act(() => button('وی۲۴ گرم پروتئین').click())
  expect(onAdd).toHaveBeenCalledWith({ title: 'وی', proteinGrams: 24, presetId: 'whey' })

  input(host.querySelector('input[type="search"]'), 'مرغ')
  await act(() => vi.advanceTimersByTimeAsync(200))
  expect(fetchFoods).toHaveBeenCalledWith({ q: 'مرغ', limit: 8 })
  expect(host.textContent).toContain('پروتئین / ۱۰۰ گرم')
  expect(host.textContent).toContain('۳۰ گرم')
  expect(host.textContent).toContain('۱۶۵')
  act(() => host.querySelector('button[aria-label="انتخاب مقدار مرغ"]').click())
  input(host.querySelector('input[inputmode="decimal"]'), '۱۵۰')
  expect(host.textContent).toContain('۴۵ گرم پروتئین')
  act(() => button('ثبت کالری').click())
  expect(onAdd).toHaveBeenLastCalledWith({
    foodId: 'chicken', title: 'مرغ (۱۵۰ گرم)', type: 'protein', amount: 150, unit: 'گرم', proteinGrams: 45,
  })
})

it('falls back to a category-based or default SVG icon when preset icon is missing or invalid', () => {
  const presets = [
    { id: 'steak', title: 'استیک', icon: '🥩', foodSnapshot: { category: 'fitness_protein' } },
    { id: 'salad', title: 'سالاد', foodSnapshot: { category: 'fruits_salads' } },
    { id: 'plain', title: 'میان‌وعده' },
  ]
  act(() => root.render(<NutritionQuickAdd isFa presets={presets} onAdd={vi.fn()} />))
  const icons = [...host.querySelectorAll('.card-icon-squircle.neutral')].map(el => el.querySelector('svg')?.dataset.icon || ({ 'dumbbell-3d.webp': 'dumbbell', 'nutrition-apple.webp': 'apple' })[el.querySelector('img')?.getAttribute('src')?.split('/').pop()])
  expect(icons).toEqual(['dumbbell', 'leaf', 'apple'])
})
