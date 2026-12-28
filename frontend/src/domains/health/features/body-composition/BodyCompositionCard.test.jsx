// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BodyCompositionCard from './BodyCompositionCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('BodyCompositionCard', () => {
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

  it('renders weight, body fat percent, BMI, and weight unit', () => {
    act(() => {
      root.render(
        <BodyCompositionCard
          weightKg={81.5}
          bodyFatPercent={15.2}
          bmi={23.8}
          unit="kg"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('۸۱.۵') // weight
    expect(text).toContain('۱۵.۲٪') // body fat
    expect(text).toContain('۲۳.۸') // BMI
    expect(text).toContain('کیلوگرم')
    expect(text).toContain('ورزشکاری')
  })

  it('handles custom unit like lb correctly in Persian', () => {
    act(() => {
      root.render(
        <BodyCompositionCard
          weightKg={175}
          unit="lb"
        />
      )
    })
    expect(host.textContent).toContain('پوند')
  })

  it('triggers onClick handler on details button and container click', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<BodyCompositionCard weightKg={78} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات ترکیب بدنی"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.mint')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<BodyCompositionCard weightKg={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('داده‌ای نیست')
    expect(host.querySelector('header p')).toBeNull()
  })
})
