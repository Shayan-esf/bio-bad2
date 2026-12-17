// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BloodPressureCard from './BloodPressureCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('BloodPressureCard', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders systolic, diastolic, pulse, and optimal status', () => {
    act(() => {
      root.render(
        <BloodPressureCard
          systolic={120}
          diastolic={80}
          pulse={65}
          status="optimal"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('۱۲۰') // systolic
    expect(text).toContain('۸۰') // diastolic
    expect(text).toContain('۶۵') // pulse
    expect(text).toContain('فشار خون ایده‌آل')
  })

  it('triggers onClick callback on details button and container click', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<BloodPressureCard systolic={118} diastolic={78} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات فشار خون"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.indigo')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<BloodPressureCard systolic={null} diastolic={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('بدون داده')
    expect(host.querySelector('header p')).toBeNull()
  })
})
