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
  const savePresets = vi.fn()
  const addIntake = vi.fn()
  function Settings() {
    const [presets, setPresets] = useState([])
    const sheets = useUI(state => state.sheets)
    return (
      <>
        <NutritionSettingsSection
          S={{ bodyweight: [], nutrition: { presets } }}
          onUpdatePresets={update => {
            const next = update(presets)
            savePresets(next)
            setPresets(next)
          }}
          onAddFoodToIntake={addIntake}
        />
        {sheets.map(sheet => <div key={sheet.id}>{sheet.render(() => useUI.getState().closeSheet(sheet.id))}</div>)}
      </>
    )
  }
  await act(async () => root.render(<MemoryRouter><Settings /></MemoryRouter>))
  await act(async () => vi.runOnlyPendingTimersAsync())
  return { savePresets, addIntake }
}

function type(input, value) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function submit() {
  host.querySelector('form[role="dialog"]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
}

const sampleFood = {
  id: 'csv_1003515', nameFa: 'کاله جوش', icon: '🌿', categoryFa: 'غذای سنتی',
  proteinPer100g: 18, kcalPer100g: 235, carbsPer100g: 12, fatPer100g: 9,
  defaultUnit: '10035152', defaultAmount: 1,
  units: [
    { id: '10035152', labelFa: 'لیوان', gramEquivalent: 220 },
    { id: '10035151810', labelFa: 'گرم', gramEquivalent: 1 },
  ],
}

it('shows rich food cards when clicking quick access search and saves to presets, not intake', async () => {
  const { savePresets, addIntake } = await mount([sampleFood])
  const quickSearch = host.querySelector('input[aria-label="جست‌وجو برای ثبت سریع"]')
  await act(async () => quickSearch.click())
  const quickButton = host.querySelector('button[aria-label="افزودن کاله جوش به ثبت سریع"]')
  expect(quickButton).not.toBeNull()
  const card = quickButton.closest('li')
  expect(card.textContent).toContain('🌿')
  expect(card.textContent).toContain('کالری / ۱۰۰ گرم')
  expect(card.textContent).toContain('پروتئین / ۱۰۰ گرم')
  await act(async () => quickButton.click())
  expect(savePresets).not.toHaveBeenCalled()
  const dialog = host.querySelector('[role="dialog"]')
  expect(dialog.querySelector('button[type="submit"]').textContent.trim()).toBe('افزودن به ثبت سریع')
  expect(dialog.querySelector('select').value).toBe('10035152')
  expect(dialog.querySelectorAll('option')).toHaveLength(2)
  expect(dialog.querySelector('option[value="grams"]').textContent).toBe('گرم')
  await act(async () => type(dialog.querySelector('input'), '۲'))
  expect(dialog.textContent).toContain('۴۴۰ گرم')
  await act(async () => submit())
  expect(addIntake).not.toHaveBeenCalled()
  expect(savePresets.mock.lastCall[0][0]).toMatchObject({
    foodId: 'csv_1003515', title: 'کاله جوش (۲ لیوان)', amount: 2, unit: 'لیوان', unitId: '10035152',
    grams: 440, proteinGrams: 79.2, kcal: 1034,
  })
  expect(host.querySelector('[role="dialog"]')).toBeNull()
})

it('opens food-bank portion modal from food bank list and saves to intake, not presets', async () => {
  const { savePresets, addIntake } = await mount([sampleFood])
  await act(async () => host.querySelector('button[aria-label="انتخاب مقدار کاله جوش"]').click())
  const dialog = host.querySelector('[role="dialog"]')
  expect(dialog.querySelector('button[type="submit"]').textContent.trim()).toBe('ثبت مصرف امروز')
  await act(async () => type(dialog.querySelector('input'), '۲'))
  await act(async () => submit())
  expect(savePresets).not.toHaveBeenCalled()
  expect(addIntake).toHaveBeenCalledWith(expect.objectContaining({
    foodId: 'csv_1003515', nameFa: 'کاله جوش', amount: 2, unit: 'لیوان',
    grams: 440, proteinGrams: 79.2, kcal: 1034,
  }))
  expect(host.querySelector('[role="dialog"]')).toBeNull()
})

it('opens quick-preset manual modal and saves a shortcut with Persian decimal input', async () => {
  const { savePresets, addIntake } = await mount()
  const presetsDetails = host.querySelector('#nutrition-presets-heading').closest('details')
  const manual = [...presetsDetails.querySelectorAll('button')].find(button => button.textContent.trim() === 'ثبت دستی')
  await act(async () => manual.click())
  const dialog = host.querySelector('[role="dialog"]')
  expect(dialog.querySelector('button[type="submit"]').textContent.trim()).toBe('ذخیره در ثبت سریع')
  const [name, protein] = dialog.querySelectorAll('input')
  expect(dialog.querySelector('button[type="submit"]').disabled).toBe(true)
  await act(async () => { type(name, 'شیک خانگی'); type(protein, '۲۵٫۵') })
  await act(async () => submit())
  expect(addIntake).not.toHaveBeenCalled()
  expect(savePresets.mock.lastCall[0][0]).toMatchObject({ title: 'شیک خانگی', proteinGrams: 25.5, creatineGrams: 0 })
  expect(host.querySelector('[role="dialog"]')).toBeNull()
  expect(host.querySelector('#nutrition-presets-heading').textContent).toContain('۱ مورد')
})

it('opens food-bank manual modal and logs directly to today intake', async () => {
  const { savePresets, addIntake } = await mount()
  const foodBankHeader = host.querySelector('#nutrition-food-bank-title').closest('header')
  const manual = [...foodBankHeader.querySelectorAll('button')].find(button => button.textContent.trim() === 'ثبت دستی')
  await act(async () => manual.click())
  const dialog = host.querySelector('[role="dialog"]')
  expect(dialog.querySelector('button[type="submit"]').textContent.trim()).toBe('ثبت مصرف امروز')
  const [name, protein] = dialog.querySelectorAll('input')
  await act(async () => { type(name, 'املت'); type(protein, '۱۸') })
  await act(async () => submit())
  expect(savePresets).not.toHaveBeenCalled()
  expect(addIntake).toHaveBeenCalledWith(expect.objectContaining({
    nameFa: 'املت', title: 'املت', proteinGrams: 18, creatineGrams: 0,
  }))
  expect(host.querySelector('[role="dialog"]')).toBeNull()
})
