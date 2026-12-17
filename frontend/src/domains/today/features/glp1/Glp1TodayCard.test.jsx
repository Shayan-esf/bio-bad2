// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { BrowserRouter } from 'react-router-dom'
import { todayISO } from '@shared/lib/i18n/format.js'
import Glp1TodayCard from './Glp1TodayCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

// Mock useStore
vi.mock('@store/core/useStore.js', () => ({
  useStore: vi.fn(selector =>
    selector({
      S: {
        glp1: {
          protocol: { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5 },
          injections: [{ date: new Date().toISOString(), doseMg: 0.5, site: 'abdomen_left' }],
          mealLogs: [],
        },
      },
      update: vi.fn(),
    })
  ),
}))

// Mock useUI
vi.mock('@store/ui/useUI.js', () => ({
  useUI: vi.fn(selector =>
    selector({
      toast: vi.fn(),
      openSheet: vi.fn(),
    })
  ),
}))

describe('Glp1TodayCard', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host.remove()
  })

  it('shows today’s injection and shared intake with one details link', () => {
    const mockS = {
      glp1: {
        protocol: { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5 },
        injections: [{ date: new Date().toISOString(), doseMg: 0.5, site: 'abdomen_left' }],
        mealLogs: [],
      },
      calories: { days: {} },
      hydration: { [todayISO()]: { total: 200, target: 5300 } },
      nutrition: { logs: { [todayISO()]: { protein: 30 } }, targets: { mode: 'manual', manualProtein: 120 } },
    }

    act(() => {
      root.render(
        <BrowserRouter>
          <Glp1TodayCard S={mockS} todayISO={todayISO()} />
        </BrowserRouter>
      )
    })

    expect(host.textContent).toContain('GLP-1')
    expect(host.textContent).toContain('تزریق شمارهٔ ۱ امروز ثبت شد')
    expect(host.textContent).toContain('آب امروز')
    expect(host.textContent).not.toContain('بعداً')
    expect(host.textContent).toContain('پروتئین')
    expect(host.querySelector('[aria-label="پیشرفت هدف آب امروز"]')).not.toBeNull()
    expect(host.querySelectorAll('.care-details li')).toHaveLength(2)
    expect(host.querySelectorAll('.care-fact-caption')).toHaveLength(2)
    expect(host.querySelector('.calorie-track')).toBeNull()
    expect(host.textContent).toContain('از ۱۲۰ گرم')
    expect(host.textContent).toContain('۰٫۲')
    expect(host.textContent).toContain('از ۵٫۳ لیتر')
    expect(host.querySelector('[role="progressbar"][aria-label="پروتئین"]').getAttribute('aria-valuenow')).toBe('25')
    expect(host.querySelectorAll('a')).toHaveLength(1)
    expect(host.querySelector('a').getAttribute('href')).toBe('/glp1')
  })

  it('shows a first-entry state and uses the nutrition fallback target', () => {
    act(() => {
      root.render(<BrowserRouter><Glp1TodayCard S={{}} todayISO="2026-12-02" /></BrowserRouter>)
    })

    expect(host.textContent).toContain('هنوز تزریقی برای این دوره ثبت نشده')
    expect(host.textContent).not.toContain('ثبت حال امروز')
    expect(host.textContent).not.toContain('نوبت تزریق امروز')
    expect(host.textContent).not.toContain('اوزمپیک')
    expect(host.querySelector('[role="progressbar"][aria-label="پروتئین"]').getAttribute('aria-valuenow')).toBe('0')
    expect(host.querySelector('.card-header-core a[href="/glp1"]').getAttribute('aria-label')).toBe('مشاهده جزئیات همراه درمان')
  })
})
