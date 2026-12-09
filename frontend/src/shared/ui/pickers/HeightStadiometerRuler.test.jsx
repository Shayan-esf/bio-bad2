// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import HeightStadiometerRuler, { HeightPickerField } from './HeightStadiometerRuler.jsx'

describe('HeightStadiometerRuler', () => {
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

  it('renders vertical ruler with Persian digits and anthropometric info', () => {
    act(() => {
      root.render(<HeightStadiometerRuler value={166} gender="male" />)
    })

    expect(container.textContent).toContain('استادیومتر قد بدنی')
    expect(container.textContent).toContain('میانگین جامعه')
    expect(container.textContent).toContain('۱۶۶')

    const slider = container.querySelector('[role="slider"]')
    expect(slider).toBeTruthy()
    expect(slider.getAttribute('aria-valuenow')).toBe('166')
  })

  it('updates height via stepper buttons and vertical keyboard navigation', () => {
    const onChange = vi.fn()
    act(() => {
      root.render(<HeightStadiometerRuler value={175} onChange={onChange} />)
    })

    const incBtn = container.querySelector('button[aria-label="افزایش ۱ سانتی‌متر"]')
    act(() => {
      incBtn.click()
    })
    expect(onChange).toHaveBeenCalledWith(176)

    const slider = container.querySelector('[role="slider"]')
    act(() => {
      slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    expect(onChange).toHaveBeenCalledWith(174)
  })

  it('opens keyboard input dialog and commits typed height', () => {
    const onChange = vi.fn()
    act(() => {
      root.render(<HeightStadiometerRuler value={175} onChange={onChange} />)
    })

    const kbBtn = container.querySelector('button[aria-label="وارد کردن عددی قد"]')
    expect(kbBtn).toBeTruthy()

    act(() => {
      kbBtn.click()
    })

    const dialog = container.querySelector('dialog')
    expect(dialog).toBeTruthy()

    const input = dialog.querySelector('input[type="number"]')
    expect(input).toBeTruthy()

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(input, '166')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const form = dialog.querySelector('form')
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    expect(onChange).toHaveBeenCalledWith(166)
  })

  it('renders HeightPickerField and confirms value from modal', () => {
    const onChange = vi.fn()
    act(() => {
      root.render(<HeightPickerField value={178} onChange={onChange} />)
    })

    expect(container.textContent).toContain('۱۷۸')
    const trigger = container.querySelector('button')
    act(() => {
      trigger.click()
    })

    const confirmBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.type === 'button' && b.textContent.trim() === 'تنظیم'
    )
    expect(confirmBtn).toBeTruthy()
    act(() => {
      confirmBtn.click()
    })

    expect(onChange).toHaveBeenCalledWith(178)
  })
})
