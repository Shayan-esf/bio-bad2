// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachKpiDetailSheet from './CoachKpiDetailSheet.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const metric = {
  key: 'atRisk',
  label: 'در خطر ریزش',
  value: 2,
  unit: 'نفر',
  icon: 'warning',
}

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = props => act(() => root.render(<CoachKpiDetailSheet {...props} />))

describe('CoachKpiDetailSheet', () => {
  it('explains the metric and how it is counted', () => {
    render({ metric, close: vi.fn() })

    expect(container.textContent).toContain('در خطر ریزش')
    expect(container.textContent).toContain('۲')
    expect(container.textContent).toContain('نفر')
    expect(container.textContent).toContain('نشانه‌های ریزش')
    expect(container.textContent).toContain('مبنای شمارش:')
  })

  it.each([
    ['activeTrainees', 'شاگردان فعال', 'پرونده‌شان فعال است'],
    ['atRisk', 'در خطر ریزش', 'نشانه‌های ریزش'],
    ['pendingCheckins', 'ارزیابی معلق', 'منتظر فیدبک شماست'],
    ['expiringPlans', 'تمدید و سهمیه', 'تا ۴ روز دیگر تمام می‌شود'],
    ['classes', 'کلاس‌های در جریان', 'کلاس‌های گروهی'],
    ['pendingRequests', 'درخواست‌های جدید', 'هنوز بررسی نشده‌اند'],
  ])('covers the %s metric', (key, label, phrase) => {
    render({ metric: { ...metric, key, label }, close: vi.fn() })

    expect(container.textContent).toContain(label)
    expect(container.textContent).toContain(phrase)
  })

  it('closes from the close button', () => {
    const close = vi.fn()
    render({ metric, close })

    const button = container.querySelector('button[aria-label="بستن"]')
    act(() => button.click())
    expect(close).toHaveBeenCalled()
  })

  it('does not crash on an unknown metric', () => {
    render({ metric: { key: 'mystery', label: 'شاخص ناشناس', value: 7 }, close: vi.fn() })

    expect(container.textContent).toContain('شاخص ناشناس')
    expect(container.textContent).toContain('۷')
    expect(container.textContent).not.toContain('NaN')
  })
})
