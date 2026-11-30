// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachRecipePickerModal from './CoachRecipePickerModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('CoachRecipePickerModal', () => {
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

  it('renders modal with recipe list and categories', async () => {
    await act(async () => {
      root.render(
        <CoachRecipePickerModal
          isOpen={true}
          onClose={vi.fn()}
          onSelectRecipe={vi.fn()}
          coachRecipes={[
            {
              id: 'c1',
              title: 'کتلت مرغ رژیمی مربی',
              mealCategory: 'lunch',
              kcal: 380,
              protein: 42,
              carbs: 20,
              fat: 8,
              ingredients: [{ name: 'سینه مرغ' }],
            },
          ]}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('انتخاب دستور پخت و افزودن به برنامه')
    expect(text).toContain('کتلت مرغ رژیمی مربی')
    expect(text).toContain('اوتمیل پروتئینی') // from default healthy recipes
  })

  it('calls onSelectRecipe when recipe is selected', async () => {
    const handleSelect = vi.fn()
    await act(async () => {
      root.render(
        <CoachRecipePickerModal
          isOpen={true}
          onClose={vi.fn()}
          onSelectRecipe={handleSelect}
          coachRecipes={[]}
          targetMealKey="lunch"
        />
      )
    })

    const selectBtns = host.querySelectorAll('button[data-testid^="select-recipe-btn-"]')
    expect(selectBtns.length).toBeGreaterThan(0)

    await act(async () => {
      selectBtns[0].click()
    })

    expect(handleSelect).toHaveBeenCalledTimes(1)
    const [selected, slot] = handleSelect.mock.calls[0]
    expect(selected).toHaveProperty('title')
    expect(slot).toBe('lunch')
  })
})
