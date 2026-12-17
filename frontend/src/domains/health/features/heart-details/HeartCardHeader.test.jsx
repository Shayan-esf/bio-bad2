// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  HeartBreathingAssistantCard,
  HeartMiniMetricsRow,
  HeartRateTimelineCard,
  HrvTrendCard,
  RestingHeartRateCard,
  HeartEducationalCard,
} from './index.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Heart Rate Details Card Headers & Standard Tabs', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    document.documentElement.dir = 'rtl'
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders card-header-squircle icon, 18px header without subtitle, and clean tabs in HeartRateTimelineCard', () => {
    act(() => {
      root.render(<HeartRateTimelineCard currentBpm={74} restingBpm={58} />)
    })

    const heading = host.querySelector('.card-header-title')
    expect(heading?.textContent).toBe('دامنه و روند ضربان قلب')
    expect(host.querySelector('.card-header-squircle')).not.toBeNull()
    expect(host.querySelector('.card-header-sub')).toBeNull()
    expect(host.textContent).not.toContain('تغییرات ضربان در ۲۴ ساعت گذشته')
    expect(host.textContent).not.toContain('نوسان ضربان قلبت متناسب با فازهای استراحت')

    const tablist = host.querySelector('[role="tablist"]')
    expect(tablist).not.toBeNull()
    const tabs = [...tablist.querySelectorAll('[role="tab"]')]
    expect(tabs.map(t => t.textContent)).toEqual(['روز', 'هفته', 'ماه'])
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(tabs[0].className).not.toContain('after:border-b-2')
    expect(tabs[0].tabIndex).toBe(0)

    // In RTL, ArrowLeft advances to the next tab (هفته)
    act(() => {
      tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
    })
    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
    expect(tabs[0].getAttribute('aria-selected')).toBe('false')
  })

  it('renders card-header-squircle and single accessible range tablist without nightly/daily tabs in HrvTrendCard', () => {
    act(() => {
      root.render(<HrvTrendCard baselineMs={58} />)
    })

    const heading = host.querySelector('.card-header-title')
    expect(heading?.textContent).toBe('تغییرپذیری ضربان قلب (HRV)')
    expect(host.querySelector('.card-header-squircle')).not.toBeNull()
    expect(host.querySelector('.card-header-sub')).toBeNull()
    expect(host.textContent).not.toContain('تنوع ضربان قلب شبانه نشان‌دهنده فعالیت بهینه عصب واگ')
    expect(host.textContent).not.toContain('شبانه')
    expect(host.textContent).not.toContain('روزانه')

    const tablists = [...host.querySelectorAll('[role="tablist"]')]
    expect(tablists).toHaveLength(1)
    expect(tablists[0].getAttribute('aria-orientation')).toBe('horizontal')

    const rangeTabs = [...tablists[0].querySelectorAll('[role="tab"]')]
    expect(rangeTabs.map(t => t.textContent)).toEqual(['هفته', 'ماه', '۶ ماه'])
    expect(rangeTabs[0].getAttribute('aria-selected')).toBe('true')
    expect(rangeTabs[0].tabIndex).toBe(0)
    expect(rangeTabs[1].tabIndex).toBe(-1)

    act(() => {
      rangeTabs[1].click()
    })
    expect(rangeTabs[1].getAttribute('aria-selected')).toBe('true')
    expect(rangeTabs[1].tabIndex).toBe(0)
    expect(rangeTabs[0].getAttribute('aria-selected')).toBe('false')
    expect(rangeTabs[0].tabIndex).toBe(-1)
  })

  it('renders card-header-squircle without subtitle and clean range tabs in RestingHeartRateCard', () => {
    act(() => {
      root.render(<RestingHeartRateCard baselineBpm={58} />)
    })

    const heading = host.querySelector('.card-header-title')
    expect(heading?.textContent).toBe('ضربان قلب استراحت (RHR)')
    expect(host.querySelector('.card-header-squircle')).not.toBeNull()
    expect(host.textContent).not.toContain('بیس‌لاین فیزیولوژیک')

    const tabs = [...host.querySelectorAll('[role="tab"]')]
    expect(tabs.map(t => t.textContent)).toEqual(['هفته', 'ماه', '۶ ماه'])
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')

    act(() => {
      tabs[2].click()
    })
    expect(tabs[2].getAttribute('aria-selected')).toBe('true')
  })

  it('renders HeartBreathingAssistantCard and HeartEducationalCard with card-header-squircle and no subtitles', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <HeartBreathingAssistantCard avgBpm={76} restingBpm={64} />
          <HeartEducationalCard />
        </MemoryRouter>
      )
    })

    const headings = [...host.querySelectorAll('.card-header-title')]
    expect(headings.map(h => h.textContent)).toEqual([
      'تحلیل ضربان قلب و ریکاوری هوشمند',
      'HRV چیست و چرا برای ریکاوری ورزشکار حیاتی است؟',
    ])
    expect(host.querySelectorAll('.card-header-squircle')).toHaveLength(2)
    expect(host.querySelectorAll('.card-header-sub')).toHaveLength(0)
    expect(host.textContent).not.toContain('ارزیابی بار قلبی، انطباق تمرینی و استرس زیستی')
    expect(host.textContent).not.toContain('راهنمای علمی شاخص RMSSD')
  })

  it('renders HeartMiniMetricsRow with icon before label and clean labels without truncation', () => {
    act(() => {
      root.render(<HeartMiniMetricsRow maxBpm={142} avgBpm={76} minBpm={51} />)
    })

    expect(host.textContent).toContain('بیشترین')
    expect(host.textContent).toContain('میانگین')
    expect(host.textContent).toContain('کمترین')
    expect(host.textContent).not.toContain('امروز')

    const headerRows = [...host.querySelectorAll('.grid > div > div:first-child')]
    expect(headerRows).toHaveLength(3)
    for (const row of headerRows) {
      expect(row.firstElementChild?.className).toContain('card-header-squircle')
      expect(row.lastElementChild?.className).not.toContain('truncate')
    }
  })
})
