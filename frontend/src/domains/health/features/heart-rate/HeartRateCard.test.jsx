// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HeartRateCard from './HeartRateCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('HeartRateCard (Unified Cardio & HRV)', () => {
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

  it('renders the latest recorded BPM and daily statistics in Persian digits', () => {
    act(() => {
      root.render(
        <HeartRateCard
          currentBpm={74}
          measuredAt={Date.UTC(2026, 10, 29, 9, 30)}
          averageBpm={83}
          restingBpm={56}
          minBpm={50}
          maxBpm={145}
          status="resting"
          hrvMs={64}
        />
      )
    })

    const text = host.textContent
    expect(text).not.toContain('ضربان استراحت')
    expect(text).toContain('۷۴') // current BPM
    expect(text).not.toContain('کمینه')
    expect(text).not.toContain('بیشینه')
    expect(text).not.toContain('HRV')
    expect(text).toContain('آخرین ضربان ثبت‌شده')
  })

  it('shows a single reading without inventing a curve', () => {
    act(() => {
      root.render(
        <HeartRateCard
          currentBpm={72}
          restingBpm={58}
          hasData={true}
        />
      )
    })

    const svg = host.querySelector('svg[role="img"]')
    expect(svg).not.toBeNull()
    expect(svg.querySelector('.pulse-trace')).toBeNull()
    expect(svg.querySelector('circle')).not.toBeNull()
    const text = host.textContent
    expect(text).toContain('آخرین ضربان ثبت‌شده')
  })

  it('plots only supplied readings, in order', () => {
    act(() => root.render(<HeartRateCard currentBpm={72} samples={[60, 90, 72]} />))
    const curve = host.querySelector('.pulse-trace').getAttribute('d')
    expect(curve.match(/ C/g)).toHaveLength(2)
    const ends = curve.split(' C').slice(1).map(segment=>segment.split(' ').slice(-2).map(Number))
    expect(ends[0][1]).toBeCloseTo(25.2)
    expect(ends[1][1]).toBeCloseTo(52.56)
  })

  it('handles card and detail button click events', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<HeartRateCard restingBpm={58} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات ضربان قلب"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.pink')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<HeartRateCard restingBpm={null} currentBpm={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('داده‌ای نیست')
    expect(host.querySelector('header p')).toBeNull()
  })
})
