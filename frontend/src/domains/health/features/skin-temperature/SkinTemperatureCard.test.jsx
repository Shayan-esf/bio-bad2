// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SkinTemperatureCard from './SkinTemperatureCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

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

  it('renders temperature delta, baseline, and night temperature', () => {
    act(() => {
      root.render(<SkinTemperatureCard deltaCelsius={0.3} baselineCelsius={36.5} />)
    })

    const text = host.textContent
    expect(text).toContain('+۰.۳') // delta
    expect(text).toContain('۳۶.۵°C') // baseline
    expect(text).toContain('تغییرات دمای پوست')
    expect(text).toContain('دمای شب')
    const headChildren = [...host.querySelectorAll('.thermal-head > div:first-child > div')]
    expect(headChildren[0]?.querySelector('.hc-number')?.textContent).toBe('+۰.۳')
    expect(headChildren[1]?.className).toBe('hc-caption')
    expect(headChildren[1]?.textContent).toBe('تغییرات دمای پوست')
  })

  it.each([
    [-1, 0],
    [-0.5, 25],
    [0, 50],
    [0.2, 60],
    [1, 100],
    [1.5, 87.5],
  ])('places %s degrees on the temperature scale', (delta, position) => {
    act(() => {
      root.render(<SkinTemperatureCard deltaCelsius={delta} />)
    })
    expect(host.querySelector('.thermal-panorama svg')).not.toBeNull()
    expect(host.querySelector('.thermal-track i').style.left).toBe(position + '%')
    expect(host.querySelector('.thermal-ticks').lastElementChild.textContent).toBe(
      delta > 1 ? '+۲°' : '+۱°'
    )
  })

  it('keeps the scenery without a marker when only baseline is available', () => {
    act(() => {
      root.render(<SkinTemperatureCard baselineCelsius={36.6} />)
    })
    expect(host.querySelector('.hc-number').textContent).toBe('۳۶.۶')
    expect(host.querySelector('.hc-caption').textContent).toBe('دمای پایه')
    expect(host.querySelector('.thermal-panorama svg')).not.toBeNull()
    expect(host.querySelector('.thermal-track')).toBeNull()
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
    expect(host.querySelector('.thermal-track')).toBeNull()
    expect(host.querySelector('.thermal-panorama')).toBeNull()
    expect(host.querySelector('.thermal-landscape')).toBeNull()
    expect(host.querySelector('.widget-empty')).not.toBeNull()
    expect(text).toContain('--')
    expect(text).toContain('داده‌ای نیست')
    expect(host.querySelector('header p')).toBeNull()
  })
})
