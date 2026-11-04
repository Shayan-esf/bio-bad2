// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import FoodScanFlow from './FoodScanFlow.jsx'
import { PlateResult } from './food-scan/plate-result.jsx'
import { calcNutrients } from '../lib/calorie/food-scanner.js'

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
})

describe('the scan sheet', () => {
  it('mounts on the camera stage with one header line and no log controls', () => {
    act(() => {
      root.render(
        <FoodScanFlow
          initialSlot="lunch"
          dayTotals={{ kcal: 800, protein: 0, carbs: 0, fat: 0 }}
          targetKcal={2000}
          onClose={() => {}}
          onConfirmLog={() => {}}
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('اسکن بشقاب')
    expect(text).not.toContain('لوکال و بدون هزینه')
    expect(text).not.toContain('وعده هدف')
    expect(text).not.toContain('هدف روز')
    expect(text).not.toContain('بارکدها را یکی‌یکی بگیرید')
    expect(host.querySelectorAll('button').length).toBeLessThan(12)
  })

  it('shows the plate result without the fake precision badge and swaps on an alternative', () => {
    const ghormeh = {
      id: 'ghormeh_sabzi',
      nameFa: 'قورمه‌سبزی با برنج زعفرانی',
      icon: '🥘',
      kcalPer100g: 175,
      proteinPer100g: 7.2,
      carbsPer100g: 22.4,
      fatPer100g: 6.8,
    }
    const item = { ...ghormeh, foodId: ghormeh.id, amount: 1, unit: 'بشقاب', ...calcNutrients(ghormeh, 400) }
    const scanResult = {
      dishId: ghormeh.id,
      dishNameFa: ghormeh.nameFa,
      icon: '🥘',
      confidence: 0.52,
      alternatives: [{ ...ghormeh, id: 'kuku_sabzi', nameFa: 'کوکو سبزی با زرشک و گردو' }],
    }
    const totals = { kcal: item.kcal, protein: item.protein, carbs: item.carbs, fat: item.fat }
    const picked = vi.fn()
    const logged = vi.fn()

    act(() => {
      root.render(
        <PlateResult
          scanResult={scanResult}
          plateItems={[item]}
          totals={totals}
          quickFoods={[]}
          showAddMenu={false}
          onToggleAddMenu={() => {}}
          searchQuery=""
          onSearchQuery={() => {}}
          onAddFood={() => {}}
          onUpdateGrams={() => {}}
          onDeleteItem={() => {}}
          onPickAlternative={picked}
          onRescan={() => {}}
          onConfirm={logged}
          selectedSlot="lunch"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('قورمه‌سبزی')
    expect(text).not.toContain('پردازش لوکال روی گوشی')
    expect(text).not.toContain('تطبیق با بانک غذای ایرانی')
    expect(text).not.toContain('اجزای تفکیک‌شده')
    expect(text).not.toContain('افزودن جز جدید')

    const chips = [...host.querySelectorAll('button')].filter(b => b.textContent.includes('کوکو سبزی'))
    expect(chips).toHaveLength(1)
    act(() => chips[0].dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(picked).toHaveBeenCalled()
  })
})
