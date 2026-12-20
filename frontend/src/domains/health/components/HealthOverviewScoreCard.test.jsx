// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import HealthOverviewScoreCard from './HealthOverviewScoreCard.jsx'
import { dateBefore } from '../lib/readiness/readiness-pillars.js'

vi.mock('../platform/health-api.js', () => ({
  fetchHealthStamina: vi.fn(async () => ({ ok: false })),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const iso = '2026-10-16'
const now = new Date(iso + 'T18:00:00').getTime()

describe('HealthOverviewScoreCard', () => {
  let host, root
  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })
  afterEach(() => { act(() => root.unmount()); host.remove() })

  const render = props => act(() => root.render(<HealthOverviewScoreCard S={{}} iso={iso} now={now} {...props} />))
  const dialValues = () => [...host.querySelectorAll('[role=meter]')].map(el => el.getAttribute('aria-valuenow'))

  it('uses the shared empty card and keeps the details action available', () => {
    const onDetails = vi.fn()
    render({ onDetails })
    expect(host.querySelector('.widget-empty')).toBeTruthy()
    expect(dialValues()).toEqual([])
    act(() => host.querySelector('.health-back-circle').click())
    expect(onDetails).toHaveBeenCalledOnce()
  })

  it('shows the 3-gauge Flutter skeleton (hero dial + 2 bars) and routes taps per gauge', () => {
    const onDetails = vi.fn()
    const onOpenGauge = vi.fn()
    const rows = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [dateBefore(iso, i), { sleepMinutes: 480, steps: 10000, activeCalories: 500 }]))
    const workouts = Array.from({ length: 6 }, (_, i) => ({ id: `w${i}`, d: dateBefore(iso, i), durationMin: 45, calories: 380, rpe: 7 }))
    const S = {
      healthMetrics: { dailySummaries: rows },
      workouts,
      readiness: { [iso]: { stress: 1, mood: 5, energy: 5, soreness: 'none' } },
    }
    render({ S, onDetails, onOpenGauge })
    expect(host.querySelectorAll('.rscore-dial').length).toBe(1)
    expect(host.querySelectorAll('.rscore-bar').length).toBe(2)
    expect(host.querySelector('.health-tip-box')).toBeNull()
    expect(dialValues()).toHaveLength(1)

    act(() => host.querySelector('[data-gauge="recovery"]').click())
    expect(onOpenGauge).toHaveBeenCalledWith('recovery')

    act(() => host.querySelector('[data-gauge="stamina"]').click())
    expect(onOpenGauge).toHaveBeenCalledWith('stamina')

    act(() => host.querySelector('.rscore-dial').click())
    expect(onOpenGauge).toHaveBeenCalledWith('readiness')

    act(() => host.querySelector('article').click())
    expect(onDetails).toHaveBeenCalledOnce()
  })

  it('keeps sample scores consistent across views and isolates previews from live data', () => {
    const S = { healthMetrics: { dailySummaries: { [iso]: { steps: 111, oxygenSaturation: 91 } } } }
    render({ mode: 'sample' })
    const sample = dialValues()
    expect(sample).toHaveLength(1)

    render({ S, mode: 'sample', details: true, onReadiness: vi.fn() })
    expect(host.querySelectorAll('.rscore-tabs [role="tab"]')).toHaveLength(3)
    expect(host.querySelectorAll('.rscore-scope-tabs [role="tab"]')).toHaveLength(2)
    // Shared Hero Card must appear BEFORE the 3-tab switcher in DOM order
    const heroCard = host.querySelector('.rscore-hero-card')
    const tabBar = host.querySelector('.rscore-tabs')
    expect(heroCard).toBeTruthy()
    expect(heroCard.compareDocumentPosition(tabBar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(heroCard.querySelectorAll('.rscore-hero-pill')).toHaveLength(3)
    expect(dialValues()).toEqual(sample)
    expect(host.textContent).toContain('سقف امروز')
    expect(host.textContent).toContain('چطور بالاتر ببرمش')

    // Switch to recovery tab & verify HRV curve + own recovery badges
    const tabs = host.querySelectorAll('.rscore-tabs [role="tab"]')
    act(() => tabs[1].click())
    expect(host.textContent).toContain('تغییرپذیری ضربان (HRV)')
    expect(host.textContent).toContain('نشان‌های ریکاوری')

    // Switch to stamina tab & verify score-based endurance tier + ACWR bar + calorie burn (no VO2max)
    act(() => tabs[2].click())
    expect(host.textContent).toContain('سطح استقامت تمرینی')
    expect(host.textContent).toContain('مسیر رشد بار و کالری‌سوزی')
    expect(host.textContent).toContain('فشار حرکات (ACWR)')
    expect(host.textContent).toContain('ظرفیت کاری و ست‌های موثر')
    expect(host.textContent).toContain('چه چیزی بالا می‌بردش')
    expect(host.textContent).toContain('نشان‌های استقامت')
    expect(host.textContent).not.toContain('VO₂max')
    expect(host.querySelector('.rscore-acwr-track')).toBeTruthy()
    expect(host.querySelector('.rscore-cal-bars')).toBeTruthy()

    // Open a badge detail sheet
    const firstMedallion = host.querySelector('.rscore-medallion')
    act(() => firstMedallion.click())
    expect(host.querySelector('[role="dialog"]')).toBeTruthy()
    act(() => host.querySelector('[role="dialog"] .health-back-circle').click())
    expect(host.querySelector('[role="dialog"]')).toBeNull()

    render({ S, mode: 'checking' })
    expect(host.querySelector('[role=status]')).toBeTruthy()
    expect(dialValues()).toEqual([])

    for (const mode of ['empty', 'disconnected']) {
      render({ S, mode })
      expect(host.querySelector('.widget-empty')).toBeTruthy()
      expect(host.textContent.includes('سرویس سلامت')).toBe(mode === 'disconnected')
    }

    render({ S, mode: 'live' })
    expect(host.textContent).toContain('سابقه ناکافی')
    expect(dialValues()).toEqual([])
  })

  it('supports English and links to readiness in live details', () => {
    _setLangState('en', null, null, null)
    const onReadiness = vi.fn()
    render({ details: true, onReadiness })
    expect(host.textContent).toContain('Today’s ceiling')
    const recoveryTab = host.querySelectorAll('.rscore-tabs [role="tab"]')[1]
    act(() => recoveryTab.click())
    expect(host.textContent).toContain('Weekly wellness index')
    const cta = [...host.querySelectorAll('button')].find(b => b.textContent.includes('Log check-in'))
    act(() => cta.click())
    expect(onReadiness).toHaveBeenCalledOnce()
  })
})
