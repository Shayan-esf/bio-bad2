// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import TactileWeightScaleDial from './TactileWeightScaleDial.jsx'

describe('TactileWeightScaleDial', () => {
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

  it('renders current and target weights without emoji and with aligned slider', () => {
    act(() => {
      root.render(
        <TactileWeightScaleDial
          weight={130}
          targetWeight={124.6}
          initialTab="current"
          heightCm={178}
          gender="male"
        />
      )
    })

    expect(container.textContent).toContain('تنظیم وزن فعلی')
    expect(container.textContent).toContain('۱۳۰')
    expect(container.textContent).toContain('۱۲۴.۶')
    expect(container.textContent).not.toContain('⚖️')

    const slider = container.querySelector('[role="slider"]')
    expect(slider).toBeTruthy()
    expect(slider.getAttribute('dir')).toBe('ltr')
    expect(slider.getAttribute('aria-valuenow')).toBe('130')
  })

  it('updates weight via stepper buttons and direct keyboard dialog with decimal precision', () => {
    const onWeightChange = vi.fn()
    act(() => {
      root.render(
        <TactileWeightScaleDial
          weight={130}
          targetWeight={124.6}
          onWeightChange={onWeightChange}
        />
      )
    })

    const incBtn = container.querySelector('button[aria-label="افزایش ۱ کیلوگرم"]')
    act(() => {
      incBtn.click()
    })
    expect(onWeightChange).toHaveBeenCalledWith(131)

    const kbBtn = container.querySelector('button[aria-label="وارد کردن عددی وزن"]')
    act(() => {
      kbBtn.click()
    })

    const dialog = container.querySelector('dialog')
    const input = dialog.querySelector('input[type="number"]')
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(input, '126.4')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const form = dialog.querySelector('form')
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    expect(onWeightChange).toHaveBeenCalledWith(126.4)
  })
})
