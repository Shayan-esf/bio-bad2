// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SleepTelemetryCard from './SleepTelemetryCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('SleepTelemetryCard', () => {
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

  it('renders sleep duration and a single proportional stage bar', () => {
    act(() => {
      root.render(
        <SleepTelemetryCard
          durationMinutes={480} // 8h 00m
          score={90}
          deepMinutes={120}
          remMinutes={100}
          lightMinutes={240}
          awakeMinutes={20}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('۸:۰۰') // 8h 00m
    expect(text).toContain('۹۰') // score
    expect(text).toContain('امتیاز')
    const track = host.querySelector('.night-stages-track')
    expect(track.children).toHaveLength(4)
    expect(parseFloat(track.children[0].style.width)).toBeCloseTo(25)
    expect(parseFloat(track.children[3].style.width)).toBeCloseTo(100 * 20 / 480)
    expect(text).not.toContain('نامشخص')
    expect(text).toContain('عمیق')
    expect(text).toContain('سبک')
    expect(text).not.toContain('۱۲۰')
    expect(text).toContain('خوب')
    expect(host.querySelector('.health-tip-box')).toBeNull()
  })

  it('fires onClick callback upon card or header button click', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<SleepTelemetryCard durationMinutes={450} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات خواب"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.blue')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<SleepTelemetryCard durationMinutes={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('داده‌ای نیست')
    expect(host.querySelector('header p')).toBeNull()
  })
})
