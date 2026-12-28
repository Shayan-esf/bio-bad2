// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CardHeader from './CardHeader.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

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

describe('CardHeader core UI', () => {
  it('hides subtitle by default for a clean single-line card header', () => {
    act(() => {
      root.render(
        <CardHeader
          title="پیشرفت تمرینی"
          subtitle="رکوردها و اضافه‌بار تدریجی"
          icon="dumbbell"
          tone="mint"
          openLabel="تاریخچه"
          onOpen={() => {}}
        />,
      )
    })

    expect(host.querySelector('.card-header-title')?.textContent).toBe('پیشرفت تمرینی')
    expect(host.querySelector('.card-header-sub')).toBeNull()
    expect(host.querySelector('.card-header-squircle--tall')).toBeNull()
  })

  it('shows subtitle when showSubtitle is enabled (e.g. Health cards)', () => {
    act(() => {
      root.render(
        <CardHeader
          title="دمای پوست"
          subtitle="آخرین محاسبه در ۱۲:۴۵"
          showSubtitle
          icon="thermometer"
          tone="amber"
          openLabel="مشاهده دمای پوست"
          onOpen={() => {}}
        />,
      )
    })

    const header = host.querySelector('.card-header-core')
    expect(header?.getAttribute('data-tone')).toBe('amber')
    expect(host.querySelector('.card-header-squircle--tall img[src$="/skin-thermometer.webp"]')).not.toBeNull()
    expect(host.querySelector('.card-header-title')?.textContent).toBe('دمای پوست')
    expect(host.querySelector('.card-header-sub')?.textContent).toBe('آخرین محاسبه در ۱۲:۴۵')
    expect(host.querySelector('.card-header-open-btn')).not.toBeNull()
  })

  it('normalizes tone aliases and invokes onOpen when circular button is clicked', () => {
    const onOpen = vi.fn()
    act(() => {
      root.render(
        <CardHeader
          title="اکسیژن خون"
          subtitle="آخرین محاسبه در ۱۲:۴۵"
          showSubtitle
          icon="drop"
          tone="teal"
          openLabel="جزئیات"
          onOpen={onOpen}
        />,
      )
    })

    expect(host.querySelector('.card-header-core')?.getAttribute('data-tone')).toBe('cyan')
    act(() => {
      host.querySelector('.card-header-open-btn')?.click()
    })
    expect(onOpen).toHaveBeenCalledTimes(1)
  })
})
