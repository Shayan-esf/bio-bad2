// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import OneRepMaxCalculator, { compute1RmDetails } from '../../../domains/workout/components/OneRepMaxCalculator.jsx'

describe('OneRepMaxCalculator', () => {
  let host, root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('computes 1RM details accurately using Brzycki formula for 100kg x 5 reps', () => {
    const details = compute1RmDetails(100, 5, 'brzycki')
    // 100 * 36 / (37 - 5) = 3600 / 32 = 112.5 => rounded to 113 or 112
    expect(details.oneRm).toBeGreaterThanOrEqual(112)
    expect(details.oneRm).toBeLessThanOrEqual(113)
    expect(details.rangeMin).toBeLessThanOrEqual(details.oneRm)
    expect(details.rangeMax).toBeGreaterThanOrEqual(details.oneRm)

    // Verify 4 training zones
    expect(details.zones).toHaveLength(4)
    const [warmup, volume, strength, peak] = details.zones
    expect(warmup.pctRange).toBe('50–60%')
    expect(volume.pctRange).toBe('65–75%')
    expect(strength.pctRange).toBe('80–90%')
    expect(peak.pctRange).toBe('95–100%')

    // Verify percentage chart table
    expect(details.pctTable).toHaveLength(6)
    expect(details.pctTable.map(p => p.pct)).toEqual([50, 60, 70, 80, 90, 100])
  })

  it('handles 1 rep as the exact lifted weight without extrapolation', () => {
    const details = compute1RmDetails(140, 1, 'epley')
    expect(details.oneRm).toBe(140)
  })

  it('renders the interactive barbell visual and training zones', () => {
    act(() => {
      root.render(
        <OneRepMaxCalculator
          initialWeight={100}
          initialReps={5}
          initialUnit="kg"
          exerciseName="اسکات پا"
        />
      )
    })

    expect(host.textContent).toContain('اسکات پا')
    expect(host.textContent).toContain('ESTIMATED ONE-REP MAX')
    expect(host.textContent).toContain('زون‌های تمرینی')
    expect(host.textContent).toContain('گرم‌کردن و آماده‌سازی')
    expect(host.textContent).toContain('حجم و هایپرتروفی')
    expect(host.textContent).toContain('افزایش قدرت و لود')
    expect(host.textContent).toContain('اوج توان و تک‌تکرار')
    expect(host.textContent).toContain('کپی جدول لودها')
  })
})
