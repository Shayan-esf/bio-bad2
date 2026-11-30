// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachCustomRecipeModal from './CoachCustomRecipeModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('CoachCustomRecipeModal', () => {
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

  it('renders modal when open with initial fields and categories', async () => {
    await act(async () => {
      root.render(
        <CoachCustomRecipeModal
          isOpen={true}
          onClose={vi.fn()}
          onSave={vi.fn()}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('ساخت دستور پخت و غذای اختصاصی مربی')
    expect(text).toContain('عنوان دستور پخت')
    expect(text).toContain('مواد لازم و ترکیبات')
    expect(text).toContain('مراحل تهیه و پخت')
    expect(text).toContain('ذخیره در بانک دستورهای مربی')
  })

  it('calculates macro totals dynamically when ingredients change', async () => {
    const handleSave = vi.fn()
    await act(async () => {
      root.render(
        <CoachCustomRecipeModal
          isOpen={true}
          onClose={vi.fn()}
          onSave={handleSave}
          initialRecipe={{
            title: 'اوتمیل موزی',
            mealCategory: 'breakfast',
            ingredients: [
              { id: '1', name: 'جو دوسر', amount: '۵۰ گرم', kcal: 180, protein: 7, carbs: 32, fat: 3 },
              { id: '2', name: 'شیر', amount: '۱ لیوان', kcal: 120, protein: 8, carbs: 12, fat: 4 },
            ],
          }}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('۳۰۰') // total kcal = 180 + 120
    expect(text).toContain('۱۵') // total protein = 7 + 8
  })

  it('triggers onSave with compiled recipe object', async () => {
    const handleSave = vi.fn()
    await act(async () => {
      root.render(
        <CoachCustomRecipeModal
          isOpen={true}
          onClose={vi.fn()}
          onSave={handleSave}
          initialRecipe={{
            title: 'سینه مرغ گریل رژیمی',
            mealCategory: 'lunch',
            ingredients: [
              { id: '1', name: 'فیله مرغ', amount: '۲۰۰ گرم', kcal: 260, protein: 46, carbs: 0, fat: 4 },
            ],
            instructions: ['فیله را گریل کنید.'],
          }}
        />
      )
    })

    const saveBtn = host.querySelector('button[data-testid="save-custom-recipe-btn"]')
    expect(saveBtn).toBeTruthy()

    await act(async () => {
      saveBtn.click()
    })

    expect(handleSave).toHaveBeenCalledTimes(1)
    const saved = handleSave.mock.calls[0][0]
    expect(saved.title).toBe('سینه مرغ گریل رژیمی')
    expect(saved.kcal).toBe(260)
    expect(saved.protein).toBe(46)
  })
})
