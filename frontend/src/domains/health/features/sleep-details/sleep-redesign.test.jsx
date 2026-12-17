// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import SleepSectionNav from './SleepSectionNav.jsx'
import SleepHeroCard from './SleepHeroCard.jsx'
import SleepSettingsTab from './SleepSettingsTab.jsx'
import SleepTodayCard from '@domains/today/features/sleep/SleepTodayCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Sleep Window 3-Tab Redesign & Home Widget', () => {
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

  it('renders SleepSectionNav with 3 tabs (امروز / روند / تنظیمات) and switches active tab', () => {
    const onSelect = vi.fn()
    act(() => {
      root.render(<SleepSectionNav active="today" onSelect={onSelect} />)
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    expect(buttons).toHaveLength(3)
    expect(host.textContent).toContain('امروز')
    expect(host.textContent).toContain('روند')
    expect(host.textContent).toContain('تنظیمات')

    const trendsBtn = buttons.find(b => b.textContent.includes('روند'))
    act(() => {
      trendsBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onSelect).toHaveBeenCalledWith('trends')
  })

  it('renders SleepHeroCard in compact mode for Trends/Settings and actionable empty state on Today', () => {
    const onOpenLog = vi.fn()
    act(() => {
      root.render(
        <SleepHeroCard
          hasData={false}
          needMinutes={480}
          compact={false}
          onOpenLog={onOpenLog}
        />
      )
    })

    expect(host.textContent).toContain('ثبت خواب دیشب')
    const logBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('ثبت خواب دیشب'))
    act(() => {
      logBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onOpenLog).toHaveBeenCalledTimes(1)

    act(() => {
      root.render(
        <SleepHeroCard
          hasData={true}
          source="manual"
          durationMinutes={450}
          needMinutes={480}
          sleepScore={86}
          bedTime="23:30"
          wakeTime="07:00"
          compact={true}
        />
      )
    })

    expect(host.textContent).toContain('پنجرهٔ خواب و ریکاوری')
    expect(host.textContent).toContain('۸۶')

    // Expanded SleepHeroCard with SleepDurationClockCard
    const onEditSleep = vi.fn()
    act(() => {
      root.render(
        <SleepHeroCard
          hasData={true}
          source="wearable"
          durationMinutes={465}
          needMinutes={480}
          sleepScore={88}
          sleepEfficiency={92}
          bedTime="23:30"
          wakeTime="07:15"
          compact={false}
          onOpenLog={onEditSleep}
        />
      )
    })

    expect(host.textContent).toContain('۸۸')
    expect(host.textContent).not.toContain('تحقق هدف خواب')
    expect(host.textContent).not.toContain('در محدوده همیشگی')
    expect(host.textContent).not.toContain('بازدهی ۹۲٪')
    expect(host.textContent).toContain('۲۳:۳۰')
    expect(host.textContent).toContain('۰۷:۱۵')
    expect(host.querySelector('[role="progressbar"]')).toBeNull()

    const dialBtn = host.querySelector('button[aria-label*="مدت خواب"]')
    expect(dialBtn).not.toBeNull()
    act(() => {
      dialBtn.click()
    })
    expect(onEditSleep).toHaveBeenCalledTimes(1)
  })

  it('renders SleepSettingsTab and saves nightly target & wind-down settings', () => {
    const onSave = vi.fn()
    act(() => {
      root.render(
        <SleepSettingsTab
          S={{ goals: { recovery: { targetSleepMinutes: 480, targetBedTime: '23:30', targetWakeTime: '07:30' } } }}
          isConnected={false}
          onSaveSleepSettings={onSave}
        />
      )
    })

    expect(host.textContent).toContain('هدف مدت خواب شبانه')
    expect(host.textContent).toContain('یادآور آماده‌سازی خواب')

    const saveBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('ذخیره تنظیمات پنجره خواب'))
    act(() => {
      saveBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      targetSleepMinutes: 480,
      targetBedTime: '23:30',
      targetWakeTime: '07:30',
    }))
  })

  it('renders redesigned SleepTodayCard with progressbar, tiles, and quick actions', () => {
    const sampleState = {
      sleep: {
        '2026-12-05': {
          bedTime: '23:15',
          wakeTime: '07:00',
          mainMinutes: 465,
          napMinutes: 20,
          totalMinutes: 485,
          quality: 'excellent',
        },
      },
      workouts: [],
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <SleepTodayCard S={sampleState} today="2026-12-05" />
        </MemoryRouter>
      )
    })

    expect(host.textContent).toContain('پنجرهٔ خواب و ریکاوری')
    expect(host.textContent).toContain('بازه خواب')
    expect(host.textContent).toContain('بدهی ۷ روزه')
    expect(host.textContent).toContain('نظم ریتم')
    expect(host.querySelector('[role="progressbar"]')).not.toBeNull()
  })
})
