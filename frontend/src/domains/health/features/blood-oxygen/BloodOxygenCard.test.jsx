// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BloodOxygenCard from './BloodOxygenCard.jsx'
import { _setLangState } from '../../../../lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('BloodOxygenCard', () => {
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

  it('renders SpO2 percentage, minimum night saturation, and optimal status', () => {
    act(() => {
      root.render(
        <BloodOxygenCard
          spo2={99}
          minNightSpo2={96}
          status="optimal"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('۹۹') // spo2
    expect(text).toContain('۹۶') // min night spo2
    expect(text).toContain('اشباع بهینه و عالی')
    expect(text).toContain('کمینه شب')
  })

  it('handles card and detail button click events', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<BloodOxygenCard spo2={98} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات اکسیژن خون"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.cyan')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<BloodOxygenCard spo2={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('هنوز داده‌ای ثبت نشده است')
  })
})
