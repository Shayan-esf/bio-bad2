// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import FastingView from '@views/nutrition/FastingView.jsx'
import FastingTodayCard from '@domains/today/features/fasting/FastingTodayCard.jsx'
import { useStore } from '@store/core/useStore.js'
import { DEF } from '@store/core/state.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { DEFAULT_FASTING_STATE } from '@domains/nutrition/lib/fasting/fasting.js'
import { todayISO, isoOf } from '@shared/lib/i18n/format.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const makeS = (patch = {}) => ({
  addons: {},
  fasting: { ...DEFAULT_FASTING_STATE },
  ...patch,
})

describe('FastingView', () => {
  let host, root

  const mount = async (S, showToday = false) => {
    useStore.setState({ S: { ...DEF, ...S }, user: { name: 'تست' } })
    await act(async () => {
      root.render(
        <MemoryRouter>
          <FastingView />
          {showToday && <FastingTodayCard />}
        </MemoryRouter>
      )
    })
  }

  beforeEach(() => {
    localStorage.clear()
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('offers to turn fasting on when the addon is off', async () => {
    await mount(makeS())
    expect(host.textContent).toContain('فستینگ خاموش است')
    expect(host.textContent).toContain('فعال کردن فستینگ')
  })

  it('shows protocol choice and empty history when idle', async () => {
    await mount(makeS({ addons: { fasting_protocol: 'active' } }))
    expect(host.textContent).toContain('شروع از الان')
    expect(host.textContent).toContain('۱۶:۸ بدون صبحانه')
    expect(host.textContent).toContain('سابقه ناشتایی')
    expect(host.textContent).toContain('با پایان اولین ناشتایی')
  })

  it('keeps the trend and settings in their own tabs', async () => {
    await mount(makeS({ addons: { fasting_protocol: 'active' } }))
    const navigation = host.querySelector('nav[aria-label="بخش‌های فستینگ"]')
    const trend = host.querySelector('section[aria-label="روند ناشتایی"]')
    const hero = host.querySelector('.fasting-view .card.blue')
    expect(navigation).toBeTruthy()
    expect(hero.compareDocumentPosition(navigation) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(trend.parentElement.hidden).toBe(true)
    act(() => navigation.querySelectorAll('button')[1].click())
    expect(hero.textContent).toContain('برای شروع آماده است')
    expect(trend.parentElement.hidden).toBe(false)
    expect(host.querySelector('button[role="switch"]').closest('[hidden]')).toBeTruthy()
    act(() => navigation.querySelectorAll('button')[2].click())
    expect(host.querySelector('button[role="switch"]').closest('[hidden]')).toBeNull()
  })

  it('shows real weight history even before a fast is logged', async () => {
    const yesterday = new Date(`${todayISO()}T12:00:00`)
    yesterday.setDate(yesterday.getDate() - 1)
    await mount(makeS({
      addons: { fasting_protocol: 'active' },
      fasting: { ...DEFAULT_FASTING_STATE, protocol: '14_10', history: [] },
      bodyweight: [{ d: isoOf(yesterday), w: 81 }, { d: todayISO(), w: 80.5 }],
    }))
    const trend = host.querySelector('section[aria-label="روند ناشتایی"]')
    expect(trend.textContent).toContain('هنوز ناشتایی پایان‌یافته‌ای ثبت نشده است')
    expect(host.querySelector('section[aria-label="تقویم هفتگی ناشتایی"]')).toBeTruthy()
    expect(host.querySelector('svg[aria-label="نمودار وزن‌های ثبت‌شده"]')).toBeTruthy()
    expect(host.textContent).toContain('روند وزن از کارت وزن خوانده شده است')
  })

  it('shows elapsed time and goal progress for a running fast', async () => {
    await mount(makeS({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: true, startTime: Date.now() - 14 * 3600000, reminder: false },
    }))
    expect(host.textContent).toContain('مانده تا پایان فست')
    expect(host.textContent).toContain('پایان ناشتایی و شروع غذا')
    expect(host.textContent).toContain('شروع فست')
    expect(host.textContent).toContain('زمان سپری‌شده')
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('88')
  })

  it('shows the eating window clocks while eating', async () => {
    await mount(makeS({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: false, startTime: Date.now() - 3600000, reminder: false },
    }))
    expect(host.textContent).toContain('مانده تا پایان پنجره غذا')
    expect(host.textContent).toContain('شروع فست بعدی')
    expect(host.textContent).toContain('شروع غذا')
  })

  it('updates the Today card when an overdue fast is ended from the details page', async () => {
    await mount(makeS({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '14_10', isFasting: true, startTime: Date.now() - 37 * 3600000, reminder: false },
    }), true)
    const today = host.querySelector('section.card.rose')
    expect(today).toBeTruthy()

    const endButton = [...host.querySelectorAll('button')].find(
      button => button.textContent.includes('پایان ناشتایی و شروع غذا'),
    )
    await act(async () => endButton.click())

    expect(today.classList.contains('mint')).toBe(true)
    expect(today.textContent).toContain('پنجره غذا')
    expect(useStore.getState().S.fasting.history).toHaveLength(1)
    expect(host.textContent).toContain('هدف تکمیل شد')
  })

  it('schedules a future fast using the expandable time picker and protocol select', async () => {
    await mount(makeS({ addons: { fasting_protocol: 'active' } }))
    const nav = host.querySelector('nav[aria-label="بخش‌های فستینگ"]')
    await act(async () => nav.querySelectorAll('button')[2].click())

    const tomorrowChip = [...host.querySelectorAll('button')].find(btn => btn.textContent.trim() === 'فردا')
    expect(tomorrowChip).toBeTruthy()
    await act(async () => tomorrowChip.click())

    const timeTrigger = host.querySelector('button[aria-label="ساعت شروع ناشتایی"]')
    expect(timeTrigger.getAttribute('aria-expanded')).toBe('false')
    await act(async () => timeTrigger.click())
    expect(timeTrigger.getAttribute('aria-expanded')).toBe('true')

    const preset21 = [...host.querySelectorAll('button')].find(btn => btn.textContent.trim() === '۲۱:۰۰')
    expect(preset21).toBeTruthy()
    await act(async () => preset21.click())

    const submitBtn = [...host.querySelectorAll('button[type="submit"]')].find(btn => btn.textContent.includes('افزودن به برنامه'))
    expect(submitBtn).toBeTruthy()
    await act(async () => submitBtn.click())

    const savedPlan = useStore.getState().S.fasting.plan
    const plannedDays = Object.keys(savedPlan)
    expect(plannedDays).toHaveLength(1)
    expect(savedPlan[plannedDays[0]].time).toBe('21:00')
  })
})
