// @vitest-environment happy-dom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { fetchFoods } from '@domains/nutrition/lib/calorie/calorie-api.js'
import NutritionSettingsSection from '@domains/today/features/nutrition/components/NutritionSettingsSection.jsx'
import { useUI } from '@store/ui/useUI.js'

vi.mock('@domains/nutrition/lib/calorie/calorie-api.js', () => ({ fetchFoods: vi.fn() }))
globalThis.IS_REACT_ACT_ENVIRONMENT = true
let host, root

afterEach(() => {
  if (root) act(() => root.unmount())
  host?.remove()
  useUI.getState().closeAll()
  vi.useRealTimers()
})

async function mount(foodList = []) {
  vi.useFakeTimers()
  fetchFoods.mockResolvedValue({ foods: foodList })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  const save = vi.fn()
  function Settings() {
    const [presets, setPresets] = useState([])
    const sheets = useUI(state => state.sheets)
    return (
      <>
        <NutritionSettingsSection S={{ bodyweight: [], nutrition: { presets } }} onUpdatePresets={update => {
          const next = update(presets)
          save(next)
          setPresets(next)
        }} />
        {sheets.map(sheet => <div key={sheet.id}>{sheet.render(() => useUI.getState().closeSheet(sheet.id))}</div>)}
      </>
    )
  }
  await act(async () => root.render(<MemoryRouter><Settings /></MemoryRouter>))
  await act(async () => vi.runOnlyPendingTimersAsync())
  return save
}

function type(input, value) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function submit() {
  host.querySelector('form[role="dialog"]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
}

it('opens portion selection and saves the measured serving using the food dataset conversion', async () => {
  const save = await mount([{
    id: 'csv_1003515', nameFa: 'کاله جوش', proteinPer100g: 18, kcalPer100g: 235,
    defaultUnit: '10035152', defaultAmount: 1,
    units: [
      { id: '10035152', labelFa: 'لیوان', gramEquivalent: 220 },
      { id: '10035151810', labelFa: 'گرم', gramEquivalent: 1 },
    ],
  }])
  await act(async () => host.querySelector('button[aria-label="انتخاب مقدار کاله جوش"]').click())
  expect(save).not.toHaveBeenCalled()
  const dialog = host.querySelector('[role="dialog"]')
  expect(dialog.querySelector('select').value).toBe('10035152')
  expect(dialog.querySelectorAll('option')).toHaveLength(2)
  expect(dialog.querySelector('option[value="grams"]').textContent).toBe('گرم')
  await act(async () => type(dialog.querySelector('input'), '۲'))
  expect(dialog.textContent).toContain('۴۴۰ گرم')
  await act(async () => submit())
  expect(save.mock.lastCall[0][0]).toMatchObject({
    foodId: 'csv_1003515', title: 'کاله جوش (۲ لیوان)', amount: 2, unit: 'لیوان', unitId: '10035152',
    grams: 440, proteinGrams: 79.2, kcal: 1034,
  })
  expect(host.querySelector('[role="dialog"]')).toBeNull()
})

it('opens manual entry immediately and saves a shortcut with Persian decimal input', async () => {
  const save = await mount()
  const manual = [...host.querySelectorAll('button')].find(button => button.textContent.trim() === 'تعریف دستی')
  await act(async () => manual.click())
  const dialog = host.querySelector('[role="dialog"]')
  const [name, protein] = dialog.querySelectorAll('input')
  expect(dialog.querySelector('button[type="submit"]').disabled).toBe(true)
  await act(async () => { type(name, 'شیک خانگی'); type(protein, '۲۵٫۵') })
  await act(async () => submit())
  expect(save.mock.lastCall[0][0]).toMatchObject({ title: 'شیک خانگی', proteinGrams: 25.5, creatineGrams: 0 })
  expect(host.querySelector('[role="dialog"]')).toBeNull()
  expect(host.querySelector('#nutrition-presets-heading').textContent).toContain('۱ مورد')
})
