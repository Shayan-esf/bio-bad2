// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { BrowserRouter } from 'react-router-dom'
import { todayISO } from '@shared/lib/i18n/format.js'
import Glp1DetailView from './Glp1DetailView.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const storeMock = vi.hoisted(() => ({ draft: null, openSheet: vi.fn() }))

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
          protocol: { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5, courseWeeks: 12 },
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

vi.mock('@store/ui/useUI.js', () => ({
  useUI: Object.assign(vi.fn(selector =>
    selector({
      toast: vi.fn(),
      openSheet: vi.fn(),
    })
  ), { getState: () => ({ openSheet: storeMock.openSheet }) }),
}))

describe('Glp1DetailView', () => {
  let host, root

  beforeEach(() => {
    storeMock.draft = {
      calories: { waterGlassesByDate: { [todayISO()]: 3 } },
      nutrition: { logs: {}, targets: { mode: 'manual', manualProtein: 125 } },
      glp1: { protocol: { drugId: 'semaglutide', currentDoseMg: 0.5 }, injections: [], symptoms: [] },
    }
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host.remove()
  })

  it('renders Fasting-style Today / Trends / Settings tabs and switches sections cleanly', async () => {
    act(() => {
      root.render(
        <BrowserRouter>
          <Glp1DetailView />
        </BrowserRouter>
      )
    })

    const openTab = name => act(() => {
      Array.from(host.querySelectorAll('nav[aria-label="بخش‌های همیار"] button'))
        .find(button => button.textContent.trim() === name)
        .click()
    })

    expect(host.textContent).toContain('همراه درمان GLP-1')
    expect(host.querySelector('button[aria-label="راهنمای همراه درمان GLP-1"]')).not.toBeNull()
    expect(host.querySelector('a[href="/addons/glp1_companion"]')).toBeNull()
    expect(host.querySelectorAll('nav[aria-label="بخش‌های همیار"] button')).toHaveLength(3)

    // Default tab is Today: phase guide, muscle/fiber/electrolyte, meals, symptoms, remaining course
    expect(host.textContent).toContain('خلاصه دوره')
    expect(host.textContent).toContain('مجموع دوز ثبت‌شده۱ میلی‌گرم')
    expect(host.textContent).toContain('روند وزن و دوز ثبت‌شده')
    expect(host.textContent).toContain('تزریق‌های اخیر')
    const summaryActions = host.querySelectorAll('section[aria-label="خلاصهٔ دوره"] button')
    expect(summaryActions).toHaveLength(1)
    expect(summaryActions[0].textContent.trim()).toBe('ثبت تزریق')
    expect(host.querySelector('.glp1-shot-dock')).toBeNull()
    expect(host.textContent).toContain('۱۰ نوبت')
    expect(host.textContent).toContain('راهنمای عملی امروز')
    expect(host.textContent).toContain('پیشنهاد چرخش محل تزریق بعدی')
    expect(host.textContent).toContain('محافظت از عضله و گوارش')
    expect(host.textContent).toContain('ناهار ثبت‌شده')
    expect(host.textContent).not.toContain('شام برنامه‌ریزی‌شده')
    expect(host.textContent).toContain('فیله مرغ با ماست یونانی')
    expect(host.textContent).toContain('تهوع و احساس پری')

    // Quick-toggle electrolyte syncs to shared S.hydration
    const electrolyteBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('ثبت الکترولیت امروز'))
    act(() => electrolyteBtn.click())
    expect(storeMock.draft.hydration[todayISO()].electrolytes).toContain('electrolytes')

    // Log a symptom on Today tab
    act(() => Array.from(host.querySelectorAll('fieldset button')).find(button => button.textContent === 'خفیف').click())
    expect(storeMock.draft.glp1.symptoms[0]).toMatchObject({ date: todayISO(), nausea: 1 })

    // Switch to Trends tab: weight SVG, drug level SVG, effectiveness, site rotation, doctor report, history
    openTab('روند')
    expect(host.querySelector('[aria-labelledby="glp1-weight-title"]').textContent).toContain('۲ کیلوگرم کاهش وزن')
    expect(host.querySelector('svg[aria-label="نمودار خطی وزن‌های ثبت‌شده در دوره GLP-1"]')).not.toBeNull()
    expect(host.querySelector('svg[aria-label="منحنی سطح فعال دارو"]')).not.toBeNull()
    expect(host.textContent).toContain('تحلیل اثرگذاری دارو')
    expect(host.querySelector('section[aria-label="چرخش محل تزریق"]')).not.toBeNull()
    expect(host.textContent).toContain('گزارش ویزیت پزشک')
    expect(host.textContent).toContain('تاریخچه تزریق‌ها')
    const eightWeeks = Array.from(host.querySelectorAll('button')).find(button => button.textContent.trim() === '۸ هفته')
    act(() => eightWeeks.click())
    const chart = host.querySelector('[aria-label="تزریق و پیگیری حال"]')
    expect(chart.querySelectorAll('button')).toHaveLength(8)
    act(() => chart.querySelector('button').click())
    expect(chart.querySelector('button').getAttribute('aria-pressed')).toBe('true')

    // Switch to Settings tab: course record, pen stock, titration, duration, shared targets, archive
    openTab('تنظیمات')
    expect(host.textContent).toContain('پرونده دوره و داروی دریافتی')
    expect(host.textContent).toContain('موجودی قلم / ویال فعلی')
    expect(host.textContent).toContain('برنامه تیتراسیون')
    expect(host.textContent).toContain('مدت دوره و زمان‌بندی تزریق')
    expect(host.textContent).toContain('نیازهای روزانه و اهداف مشترک')
    const medicationEditor = host.querySelector('#glp1-medication-editor')
    const editMedication = host.querySelector('[aria-controls="glp1-medication-editor"]')
    expect(medicationEditor.hidden).toBe(true)
    act(() => editMedication.click())
    expect(medicationEditor.hidden).toBe(false)
    expect(medicationEditor.textContent).not.toContain('داروهای دیگر')
    act(() => editMedication.click())
    expect(medicationEditor.hidden).toBe(true)
    const receivedDrugPicker = host.querySelector('button[aria-labelledby~="glp1-received-drug-label"]')
    expect(host.querySelector('[aria-controls="glp1-other-drugs"]')).toBeNull()
    act(() => receivedDrugPicker.click())
    expect(medicationEditor.hidden).toBe(true)
    expect(storeMock.openSheet).toHaveBeenCalledWith(expect.any(Function))
    storeMock.openSheet.mockClear()
    expect(host.textContent).toContain('قطع دوره')
    const penTotalToggle = Array.from(host.querySelectorAll('button')).find(button => button.textContent.includes('تعداد کل دوزهای هر قلم'))
    act(() => penTotalToggle.click())
    const fourDosesBtn = Array.from(host.querySelectorAll('button')).find(button => button.textContent.trim() === '۴ دوز')
    act(() => fourDosesBtn.click())
    expect(storeMock.draft.glp1.protocol.penDosesTotal).toBe(4)
    expect(storeMock.draft.glp1.protocol.penDosesRemaining).toBe(4)
    const courseWeeksToggle = Array.from(host.querySelectorAll('button')).find(button => button.textContent.includes('مدت دوره (هفته)'))
    act(() => courseWeeksToggle.click())
    const sixteenWeeksBtn = Array.from(host.querySelectorAll('button')).find(button => button.textContent.trim() === '۱۶ هفته')
    act(() => sixteenWeeksBtn.click())
    expect(storeMock.draft.glp1.protocol.courseWeeks).toBe(16)

    // Verify Persian date picker in schedule form
    const schedule = host.querySelector('section[aria-label="مدت دوره و برنامه تزریق"] form')
    act(() => schedule.querySelector('button[aria-haspopup="dialog"]').click())
    const calendar = document.body.querySelector('[role="dialog"]')
    expect(calendar.parentElement.dir).toBe('rtl')
    const todayBtn = Array.from(calendar.querySelectorAll('button')).find(button => ['امروز', 'Today'].includes(button.textContent.trim()))
    expect(todayBtn).toBeDefined()
    act(() => todayBtn.click())
    await vi.waitFor(() => expect(storeMock.openSheet).toHaveBeenCalled())
    expect(schedule.querySelector('input[type="datetime-local"]')).toBeNull()
  })

  it('shares water and protein data bidirectionally with hydration, calories, and nutrition stores', () => {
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

    // Quick-add water writes to shared hydration and calories stores
    act(() => waterCard.querySelector('button[aria-label="ثبت ۲۵۰ میلی‌لیتر آب"]').click())
    expect(storeMock.draft.hydration[todayISO()].total).toBe(1000)
    expect(storeMock.draft.calories.waterGlassesByDate[todayISO()]).toBe(4)

    // Quick-add protein writes to shared nutrition logs store
    act(() => proteinCard.querySelector('button[aria-label="ثبت ۲۰ گرم پروتئین"]').click())
    expect(storeMock.draft.nutrition.logs[todayISO()].protein).toBe(20)
    expect(storeMock.draft.nutrition.logs[todayISO()].entries).toHaveLength(1)
  })

  it('omits the standalone meal entry shortcut from the GLP-1 page', () => {
    act(() => root.render(<BrowserRouter><Glp1DetailView /></BrowserRouter>))

    const entryLink = Array.from(host.querySelectorAll('a[href="/calories"]')).find(link => link.textContent.trim() === 'ثبت وعده')
    expect(entryLink).toBeUndefined()
  })
})
