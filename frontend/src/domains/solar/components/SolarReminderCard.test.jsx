// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import SolarReminderCard from './SolarReminderCard.jsx'

let host, root

beforeAll(async () => {
  await setLang('fa')
})

afterAll(async () => {
  await setLang('en')
})

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const renderCard = async (props = {}) =>
  act(async () => {
    root.render(<SolarReminderCard {...props} />)
  })

describe('SolarReminderCard', () => {
  it('renders correctly when reminder is off', async () => {
    const onToggle = vi.fn()
    await renderCard({
      isFa: true,
      nextLabel: 'جلسه بعدی آماده است',
      reminder: { on: false, time: '18:00' },
      onToggle,
    })

    expect(host.textContent).toContain('زمان‌بندی جلسه سولار بعدی')
    expect(host.textContent).toContain('یادآور خاموش')
    expect(host.textContent).toContain('جلسه بعدی آماده است')
    // Time picker should not be visible when off
    expect(host.textContent).not.toContain('ساعت‌های پرکاربرد')

    // Click toggle button
    const toggleBtn = host.querySelector('button[aria-pressed="false"]')
    expect(toggleBtn).not.toBeNull()
    act(() => toggleBtn.click())
    expect(onToggle).toHaveBeenCalledWith({ on: true })
  })

  it('renders time runner and presets when reminder is on', async () => {
    const onTimeChange = vi.fn()
    const onToggle = vi.fn()
    await renderCard({
      isFa: true,
      reminder: { on: true, time: '18:00', leadTime: 30, intervalDays: 2 },
      coachName: 'سهراب',
      onToggle,
      onTimeChange,
    })

    expect(host.textContent).toContain('با مربی سهراب')
    expect(host.textContent).toContain('یادآور ۱۸:۰۰')

    // Open time presets drawer
    const changeBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('تغییر'))
    expect(changeBtn).toBeDefined()
    act(() => changeBtn.click())
    expect(host.textContent).toContain('ساعت‌های پرکاربرد')

    // Click preset chip '14:00'
    const preset14 = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('۱۴:۰۰'))
    expect(preset14).toBeDefined()
    act(() => preset14.click())
    expect(onTimeChange).toHaveBeenCalledWith(expect.objectContaining({ time: '14:00' }))

    // Open advanced intervals & alert timing drawer
    const advBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('تنظیم فاصله جلسات و زمان هشدار')
    )
    expect(advBtn).toBeDefined()
    act(() => advBtn.click())
    expect(host.textContent).toContain('زمان هشدار لوسیون و آب:')
    expect(host.textContent).toContain('فاصله استراحت بین جلسات:')

    // Click lead-time chip '15m before'
    const leadTime15 = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('۱۵ دقیقه قبل'))
    expect(leadTime15).toBeDefined()
    act(() => leadTime15.click())
    expect(onTimeChange).toHaveBeenCalledWith(expect.objectContaining({ leadTime: 15 }))

    // Click interval chip 'هر ۳ روز'
    const interval3 = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('هر ۳ روز'))
    expect(interval3).toBeDefined()
    act(() => interval3.click())
    expect(onTimeChange).toHaveBeenCalledWith(expect.objectContaining({ intervalDays: 3 }))
  })

  it('expands steppers drawer on tapping change and steps hours/minutes', async () => {
    const onTimeChange = vi.fn()
    await renderCard({
      isFa: true,
      reminder: { on: true, time: '18:00', leadTime: 30, intervalDays: 2 },
      onTimeChange,
    })

    // Stepper drawer should be closed initially
    expect(host.querySelector('button[aria-label="افزایش ساعت"]')).toBeNull()

    // Tap change button to open drawer
    const changeBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('تغییر'))
    expect(changeBtn).toBeDefined()
    act(() => changeBtn.click())

    // Now stepper buttons are visible
    const incHourBtn = host.querySelector('button[aria-label="افزایش ساعت"]')
    expect(incHourBtn).not.toBeNull()
    act(() => incHourBtn.click())
    // 18 + 1 = 19
    expect(onTimeChange).toHaveBeenCalledWith(expect.objectContaining({ time: '19:00' }))

    const decMinBtn = host.querySelector('button[aria-label="کاهش دقیقه"]')
    expect(decMinBtn).not.toBeNull()
    act(() => decMinBtn.click())
    // 0 - 5 wraps to 55 min on the current hour (18)
    expect(onTimeChange).toHaveBeenCalledWith(expect.objectContaining({ time: '18:55' }))
  })

  it('toggles smart pre-session checklist drawer', async () => {
    await renderCard({
      isFa: true,
      reminder: { on: true, time: '18:00' },
    })

    expect(host.textContent).not.toContain('نوشیدن حداقل ۵۰۰ میلی‌لیتر آب')

    const tipsToggle = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('چک‌لیست و توصیه‌های هوشمند قبل از جلسه')
    )
    expect(tipsToggle).toBeDefined()
    act(() => tipsToggle.click())

    expect(host.textContent).toContain('نوشیدن حداقل ۵۰۰ میلی‌لیتر آب')
    expect(host.textContent).toContain('عینک محافظ UV')
  })
})
