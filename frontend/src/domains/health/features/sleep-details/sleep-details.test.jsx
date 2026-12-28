// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import {
  SleepStagesTimelineChart,
  NightBodySignalsCard,
  SleepWeeklyStagesChart,
  SleepMetricGrid,
  SleepMetricDetailSheet,
  SleepWeekCalendarStrip,
} from './index.js'
import SleepMetricDetailView from '../../components/SleepMetricDetailView.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

vi.mock('../../platform/health-detail-data.js', () => ({
  fetchHealthDetailRecords: vi.fn(async () => ({
    ok: true,
    records: [{
      durationMinutes: 465,
      sleepEfficiency: 92,
      deepMinutes: 110,
      remMinutes: 95,
      lightMinutes: 240,
      awakeMinutes: 20,
      score: 88,
      bedTime: '23:30',
      wakeTime: '07:15',
    }],
    history: {},
  })),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Sleep Details Modular Components', () => {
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

  it('renders SleepWeeklyStagesChart with period tabs and stage legend', () => {
    act(() => {
      root.render(<SleepWeeklyStagesChart currentIso="2026-11-02" />)
    })

    const text = host.textContent
    expect(text).toContain('روند فازهای خواب')
    expect(text).toContain('هفته')
    expect(text).toContain('ماه')
    expect(text).toContain('۶ ماه')
    expect(text).toContain('عمیق')
    expect(text).toContain('REM')
    expect(text).toContain('سبک')
    expect(text).toContain('بیداری')

    // Switch period to Month
    const monthBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('ماه'))
    expect(monthBtn).toBeDefined()
    act(() => {
      monthBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(host.textContent).toContain('هفته ۴')
  })

  it('renders SleepMetricGrid as a full-width list of 6 key parameters', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <SleepMetricGrid
            durationMinutes={465}
            targetMinutes={480}
            efficiency={92}
            deepMinutes={110}
            remMinutes={95}
            lightMinutes={240}
            awakeMinutes={20}
          />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('پارامترهای کلیدی خواب')
    expect(text).toContain('مدت خواب')
    expect(text).toContain('پیوستگی و راندمان خواب')
    expect(text).toContain('خواب عمیق (Deep)')
    expect(text).toContain('فاز رؤیا (REM)')
    expect(text).toContain('خواب سبک (Light)')
    expect(text).toContain('بیداری حین خواب (WASO)')

    // Legend items
    expect(text).toContain('خوب')
    expect(text).toContain('متوسط')
    expect(text).toContain('نیاز به تقویت')
  })

  it('triggers onSelectMetric when clicking a metric row in SleepMetricGrid', () => {
    const handleSelect = vi.fn()
    act(() => {
      root.render(
        <MemoryRouter>
          <SleepMetricGrid
            durationMinutes={465}
            targetMinutes={480}
            efficiency={92}
            onSelectMetric={handleSelect}
          />
        </MemoryRouter>
      )
    })

    // Click on Duration row
    const durationRow = Array.from(host.querySelectorAll('div[role="button"]')).find(el =>
      el.textContent.includes('مدت خواب')
    )
    expect(durationRow).toBeDefined()

    act(() => {
      durationRow.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(handleSelect).toHaveBeenCalledWith('duration')
  })

  it('renders dedicated SleepMetricDetailView with hero cards and Recharts trend', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/sleep/metric/duration']}>
          <Routes>
            <Route path="/sleep/metric/:metricId" element={<SleepMetricDetailView />} />
          </Routes>
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('مدت خواب')
    expect(text).toContain('ساعت و ۴۵ دقیقه')
    expect(text).toContain('هدف خواب: ۸ ساعت')
    expect(text).toContain('روند تاریخی شاخص')
    expect(text).toContain('چرا مدت خواب مهم است؟')
  })

  it('renders SleepWeekCalendarStrip with 7 rolling days', () => {
    act(() => {
      root.render(<SleepWeekCalendarStrip selectedIso="2026-11-02" />)
    })

    const text = host.textContent
    expect(text).toContain('تقویم خواب هفتگی Health Connect')
    expect(text).toContain('۷ روز اخیر')
    const dayButtons = host.querySelectorAll('button')
    expect(dayButtons.length).toBe(7)
  })

  it('renders SleepStagesTimelineChart with 4 stages and allows stage focus toggle', () => {
    act(() => {
      root.render(
        <SleepStagesTimelineChart
          bedTime="23:30"
          wakeTime="07:15"
          hasData={true}
          deepMinutes={85}
          lightMinutes={281}
          remMinutes={66}
          awakeMinutes={37}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('مراحل خواب')
    expect(text).toContain('عمیق')
    expect(text).toContain('سبک')
    expect(text).toContain('REM')
    expect(text).toContain('بیداری')

    // Find Deep chip and click it
    const deepChip = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('عمیق'))
    expect(deepChip).toBeDefined()

    act(() => {
      deepChip.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Click again to toggle back
    act(() => {
      deepChip.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
  })

  it('renders SleepStagesTimelineChart empty state when hasData is false', () => {
    act(() => {
      root.render(<SleepStagesTimelineChart hasData={false} />)
    })

    expect(host.textContent).toContain('داده‌ای برای مراحل خواب این روز ثبت نشده است')
  })

  it('renders NightBodySignalsCard with 3 tabs and switches between them', () => {
    act(() => {
      root.render(
        <NightBodySignalsCard
          bedTime="23:30"
          wakeTime="07:15"
          hrvMs={43}
          restingBpm={56}
          spo2={98}
          hasData={true}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('نشانه‌های بدن حین خواب')
    expect(text).toContain('HRV')
    expect(text).toContain('ضربان قلب')
    expect(text).toContain('SpO₂')
    expect(text).toContain('۴۳')
    expect(text).toContain('ms')
    expect(text).toContain('میانگین ۴۵ تا ۵۰')
    expect(text).toContain('کمی پایین‌تر از معمول')

    // Switch to ضربان قلب
    const hrTab = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('ضربان قلب'))
    expect(hrTab).toBeDefined()
    act(() => {
      hrTab.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(host.textContent).toContain('۵۶')
    expect(host.textContent).toContain('bpm')
    expect(host.textContent).toContain('طبیعی و آرام')

    // Switch to SpO2
    const spo2Tab = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('SpO₂'))
    expect(spo2Tab).toBeDefined()
    act(() => {
      spo2Tab.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(host.textContent).toContain('۹۸')
    expect(host.textContent).toContain('٪')
    expect(host.textContent).toContain('سطح اکسیژن عالی')
  })

  it('allows point selection and scrubbing in NightBodySignalsCard chart', () => {
    act(() => {
      root.render(
        <NightBodySignalsCard
          bedTime="23:30"
          wakeTime="07:15"
          hrvMs={43}
          restingBpm={56}
          spo2={98}
          hasData={true}
        />
      )
    })

    const plotArea = host.querySelector('.cursor-crosshair')
    expect(plotArea).toBeDefined()

    // Mock getBoundingClientRect
    vi.spyOn(plotArea, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: 260,
      height: 145,
    })

    // Pointer down at clientX=150 (corresponds to point in the first third)
    act(() => {
      plotArea.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 150 }))
    })

    // Expect scrubber or tooltip to appear and hero to show selected time
    expect(host.textContent).toContain('ساعت')

    // Find reset button and click it
    const resetBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('بازنشانی'))
    expect(resetBtn).toBeDefined()
    act(() => {
      resetBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Verified reset
    expect(host.textContent).toContain('میانگین ۴۵ تا ۵۰')
  })

  it('renders NightBodySignalsCard empty state when hasData is false', () => {
    act(() => {
      root.render(<NightBodySignalsCard hasData={false} />)
    })

    expect(host.textContent).toContain('داده‌ای برای سیگنال‌های بدنی این شب ثبت نشده است')
  })
})
