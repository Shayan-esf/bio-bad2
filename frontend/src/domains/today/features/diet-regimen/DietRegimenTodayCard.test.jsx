// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import DietRegimenTodayCard from './DietRegimenTodayCard.jsx'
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

describe('DietRegimenTodayCard', () => {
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

  it('renders attractive empty state when no diet plan is active', () => {
    const S = { dietPlan: null }

    act(() => {
      root.render(
        <MemoryRouter>
          <DietRegimenTodayCard S={S} todayISO="2026-11-19" />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('برنامه غذایی')
    expect(text).toContain('هنوز برنامه‌ای تنظیم نشده')
    expect(text).not.toContain('کیلوکالری هدف امروز')
    expect(text).toContain('تنظیم و دریافت برنامه رژیم')

    // Find and click the single CTA button
    const ctaBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('تنظیم و دریافت برنامه رژیم')
    )
    expect(ctaBtn).toBeTruthy()
    act(() => {
      ctaBtn.click()
    })
    expect(mockNavigate).toHaveBeenCalledWith('/diet-plan')
  })

  it('renders active regimen day when a plan exists', () => {
    const S = {
      dietPlan: {
        activePlanId: 'p1',
        plans: [
          {
            id: 'p1',
            title: 'رژیم حجم اختصاصی',
            weeklyDays: {
              // Thursday (پنج‌شنبه) is day index 5 in Persian week (starts Saturday 0)
              5: {
                isRestDay: false,
                coachNotes: 'وعده قبل تمرین را جدی بگیرید',
                meals: {
                  breakfast: [{ id: 'm1', name: 'جو دوسر و موز', amount: '۸۰ گرم', kcal: 350, protein: 12, carbs: 65, fat: 5 }],
                  lunch: [{ id: 'm2', name: 'سینه مرغ و کته', amount: '۲۰۰ گرم', kcal: 500, protein: 45, carbs: 60, fat: 8 }],
                  dinner: [{ id: 'm3', name: 'فیله سالمون و بروکلی', amount: '۱۸۰ گرم', kcal: 420, protein: 38, carbs: 10, fat: 22 }],
                  snack: [{ id: 'm4', name: 'شیک وی و بادام', amount: '۱ اسکوپ', kcal: 250, protein: 26, carbs: 12, fat: 10 }],
                },
              },
            },
          },
        ],
      },
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <DietRegimenTodayCard S={S} todayISO="2026-11-19" />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('برنامه غذایی')
    expect(text).toContain('مشاهده برنامه غذایی')
    expect(text).toContain('۴ وعده')
    expect(text).toContain('روز تمرین')
    expect(text).toContain('۱٬۵۲۰')
    expect(text).not.toContain('وعده قبل تمرین را جدی بگیرید')
  })
})
