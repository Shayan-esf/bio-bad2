// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import NutritionCareHero from './NutritionCareHero.jsx'
import { useUI } from '@store/ui/useUI.js'
import { GoalSettingSheet } from '@domains/goals/index.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('NutritionCareHero', () => {
  let host, root

  beforeEach(async () => {
    await setLang('fa')
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    act(() => root.unmount())
    host.remove()
    await setLang('en')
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
    expect(host.textContent).toContain('اهداف امروز')
    expect(host.querySelectorAll('.care-progress')).toHaveLength(3)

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

  it.each([
    ['active', 'fasting'],
    ['disabled', 'caffeine'],
  ])('shows exactly three illustrated goals when fasting is %s', (status, third) => {
    const addons = {
      protein_nutrition: 'active',
      calorie_counter: 'active',
      water_hydration: 'active',
      sleep_recovery: 'active',
      caffeine_window: 'active',
      fasting_protocol: status,
    }
    act(() => root.render(
      <MemoryRouter>
        <NutritionCareHero S={{ addons }} user={null} today="2026-12-10" isFa />
      </MemoryRouter>
    ))
    const links = host.querySelectorAll('a')
    expect(Array.from(links, link => link.getAttribute('href'))).toEqual(['/hydration', '/sleep', '/' + third])
    expect(host.querySelectorAll('svg.care-symbol')).toHaveLength(3)
    expect(host.querySelectorAll('.care-progress')).toHaveLength(3)
    expect(host.textContent).not.toMatch(/کالری|پروتئین/)
  })

  it.each([
    [['water_hydration', 'fasting_protocol', 'caffeine_window'], ['water', 'fasting', 'caffeine']],
    [['water_hydration', 'caffeine_window'], ['water', 'caffeine', 'cravings']],
    [['sleep_recovery'], ['sleep', 'cravings', 'weight']],
    [[], ['cravings', 'weight', 'training']],
  ])('fills three slots with active add-ons and daily defaults for %j', (active, expected) => {
    const ids = ['water_hydration', 'sleep_recovery', 'fasting_protocol', 'caffeine_window']
    const addons = Object.fromEntries(ids.map(id => [id, active.includes(id) ? 'active' : 'disabled']))
    const today = '2026-12-10'
    const S = { addons, bodyweight: [{ d: today, w: 70 }], workouts: [{ d: today }] }
    act(() => root.render(
      <MemoryRouter>
        <NutritionCareHero S={S} user={null} today={today} isFa />
      </MemoryRouter>
    ))
    expect(Array.from(host.querySelectorAll('a'), el => el.dataset.goal)).toEqual(expected)
    expect(host.querySelectorAll('.care-progress')).toHaveLength(3)
    expect(host.textContent).not.toMatch(/غیرفعال|کالری|پروتئین/)
    expect(host.querySelector('a[href^="/addons/"]')).toBeNull()
    if (!active.length) {
      expect(host.querySelector('a[href="/history"]').textContent).toContain('ثبت شد')
      expect(host.querySelector('a[href="/weight-trend"]').textContent).toContain('ثبت شد')
    }
  })
})
