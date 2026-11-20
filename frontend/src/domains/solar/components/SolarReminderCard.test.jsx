// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import SolarReminderCard from './SolarReminderCard.jsx'

let host, root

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
    expect(host.textContent).toContain('فاصله ۴۸h پوست')
    expect(host.textContent).toContain('روشن کردن یادآور')
    expect(host.textContent).toContain('جلسه بعدی آماده است')
    // Time picker should not be visible when off
    expect(host.textContent).not.toContain('ساعت‌های پیشنهادی سولار')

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
    expect(host.textContent).toContain('ساعت‌های پیشنهادی سولار')
    expect(host.textContent).toContain('زمان هشدار پیش از جلسه')
    expect(host.textContent).toContain('فاصله محافظت و ریکاوری پوست')

    // Click preset chip '14:00'
    const preset14 = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('۱۴:۰۰'))
    expect(preset14).toBeDefined()
    act(() => preset14.click())
    expect(onTimeChange).toHaveBeenCalledWith(expect.objectContaining({ time: '14:00' }))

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

  it('expands steppers drawer on tapping time strip and steps hours/minutes', async () => {
    const onTimeChange = vi.fn()
    await renderCard({
      isFa: true,
      reminder: { on: true, time: '18:00', leadTime: 30, intervalDays: 2 },
      onTimeChange,
    })

    // Stepper drawer should be closed initially
    expect(host.querySelector('button[aria-label="افزایش ساعت"]')).toBeNull()

    // Tap time strip to open drawer
    const timeStripBtn = host.querySelector('button[aria-label="تنظیم دقیق ساعت و یادآور"]')
    expect(timeStripBtn).not.toBeNull()
    act(() => timeStripBtn.click())

    // Now stepper buttons are visible
    const incHourBtn = host.querySelector('button[aria-label="افزایش ساعت"]')
    expect(incHourBtn).not.toBeNull()
    act(() => incHourBtn.click())
    // 18 + 1 = 19
    expect(onTimeChange).toHaveBeenCalledWith(expect.objectContaining({ time: '19:00' }))

    const decMinBtn = host.querySelector('button[aria-label="کاهش دقیقه"]')
    expect(decMinBtn).not.toBeNull()
    act(() => decMinBtn.click())
    // 0 - 5 = 55 min, hour 18 - 1 = 17
    expect(onTimeChange).toHaveBeenCalledWith(expect.objectContaining({ time: '17:55' }))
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
