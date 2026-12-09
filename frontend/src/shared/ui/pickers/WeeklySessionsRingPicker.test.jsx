// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import WeeklySessionsRingPicker from './WeeklySessionsRingPicker.jsx'

describe('WeeklySessionsRingPicker', () => {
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

  it('renders 7-segment ring and 7 pill buttons with current count', () => {
    act(() => {
      root.render(<WeeklySessionsRingPicker value={4} />)
    })

    expect(container.textContent).toContain('۴')
    expect(container.textContent).toContain('جلسه در هفته')
    const radios = container.querySelectorAll('[role="radio"]')
    expect(radios.length).toBe(7)
    expect(radios[3].getAttribute('aria-checked')).toBe('true')
  })

  it('calls onChange when a session pill is clicked', () => {
    const onChange = vi.fn()
    act(() => {
      root.render(<WeeklySessionsRingPicker value={3} onChange={onChange} />)
    })

    const radios = container.querySelectorAll('[role="radio"]')
    act(() => {
      radios[4].click()
    })
    expect(onChange).toHaveBeenCalledWith(5)
  })

  it('supports 5-segment mode for daily activity level', () => {
    const onChange = vi.fn()
    act(() => {
      root.render(
        <WeeklySessionsRingPicker
          total={5}
          value={3}
          onChange={onChange}
          subtitle="فعالیت متوسط"
          ariaGroupLabel="سطح فعالیت بدنی روزانه"
        />
      )
    })

    expect(container.textContent).toContain('۳')
    expect(container.textContent).toContain('فعالیت متوسط')
    const radios = container.querySelectorAll('[role="radio"]')
    expect(radios.length).toBe(5)
    expect(radios[2].getAttribute('aria-checked')).toBe('true')
  })
})
