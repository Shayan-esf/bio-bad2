// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import MotivationLevelSlider, { MOTIVATION_STATES } from './MotivationLevelSlider.jsx'

describe('MotivationLevelSlider', () => {
  let container
  let root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders with header title and default value 5', () => {
    act(() => {
      root.render(<MotivationLevelSlider value={5} />)
    })

    expect(container.textContent).toContain('انگیزه پیش رو')
    expect(container.textContent).toContain('از ۰ تا ۱۰ چقدر برای شروع انگیزه دارید؟')
    expect(container.textContent).toContain('از ۱۰')
    // 5 in Persian is ۵
    expect(container.textContent).toContain('۵')
    // State 5 reactive text
    expect(container.textContent).toContain('تعادل پایدار')
    expect(container.textContent).toContain('تعادل عالی برای شروع')
  })

  it('reacts dynamically to high fiery state (score 10)', () => {
    act(() => {
      root.render(<MotivationLevelSlider value={10} />)
    })

    expect(container.textContent).toContain('۱۰')
    expect(container.textContent).toContain('اراده شکست‌ناپذیر')
    expect(container.textContent).toContain('انگیزه ۱۰۰٪ و طوفانی!')
  })

  it('reacts dynamically to gentle state (score 1)', () => {
    act(() => {
      root.render(<MotivationLevelSlider value={1} />)
    })

    expect(container.textContent).toContain('۱')
    expect(container.textContent).toContain('بدون استرس')
    expect(container.textContent).toContain('شروع بسیار سبک')
  })

  it('calls onChange and updates state when a number tick is clicked', () => {
    const handleChange = vi.fn()
    act(() => {
      root.render(<MotivationLevelSlider value={5} onChange={handleChange} />)
    })

    const buttons = container.querySelectorAll('button')
    // Button for 8 (Persian ۸)
    const btn8 = Array.from(buttons).find(b => b.textContent.trim() === '۸')
    expect(btn8).toBeTruthy()

    act(() => {
      btn8.click()
    })

    expect(handleChange).toHaveBeenCalledWith(8)
    // Should now reflect state 8
    expect(container.textContent).toContain('۸')
    expect(container.textContent).toContain('بسیار مصمم')
  })
})
