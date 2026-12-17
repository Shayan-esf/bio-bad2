// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { buildWidgetAchievement } from './widget-tiers.js'
import StatAchievementPanel from './StatAchievementPanel.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

const stages = [
  { id: 's1', tier: 'iron', min: 0, epithetFa: 'راه‌اندازی ماه', epithetEn: 'Ramp-up' },
  { id: 's2', tier: 'bronze', min: 4, epithetFa: 'ریتم پایه', epithetEn: 'Baseline' },
  { id: 's3', tier: 'silver', min: 8, epithetFa: 'ریتم پایدار', epithetEn: 'Steady' },
  { id: 's4', tier: 'gold', min: 12, epithetFa: 'شتاب طلایی', epithetEn: 'Golden' },
  { id: 's5', tier: 'diamond', min: 16, epithetFa: 'چگالی الماسی', epithetEn: 'Diamond' },
]

const achievement = {
  ...buildWidgetAchievement({ statKey: 'month', value: 10, stages, unitFa: 'جلسه', isFa: true }),
  basis: '۱۰ جلسه ثبت‌شده در ماه جاری',
}

const render = (props = {}) => {
  act(() => {
    root.render(
      <StatAchievementPanel
        achievement={achievement}
        widgetType="month"
        quote="«شتاب این ماه عالیه!»"
        tone="energetic"
        isFa
        {...props}
      />
    )
  })
}

beforeEach(() => {
  _setLangState('fa', null, null, null)
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

describe('StatAchievementPanel', () => {
  it('shows the stage identity, the climb and the metric basis', () => {
    render()
    expect(host.textContent).toContain('نقره')
    expect(host.textContent).toContain('ریتم پایدار')
    expect(host.textContent).not.toContain('مرحله ۳ از ۵')
    expect(host.textContent).toContain('۵۰٪')
    expect(host.textContent).toContain('۲ جلسه تا طلا')
    expect(host.textContent).toContain('۱۰ جلسه ثبت‌شده در ماه جاری')
    expect(host.textContent).toContain('«شتاب این ماه عالیه!»')
    expect(host.querySelector('svg')).toBeTruthy()
  })

  it('draws one node per stage with its requirement as a tooltip', () => {
    render()
    const nodes = host.querySelectorAll('[role="listitem"]')
    expect(nodes).toHaveLength(5)
    expect(nodes[4].getAttribute('title')).toContain('الماس')
    expect(nodes[4].getAttribute('title')).toContain('۱۶ جلسه')
    expect(nodes[2].getAttribute('title')).toContain('نقره')
  })

  it('offers the three coach tones and reports the picked one', () => {
    const onToneChange = vi.fn()
    render({ onToneChange })
    const tones = Array.from(host.querySelectorAll('button[aria-pressed]'))
    expect(tones.map((b) => b.textContent)).toEqual(['انگیزشی', 'علمی', 'ریکاوری'])
    expect(tones[0].getAttribute('aria-pressed')).toBe('true')
    act(() => tones[1].click())
    expect(onToneChange).toHaveBeenCalledWith('focused')
  })

  it('hides the tone control when the caller does not ask for it', () => {
    render({ onToneChange: undefined })
    expect(host.querySelectorAll('button[aria-pressed]')).toHaveLength(0)
  })

  it('renders nothing without an achievement', () => {
    render({ achievement: null })
    expect(host.innerHTML).toBe('')
  })
})