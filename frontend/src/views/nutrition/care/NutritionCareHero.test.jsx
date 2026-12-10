// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import NutritionCareHero from './NutritionCareHero.jsx'
import { useUI } from '@store/ui/useUI.js'
import { GoalSettingSheet } from '@domains/goals/index.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('NutritionCareHero', () => {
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

  it('uses CardHeader with edit button that opens GoalSettingSheet on habits tab', () => {
    const S = {
      addons: {
        protein_nutrition: 'active',
        calorie_counter: 'active',
        water_hydration: 'active',
      },
      goals: { habits: { dailyCalories: 2200 } },
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <NutritionCareHero S={S} user={null} today="2026-12-10" isFa={true} />
        </MemoryRouter>
      )
    })

    expect(host.querySelector('.card-header-core')).not.toBeNull()
    expect(host.textContent).toContain('اهداف و روتین‌های امروز')
    expect(host.textContent).toContain('۰ از ۳ هدف')

    const openSheet = vi.spyOn(useUI.getState(), 'openSheet').mockImplementation(() => {})
    try {
      const editBtn = host.querySelector('button[aria-label="ویرایش اهداف تغذیه و خودمراقبتی"]')
      expect(editBtn).not.toBeNull()
      act(() => editBtn.click())
      expect(openSheet).toHaveBeenCalledTimes(1)
      const renderSheet = openSheet.mock.calls[0][0]
      const el = renderSheet(() => {})
      expect(el.type).toBe(GoalSettingSheet)
      expect(el.props.initialTab).toBe('habits')
    } finally {
      openSheet.mockRestore()
    }
  })

  it('caps tiles at 4 cards in at most 2 columns (never 3 or 4 columns)', () => {
    const S = {
      addons: {
        protein_nutrition: 'active',
        calorie_counter: 'active',
        water_hydration: 'active',
        sleep_recovery: 'active',
        caffeine_window: 'active',
      },
      fasting: { enabled: true },
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <NutritionCareHero S={S} user={null} today="2026-12-10" isFa={true} />
        </MemoryRouter>
      )
    })

    const links = host.querySelectorAll('a')
    expect(links).toHaveLength(4)
    const grid = links[0].parentElement
    expect(grid.className).toContain('grid-cols-2')
    expect(grid.className).not.toContain('grid-cols-3')
    expect(grid.className).not.toContain('grid-cols-4')
  })

  it('renders 1 column when only 1 goal is active and spans 3rd card when 3 goals exist', () => {
    const singleS = {
      addons: {
        protein_nutrition: 'active',
        calorie_counter: 'inactive',
        water_hydration: 'inactive',
        sleep_recovery: 'inactive',
        caffeine_window: 'inactive',
      },
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <NutritionCareHero S={singleS} user={null} today="2026-12-10" isFa={true} />
        </MemoryRouter>
      )
    })

    const singleLinks = host.querySelectorAll('a')
    expect(singleLinks).toHaveLength(1)
    expect(singleLinks[0].parentElement.className).toContain('grid-cols-1')

    const threeS = {
      addons: {
        protein_nutrition: 'active',
        calorie_counter: 'active',
        water_hydration: 'active',
        sleep_recovery: 'inactive',
        caffeine_window: 'inactive',
      },
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <NutritionCareHero S={threeS} user={null} today="2026-12-10" isFa={true} />
        </MemoryRouter>
      )
    })

    const threeLinks = host.querySelectorAll('a')
    expect(threeLinks).toHaveLength(3)
    expect(threeLinks[0].parentElement.className).toContain('grid-cols-2')
    expect(threeLinks[2].className).toContain('col-span-2')
  })
})
