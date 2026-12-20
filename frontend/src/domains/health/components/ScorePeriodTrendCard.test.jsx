// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import ScorePeriodTrendCard from './ScorePeriodTrendCard.jsx'
import { dateBefore } from '../lib/readiness/readiness-pillars.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const iso = '2026-12-21'
const now = new Date(`${iso}T12:00:00`).getTime()
const tr = (fa, en) => fa

describe('ScorePeriodTrendCard', () => {
  let host, root
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })
  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('switches between 7D / 30D / 3M / 6M periods and computes real insights', () => {
    const dailySummaries = Object.fromEntries(
      Array.from({ length: 14 }, (_, i) => [dateBefore(iso, i), { sleepMinutes: 460 + i * 2 }])
    )
    const S = { healthMetrics: { dailySummaries } }

    act(() => {
      root.render(
        <ScorePeriodTrendCard tab="recovery" S={S} stamina={null} iso={iso} now={now} accent="#41B0F1" tr={tr} isFa />
      )
    })

    const tabs = host.querySelectorAll('[role="tab"]')
    expect(tabs).toHaveLength(4)
    expect(host.textContent).toContain('روند و تحلیل ریکاوری')
    expect(host.textContent).toContain('میانگین')
    expect(host.textContent).toContain('بیشینه')
    expect(host.textContent).toContain('کمینه')

    act(() => tabs[1].click())
    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
    expect(host.textContent).toContain('ماهانه')
  })

  it('shows honest empty state when no data exists', () => {
    act(() => {
      root.render(
        <ScorePeriodTrendCard tab="readiness" S={{}} stamina={null} iso={iso} now={now} accent="#0F9F7A" tr={tr} isFa />
      )
    })
    expect(host.textContent).toContain('برای این بازه هنوز داده‌ای ثبت نشده است.')
  })
})
