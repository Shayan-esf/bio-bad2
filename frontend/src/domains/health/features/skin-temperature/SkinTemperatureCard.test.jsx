// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SkinTemperatureCard from './SkinTemperatureCard.jsx'
import { _setLangState } from '../../../../lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('SkinTemperatureCard', () => {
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

  it('renders temperature delta, baseline, and stable status', () => {
    act(() => {
      root.render(
        <SkinTemperatureCard
          deltaCelsius={0.3}
          baselineCelsius={36.5}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('+۰.۳') // delta
    expect(text).toContain('۳۶.۵°C') // baseline
    expect(text).toContain('پایدار و نرمال')
    expect(text).toContain('دمای شب')
  })

  it('displays elevated status when delta exceeds 0.5°C', () => {
    act(() => {
      root.render(
        <SkinTemperatureCard
          deltaCelsius={0.8}
          baselineCelsius={36.6}
        />
      )
    })
    expect(host.textContent).toContain('افزایش دما / التهاب')
  })

  it('triggers onClick handler on details button and container click', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<SkinTemperatureCard deltaCelsius={0.2} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات دمای پوست"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.peach')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<SkinTemperatureCard deltaCelsius={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('هنوز داده‌ای ثبت نشده است')
  })
})
