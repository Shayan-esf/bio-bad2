// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TemptationsDashboard from './TemptationsDashboard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('TemptationsDashboard', () => {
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

  const mockLogs = [
    { id: '1', date: '2026-11-30', itemId: 'fast_food', points: 15, time: '12:00' },
  ]

  it('renders today status with score and count', () => {
    act(() => {
      root.render(
        <TemptationsDashboard
          logs={mockLogs}
          todayIso="2026-11-30"
          onAddLog={vi.fn()}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('وضعیت امروز')
    expect(text).toContain('تعداد ثبت‌های امروز')
    expect(text).toContain('امتیاز امروز')
  })

  it('renders all 8 selectable temptation items', () => {
    act(() => {
      root.render(
        <TemptationsDashboard
          logs={mockLogs}
          todayIso="2026-11-30"
          onAddLog={vi.fn()}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('فست‌فود یا پیتزا')
    expect(text).toContain('غذای چرب')
    expect(text).toContain('شیرینی یا دسر')
    expect(text).toContain('تنقلات ناسالم')
    expect(text).toContain('نمک یا غذای شور')
    expect(text).toContain('سیگار یا قلیان')
    expect(text).toContain('پرخوری')
    expect(text).toContain('امروز به چیزی «نه» نگفتم')
  })

  it('submits a selected item when clicking ثبت', () => {
    const onAddLog = vi.fn()
    act(() => {
      root.render(
        <TemptationsDashboard
          logs={[]}
          todayIso="2026-11-30"
          onAddLog={onAddLog}
        />
      )
    })

    // Find the button for fast_food
    const buttons = Array.from(host.querySelectorAll('button'))
    const fastFoodBtn = buttons.find(b => b.textContent.includes('فست‌فود یا پیتزا'))
    expect(fastFoodBtn).toBeDefined()

    act(() => {
      fastFoodBtn.click()
    })

    // Find submit button
    const submitBtn = buttons.find(b => b.textContent.trim() === 'ثبت')
    expect(submitBtn).toBeDefined()

    act(() => {
      submitBtn.click()
    })

    expect(onAddLog).toHaveBeenCalledWith('fast_food')
  })

  it('renders experiences so far card', () => {
    act(() => {
      root.render(
        <TemptationsDashboard
          logs={mockLogs}
          todayIso="2026-11-30"
          onAddLog={vi.fn()}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('تجربه‌های تاکنون')
    expect(text).toContain('روند ۷ روز اخیر')
    expect(text).toContain('الان وسوسه شدم!')
  })

  it('opens urge-surfing timer and allows logging resistance directly', () => {
    const onAddLog = vi.fn()
    act(() => {
      root.render(
        <TemptationsDashboard
          logs={[]}
          todayIso="2026-12-05"
          onAddLog={onAddLog}
        />
      )
    })

    const startBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('شروع ۳ دقیقه'))
    expect(startBtn).toBeDefined()
    act(() => {
      startBtn.click()
    })

    expect(host.textContent).toContain('جایگزین هوشمند پیشنهادی:')
    const completeBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('موج وسوسه رد شد'))
    expect(completeBtn).toBeDefined()
    act(() => {
      completeBtn.click()
    })

    expect(onAddLog).toHaveBeenCalledWith('sweets')
  })
})
