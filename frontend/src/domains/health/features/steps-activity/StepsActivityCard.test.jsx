// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import StepsActivityCard from './StepsActivityCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('StepsActivityCard', () => {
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

  it('renders default steps and mobility metrics accurately in Persian', () => {
    act(() => {
      root.render(
        <StepsActivityCard
          steps={8000}
          goal={10000}
          distanceMeters={5600}
          activeMinutes={50}
        />
      )
    })

    const text = host.textContent
    // 80% should be rendered as ۸۰٪
    expect(text).toContain('۸۰٪ تحقق هدف')
    expect(text).toContain('۲,۰۰۰ گام تا هدف')
    expect(text).toContain('گام')
  })

  it('fires onClick callback when card or details button is tapped', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<StepsActivityCard steps={10000} goal={10000} onClick={onClick} />)
    })

    // Click details button in header
    const btn = host.querySelector('button[aria-label="مشاهده جزئیات تحرک"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    // Click card container directly
    const card = host.querySelector('.card.amber')
    expect(card).not.toBeNull()
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('displays goal reached status when step target is achieved (>= 100%)', () => {
    act(() => {
      root.render(<StepsActivityCard steps={10500} goal={10000} />)
    })
    expect(host.textContent).toContain('هدف تکمیل شد')
    expect(host.textContent).toContain('۱۰۰٪ تحقق هدف')
    expect(host.querySelector('.health-tip-box')).toBeNull()
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<StepsActivityCard steps={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('داده‌ای نیست')
    expect(host.querySelector('header p')).toBeNull()
    expect(host.querySelector('.hc-share')).toBeNull()
    expect(host.querySelector('dl')).toBeNull()
  })

  it('keeps progress below completion until the last step', () => {
    act(() => root.render(<StepsActivityCard steps={9999} goal={10000} />))
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('99')
    expect(host.textContent).toContain('۱ گام تا هدف')
    expect(host.textContent).not.toContain('هدف تکمیل شد')
  })

  it('moves the marker from trailhead to summit with the actual step count', () => {
    act(() => root.render(<StepsActivityCard steps={0} goal={5000} />))
    const marker = () => host.querySelector('.walk-trail g').getAttribute('transform')
    expect(marker()).toMatch(/^translate\(18 /)
    act(() => root.render(<StepsActivityCard steps={5100} goal={5000} />))
    expect(marker()).toMatch(/^translate\(302 /)
  })

  it('does not render a share button in the card header', () => {
    act(() => root.render(<StepsActivityCard steps={7600} />))
    expect(host.querySelector('.hc-share')).toBeNull()
  })

  it('shows phone sensor badge, live cadence, and permission button when applicable', () => {
    const onReq = vi.fn()
    act(() => {
      root.render(
        <StepsActivityCard
          steps={4200}
          goal={10000}
          source="phone_sensor"
          liveCadenceSpm={112}
        />
      )
    })
    expect(host.textContent).toContain('۱۱۲ گام/دق')

    act(() => {
      root.render(
        <StepsActivityCard
          steps={null}
          hasData={false}
          phoneStatus={{ hasStepCounter: true, granted: false }}
          onRequestPhonePermission={onReq}
        />
      )
    })
    const btn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('فعال‌سازی گام‌شمار گوشی'))
    expect(btn).toBeTruthy()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onReq).toHaveBeenCalledTimes(1)
  })
})
