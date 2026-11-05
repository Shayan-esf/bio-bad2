// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachTraineePickerSheet from './CoachTraineePickerSheet.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const trainees = [
  { id: 't1', name: 'سهراب مرادی', initials: 'س‌م', phone: '0912111', membershipTier: 'private' },
  { id: 't2', name: 'آرمان رستگار', initials: 'آ‌ر', phone: '0912222', membershipTier: 'semi_private' },
]

let container
let root
let onSelect
let close

beforeEach(() => {
  onSelect = vi.fn()
  close = vi.fn()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = () =>
  act(() =>
    root.render(
      <CoachTraineePickerSheet trainees={trainees} selectedId="t1" onSelect={onSelect} close={close} />
    )
  )

const rows = () => [...container.querySelectorAll('.dossier-sheet-row')]

const type = value => {
  const input = container.querySelector('input[type="search"]')
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  act(() => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('CoachTraineePickerSheet', () => {
  it('lists every trainee with tier and marks the active one', () => {
    render()

    expect(rows()).toHaveLength(2)
    expect(container.textContent).toContain('سهراب مرادی')
    expect(container.textContent).toContain('نیمه‌خصوصی')
    expect(rows()[0].className).toContain('is-active')
  })

  it('filters by name and by phone', () => {
    render()

    type('آرمان')
    expect(rows()).toHaveLength(1)
    expect(container.textContent).toContain('آرمان رستگار')

    type('0912111')
    expect(rows()).toHaveLength(1)
    expect(container.textContent).toContain('سهراب مرادی')

    type('ناموجود')
    expect(container.textContent).toContain('پیدا نشد')
  })

  it('selects and closes', () => {
    render()
    act(() => rows()[1].click())

    expect(onSelect).toHaveBeenCalledWith('t2')
    expect(close).toHaveBeenCalledTimes(1)
  })
})
