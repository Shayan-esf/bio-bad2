// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import NutritionTodayCard from './NutritionTodayCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('NutritionTodayCard Empty State & Goal Configuration', () => {
  let host, root

  beforeEach(() => {
    mockNavigate.mockClear()
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders empty state with CTA when user has not configured goals', () => {
    const S = {
      bodyweight: [{ d: '2026-11-01', w: 80 }],
      nutrition: {
        targets: {
          mode: 'smart',
          proteinPerKg: 2.0,
          manualProtein: 160,
          creatineTarget: 5,
          activeVitamins: ['vit_d3', 'zinc', 'omega3', 'multivitamin'],
          activeMedicalSupplements: [],
        },
        logs: {},
      },
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <NutritionTodayCard S={S} todayISO="2026-11-09" />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('تغذیه و داروی روز')
    expect(host.querySelector('[role="progressbar"]')).toBeNull()
    expect(text).toContain('تنظیم هدف پروتئین و مکمل')
    expect(text).not.toContain('۰ از ۱۶۰ گرم پروتئین')

    // Click CTA button
    const ctaButton = Array.from(host.querySelectorAll('button')).find(button => button.textContent.includes('تنظیم هدف پروتئین و مکمل'))
    expect(ctaButton).toBeTruthy()
    act(() => {
      ctaButton.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(mockNavigate).toHaveBeenCalledWith('/nutrition?tab=settings')
  })

  it('renders standard metric tiles when user has configured targets', () => {
    const S = {
      bodyweight: [{ d: '2026-11-01', w: 80 }],
      nutrition: {
        targets: {
          configured: true,
          mode: 'smart',
          proteinPerKg: 2.0,
          manualProtein: 160,
          creatineTarget: 5,
        },
        logs: {},
      },
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <NutritionTodayCard S={S} todayISO="2026-11-09" />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('تغذیه و داروی روز')
    expect(text).toContain('پروتئین')
    expect(text).toContain('کراتین')
    expect(Array.from(host.querySelectorAll('[role="progressbar"]'), el => el.getAttribute('aria-valuenow'))).toEqual(['0', '0'])
    act(() => host.querySelector('[aria-label="جزئیات بیشتر"]').click())
    expect(mockNavigate).toHaveBeenCalledWith('/nutrition')
  })

  it('renders standard metric tiles when user has logged food or supplements', () => {
    const S = {
      bodyweight: [{ d: '2026-11-01', w: 80 }],
      nutrition: {
        targets: {
          mode: 'smart',
          proteinPerKg: 2.0,
          manualProtein: 160,
          creatineTarget: 5,
        },
        logs: {
          '2026-11-09': {
            protein: 30,
            creatine: 5,
            entries: [{ name: 'Whey', proteinGrams: 30 }],
          },
        },
      },
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <NutritionTodayCard S={S} todayISO="2026-11-09" />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(host.querySelector('[aria-label="کراتین"]').getAttribute('aria-valuenow')).toBe('100')
    expect(text).toContain('۵ از ۵ گرم')
    expect(text).toContain('۳۰ از ۱۶۰')
  })
})
