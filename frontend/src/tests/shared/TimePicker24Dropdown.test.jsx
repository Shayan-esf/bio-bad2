// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import TimePicker24Dropdown from '@shared/ui/TimePicker24Dropdown.jsx'

describe('TimePicker24Dropdown', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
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

  it('renders trigger with 24-hour time and opens popover on click', async () => {
    const onChange = vi.fn()

    await act(async () => {
      root.render(
        <TimePicker24Dropdown
          label="ساعت شروع"
          value="14:30"
          onChange={onChange}
        />
      )
    })

    const triggerBtn = container.querySelector('button')
    expect(triggerBtn).not.toBeNull()
    expect(triggerBtn.textContent).toContain('۱۴:۳۰')

    // Click trigger to open dropdown
    await act(async () => {
      triggerBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Verify popover elements are rendered
    expect(container.textContent).toContain('ساعت انتخابی:')
    expect(container.textContent).toContain('ساعت (۲۴h)')
    expect(container.textContent).toContain('دقیقه')

    // Select hour 16
    const buttons = Array.from(container.querySelectorAll('button'))
    const hour16Btn = buttons.find(b => b.textContent.trim() === '۱۶')
    expect(hour16Btn).toBeDefined()

    await act(async () => {
      hour16Btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(onChange).toHaveBeenCalledWith('16:30')
  })
})
