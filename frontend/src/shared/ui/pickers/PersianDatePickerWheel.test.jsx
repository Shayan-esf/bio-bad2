// @vitest-environment happy-dom
import React, { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PersianDatePickerWheel from './PersianDatePickerWheel.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('@app/lib/sound.js', () => ({
  vibrate: vi.fn(),
}))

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

describe('PersianDatePickerWheel', () => {
  it('renders 3 columns for year, month, and day', () => {
    act(() => {
      root.render(
        <PersianDatePickerWheel
          initialDate="1385/06/25"
          onConfirm={vi.fn()}
        />
      )
    })

    const spinbuttons = host.querySelectorAll('[role="spinbutton"]')
    expect(spinbuttons.length).toBe(3)
  })

  it('displays calculated age accurately', () => {
    act(() => {
      root.render(
        <PersianDatePickerWheel
          initialDate="1385/06/25"
          today={{ year: 1405, month: 6, day: 25 }}
          onConfirm={vi.fn()}
        />
      )
    })

    // Born 1385/06/25, today 1405/06/25 -> age is 20
    expect(host.textContent).toContain('۲۰')
  })

  it('calls onConfirm with birthDate and calculated age when confirm button is clicked', () => {
    const onConfirm = vi.fn()
    act(() => {
      root.render(
        <PersianDatePickerWheel
          initialDate="1385/06/25"
          today={{ year: 1405, month: 6, day: 25 }}
          onConfirm={onConfirm}
        />
      )
    })

    const confirmBtn = host.querySelector('button[type="submit"], button.confirm-btn')
    expect(confirmBtn).toBeTruthy()
    act(() => {
      confirmBtn.click()
    })

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onConfirm).toHaveBeenCalledWith({
      birthDate: '1385/06/25',
      age: 20,
      year: 1385,
      month: 6,
      day: 25,
    })
  })

  it('initializes from numeric initialAge when initialDate is missing', () => {
    act(() => {
      root.render(
        <PersianDatePickerWheel
          initialAge={40}
          today={{ year: 1405, month: 1, day: 1 }}
          onConfirm={vi.fn()}
        />
      )
    })

    // 1405 - 40 = 1365
    expect(host.textContent).toContain('۴۰')
  })
})
