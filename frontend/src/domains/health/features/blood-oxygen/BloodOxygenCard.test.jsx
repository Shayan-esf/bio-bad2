// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BloodOxygenCard from './BloodOxygenCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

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
    expect(text).not.toContain('ارزیابی ریوی')
    expect(text).not.toContain('کمینه شب')
    expect(host.querySelector('header img[src$="oxygen-o2.webp"]')).not.toBeNull()
    expect(host.querySelector('.oxygen-panel svg.oxygen-symbol')).not.toBeNull()
    const panelChildren = [...host.querySelectorAll('.oxygen-panel > div:last-child > div')]
    expect(panelChildren[0]?.className).toBe('oxygen-value')
    expect(panelChildren[0]?.querySelector('.oxygen-status')?.textContent).toBe('نرمال')
    expect(panelChildren[1]?.className).toBe('hc-caption')
    expect(panelChildren[1]?.textContent).toContain('آخرین اکسیژن خون ثبت‌شده')
  })

  it('renders ordered bars using valid readings, or just one for a single sample', () => {
    act(() => root.render(<BloodOxygenCard spo2={98} samples={[{value:94}, 101, 0, {percentage:99}, 98]} />))
    const bars = host.querySelectorAll('.vital-trend rect')
    expect(bars).toHaveLength(3)
    expect(Number(bars[0].getAttribute('height'))).toBeLessThan(Number(bars[1].getAttribute('height')))
    act(() => root.render(<BloodOxygenCard spo2={98} minNightSpo2={93} />))
    expect(host.querySelectorAll('.vital-trend rect')).toHaveLength(1)
    act(() => root.render(<BloodOxygenCard hasData={false} />))
    expect(host.querySelector('.vital-trend')).toBeNull()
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
    expect(text).toContain('داده‌ای نیست')
    expect(host.querySelector('header p')).toBeNull()
  })
})
