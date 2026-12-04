// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { BrowserRouter, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { todayISO } from '@shared/lib/i18n/format.js'
import Glp1DetailView from './Glp1DetailView.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const storeMock = vi.hoisted(() => ({ draft: null }))

vi.mock('@store/core/useStore.js', () => ({
  useStore: vi.fn(selector =>
    selector({
      S: {
        bodyweight: [{ d: '2026-11-29', w: 105 }, { d: '2026-11-30', w: 100 }, { d: todayISO(), w: 98 }],
        calories: {
          waterGlassesByDate: { [todayISO()]: 3 },
          days: {
            [todayISO()]: {
              lunch: [
                { id: 'real', nameFa: 'ناهار ثبت‌شده', protein: 30, kcal: 400, fiber: 6 },
                { id: 'planned', nameFa: 'شام برنامه‌ریزی‌شده', protein: 50, kcal: 550, consumed: false },
              ],
            },
          },
        },
        nutrition: {
          targets: { mode: 'manual', manualProtein: 125 },
          logs: { [todayISO()]: { protein: 10, medicalSupplements: ['whey_protein'] } },
        },
        glp1: {
          protocol: { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5 },
          injections: [
            { id: 'inj_first', date: '2026-11-30T12:00:00', doseMg: 0.5, drugId: 'semaglutide' },
            {
              id: 'inj_1',
              date: new Date().toISOString(),
              doseMg: 0.5,
              site: 'abdomen_left',
              drugId: 'semaglutide',
            },
          ],
          mealLogs: [
            {
              id: 'meal_1',
              description: 'فیله مرغ با ماست یونانی',
              portion: 'medium',
              proteinEstimateGrams: 35,
              feedback: 'پروتئین عالی',
              date: '2026-11-30',
            },
          ],
          symptoms: [],
        },
      },
      update: mutate => { mutate(storeMock.draft) },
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

describe('Glp1DetailView', () => {
  let host, root

  beforeEach(() => {
    storeMock.draft = { calories: { waterGlassesByDate: { [todayISO()]: 3 } } }
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host.remove()
  })

  it('renders GLP-1 hub title, tabs and history', () => {
    act(() => {
      root.render(
        <BrowserRouter>
          <Glp1DetailView />
        </BrowserRouter>
      )
    })

    expect(host.textContent).toContain('همیار بیومتابولیک GLP-1')
    expect(host.textContent).toContain('تاریخچه تزریق‌ها')
    expect(host.querySelector('button[aria-label="راهنمای همیار بیومتابولیک"]')).not.toBeNull()
    expect(host.querySelector('a[href="/addons/glp1_companion"]')).toBeNull()
    expect(host.querySelector('[aria-labelledby="glp1-weight-title"]').textContent).toContain('۲ کیلوگرم کاهش وزن')
    const openSection = name => act(() => Array.from(host.querySelectorAll('nav button')).find(button => button.textContent.trim() === name).click())
    expect(host.querySelector('[aria-label="تزریق و پیگیری حال"]').querySelectorAll('button')).toHaveLength(4)
    openSection('روند و بینش')
    const eightWeeks = Array.from(host.querySelectorAll('button')).find(button => button.textContent.trim() === '۸ هفته')
    act(() => eightWeeks.click())
    const chart = host.querySelector('[aria-label="تزریق و پیگیری حال"]')
    expect(chart.querySelectorAll('button')).toHaveLength(8)
    act(() => chart.querySelector('button').click())
    expect(chart.querySelector('button').getAttribute('aria-pressed')).toBe('true')
    expect(host.textContent).toContain('پوشش ثبت حال')
    expect(host.querySelectorAll('nav[aria-label="بخش‌های همیار"] button')).toHaveLength(3)
    openSection('ثبت روزانه')
    expect(host.textContent).toContain('ناهار ثبت‌شده')
    expect(host.textContent).not.toContain('شام برنامه‌ریزی‌شده')
    expect(host.textContent).toContain('فیله مرغ با ماست یونانی')
    expect(host.textContent).toContain('تهوع و احساس پری')
    act(() => Array.from(host.querySelectorAll('fieldset button')).find(button => button.textContent === 'خفیف').click())
    expect(storeMock.draft.glp1.symptoms[0]).toMatchObject({ date: todayISO(), nausea: 1 })
    openSection('تزریق‌ها')
    const settings = Array.from(host.querySelectorAll('summary')).find(summary => summary.textContent === 'تنظیم برنامه تزریق')
    act(() => settings.click())
    const schedule = settings.parentElement.querySelector('form')
    act(() => schedule.querySelector('button[aria-haspopup="dialog"]').click())
    const calendar = document.body.querySelector('[role="dialog"]')
    expect(calendar.parentElement.dir).toBe('rtl')
    act(() => Array.from(calendar.querySelectorAll('button')).find(button => button.textContent.trim() === 'امروز').click())
    expect(schedule.querySelector('input[type="time"]').value).toBe('')
    expect(schedule.querySelector('input[type="datetime-local"]')).toBeNull()
  })

  it('uses shared daily targets and adds water to the same hydration and calorie records', () => {
    act(() => root.render(<BrowserRouter><Glp1DetailView /></BrowserRouter>))

    const proteinCard = host.querySelector('section[aria-labelledby="glp1-protein-title"]')
    const waterCard = host.querySelector('section[aria-labelledby="glp1-water-title"]')
    expect(proteinCard.parentElement).toBe(waterCard.parentElement)
    expect(proteinCard.querySelector('a[href="/calories"]').textContent).toContain('۳۰ گرم')
    expect(proteinCard.querySelector('a[href="/nutrition?tab=log"]').textContent).toContain('۳۴ گرم')
    expect(waterCard.querySelector('a[href="/hydration"]')).not.toBeNull()
    const protein = proteinCard.querySelector('[aria-label="پروتئین ثبت‌شده امروز"]')
    expect(protein.getAttribute('aria-valuenow')).toBe('64')
    expect(protein.getAttribute('aria-valuemax')).toBe('125')
    const water = waterCard.querySelector('[aria-label="آب مصرفی امروز"]')
    expect(water.getAttribute('aria-valuenow')).toBe('750')
    act(() => waterCard.querySelector('button[aria-label="ثبت ۲۵۰ میلی‌لیتر آب"]').click())
    expect(storeMock.draft.hydration[todayISO()].total).toBe(1000)
    expect(storeMock.draft.calories.waterGlassesByDate[todayISO()]).toBe(4)
  })

  it('opens the shared food entry from the GLP-1 page', () => {
    function FoodRoute() {
      return <output>{useLocation().state?.openFoodEntry ? 'manual entry' : 'overview'}</output>
    }

    act(() => root.render(
      <MemoryRouter initialEntries={['/glp1']}>
        <Routes>
          <Route path="/glp1" element={<Glp1DetailView />} />
          <Route path="/calories" element={<FoodRoute />} />
        </Routes>
      </MemoryRouter>
    ))

    const entryLink = Array.from(host.querySelectorAll('a[href="/calories"]')).find(link => link.textContent.trim() === 'ثبت وعده')
    act(() => entryLink.click())
    expect(host.querySelector('output').textContent).toBe('manual entry')
  })
})
