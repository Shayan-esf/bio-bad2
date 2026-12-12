// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { todayISO, fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { bwSheet } from '@app/sheets.jsx'
import TodayWeightCard from './TodayWeightCard.jsx'

vi.mock('@app/sheets.jsx', () => ({ bwSheet: vi.fn() }))

let root
const render = async (bodyweight, options = {}) => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(() => root.render(<TodayWeightCard S={{ bodyweight, ...options }} />))
  return container
}

afterEach(async () => {
  await act(() => root.unmount())
  document.body.replaceChildren()
  vi.clearAllMocks()
})

it('opens the weigh-in sheet from the empty state', async () => {
  const view = await render([])
  view.querySelector('button').click()
  expect(bwSheet).toHaveBeenCalledOnce()
})

it('offers editing today without plotting a single measurement', async () => {
  const view = await render([{ d: todayISO(), w: 80 }], { targetW: 75 })
  expect(view.querySelector('input')).toBeNull()
  expect(view.querySelector('dd').textContent).toContain(fmtNum(5))
  expect(view.querySelector('button').textContent).toMatch(/ویرایش|Edit/)
  view.querySelector('button').click()
  expect(bwSheet).toHaveBeenCalledOnce()
})

it('browses the last 14 readings in date order and keeps the latest weight visible', async () => {
  const entries = Array.from({ length: 15 }, (_, i) => ({
    d: '2025-01-' + String(i + 1).padStart(2, '0'), w: 90 - i,
  }))
  const view = await render([...entries].reverse())
  const slider = view.querySelector('input')
  expect(slider.max).toBe('13')
  expect(view.querySelector('button').textContent).toMatch(/ثبت وزن امروز|Log today/)
  await act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, '0')
    slider.dispatchEvent(new Event('input', { bubbles: true }))
  })
  expect(slider.getAttribute('aria-valuetext')).toContain(fmtDate(entries[1].d))
  expect(view.querySelector('.card-header-core').textContent).toContain(fmtNum(76))
  await act(() => slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
  expect(slider.value).toBe('13')
})

it('keeps a flat trend visible and describes zero change', async () => {
  const view = await render([{ d: '2025-01-01', w: 80 }, { d: '2025-01-02', w: 80 }])
  expect(view.querySelector('input').getAttribute('aria-valuetext')).toMatch(/بدون تغییر|No change/)
  expect(view.innerHTML).not.toContain('NaN')
})
