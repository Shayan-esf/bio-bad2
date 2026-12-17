// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  OxygenMiniMetricsRow,
  OxygenTodayCard,
  OxygenVariationCard,
  OxygenDropsCard,
} from './index.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Blood Oxygen Details Card Headers, Squircle Icons & Tabs', () => {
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

  it('renders OxygenTodayCard with squircle icon, no subtitle, accessible tabs, and no 6h interval chips', () => {
    act(() => {
      root.render(
        <OxygenTodayCard
          currentSpo2={98}
          dailySeries={[{ hour: 1, value: 98, time: '01:00', persianTime: '۰۱:۰۰' }]}
        />
      )
    })

    expect(host.querySelector('.card-header-title')?.textContent).toBe('اکسیژن خون')
    expect(host.querySelector('.card-header-squircle')).not.toBeNull()
    expect(host.querySelector('.card-header-sub')).toBeNull()
    expect(host.textContent).not.toContain('کل بازه')
    expect(host.textContent).not.toContain('۰۰ - ۰۲')
    expect(host.textContent).not.toContain('۰۲ - ۰۴')
    expect(host.textContent).not.toContain('۰۴ - ۰۶')

    const tabs = [...host.querySelectorAll('[role="tab"]')]
    expect(tabs.map(t => t.textContent)).toEqual(['روزانه', 'شبانه'])
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
  })

  it('renders OxygenVariationCard and OxygenDropsCard with squircle icons and standardized tablists', () => {
    act(() => {
      root.render(
        <>
          <OxygenVariationCard />
          <OxygenDropsCard />
        </>
      )
    })

    const titles = [...host.querySelectorAll('.card-header-title')].map(el => el.textContent)
    expect(titles).toEqual(['روند تغییرات اکسیژن', 'زمان‌های ثبت‌شده زیر ۹۰٪'])
    expect(host.querySelectorAll('.card-header-squircle')).toHaveLength(2)
    expect(host.querySelectorAll('.card-header-sub')).toHaveLength(0)

    const tablists = [...host.querySelectorAll('[role="tablist"]')]
    expect(tablists).toHaveLength(3)
    const dropsTabs = [...tablists[2].querySelectorAll('[role="tab"]')]
    expect(dropsTabs.map(t => t.textContent)).toEqual(['هفته', 'ماه', '۶ ماه'])
  })

  it('renders OxygenMiniMetricsRow with squircle icons before labels and no truncation', () => {
    act(() => {
      root.render(<OxygenMiniMetricsRow durationUnder90={0} dropsCount={0} minToday={93} />)
    })

    expect(host.textContent).toContain('زیر ۹۰٪')
    expect(host.textContent).toContain('دفعات افت')
    expect(host.textContent).toContain('کمترین')
    const headerRows = [...host.querySelectorAll('.grid > div > div:first-child')]
    expect(headerRows).toHaveLength(3)
    for (const row of headerRows) {
      expect(row.firstElementChild?.className).toContain('card-header-squircle')
      expect(row.lastElementChild?.className).not.toContain('truncate')
    }
  })
})
