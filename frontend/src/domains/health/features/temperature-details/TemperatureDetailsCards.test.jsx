// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  TemperatureAssistantCard,
  TemperatureMiniMetricsRow,
  TemperatureTrendChartCard,
  TemperatureWeeklyChartCard,
  TemperatureEducationalCard,
} from './index.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Skin Temperature Details Card Headers, Squircle Icons & Tabs', () => {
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

  it('renders TemperatureTrendChartCard and TemperatureWeeklyChartCard with squircle icons, no subtitles, no AI insight boxes, and standardized tabs', () => {
    act(() => {
      root.render(
        <>
          <TemperatureTrendChartCard
            currentDelta={0.2}
            dailySeries={[{ hour: 1, delta: 0.2, time: '01:00', isSleep: true }]}
          />
          <TemperatureWeeklyChartCard />
        </>
      )
    })

    const titles = [...host.querySelectorAll('.card-header-title')].map(el => el.textContent)
    expect(titles).toEqual(['تغییرات دما', 'روند تغییرات دما'])
    expect(host.querySelectorAll('.card-header-squircle').length).toBeGreaterThanOrEqual(2)
    expect(host.querySelectorAll('.card-header-sub')).toHaveLength(0)

    // AI insight boxes removed
    expect(host.textContent).not.toContain('همراه با خواب کوتاه‌تر ثبت شده')
    expect(host.textContent).not.toContain('پایداری ترمودینامیک بدن')

    const tablists = [...host.querySelectorAll('[role="tablist"]')]
    expect(tablists).toHaveLength(2)
  })

  it('renders TemperatureMiniMetricsRow with squircle icons before labels and no truncation', () => {
    act(() => {
      root.render(<TemperatureMiniMetricsRow baselineDiff={0.05} nightAvg={0.28} dayAvg={-0.05} />)
    })

    expect(host.textContent).toContain('پایه')
    expect(host.textContent).toContain('شب')
    expect(host.textContent).toContain('روز')
    const headerRows = [...host.querySelectorAll('.grid > div > div:first-child')]
    expect(headerRows).toHaveLength(3)
    for (const row of headerRows) {
      expect(row.firstElementChild?.className).toContain('card-header-squircle')
      expect(row.lastElementChild?.className).not.toContain('truncate')
    }
  })

  it('renders TemperatureAssistantCard and TemperatureEducationalCard with squircle icons and no subtitles', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <TemperatureAssistantCard deltaCelsius={0.2} nightAvg={0.28} />
          <TemperatureEducationalCard />
        </MemoryRouter>
      )
    })

    const titles = [...host.querySelectorAll('.card-header-title')].map(el => el.textContent)
    expect(titles).toEqual(['تحلیل هوشمند دمای پوست', 'دانشنامه فیزیولوژی دمای پوست'])
    expect(host.querySelectorAll('.card-header-squircle')).toHaveLength(2)
    expect(host.querySelectorAll('.card-header-sub')).toHaveLength(0)
  })
})
