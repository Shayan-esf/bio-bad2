// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import CaffeineView from '@views/nutrition/CaffeineView.jsx'
import CaffeineTodayCard from '@domains/today/features/caffeine/CaffeineTodayCard.jsx'
import { useStore } from '@store/core/useStore.js'
import { DEF } from '@store/core/state.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('CaffeineView & CaffeineTodayCard redesign', () => {
  let host, root

  const mount = async (ui, patch = {}) => {
    useStore.setState({
      S: {
        ...DEF,
        caffeine: {
          settings: {
            bedtime: 23 * 60 + 30,
            wakeTime: 7 * 60,
            bufferHours: 8,
            halfLifeHours: 5.5,
            dailyGoal: 250,
            preWorkoutTarget: 200,
          },
          logs: {},
        },
        ...patch,
      },
      user: { name: 'تست' },
    })
    await act(async () => {
      root.render(<MemoryRouter>{ui}</MemoryRouter>)
    })
  }

  beforeEach(() => {
    localStorage.clear()
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders CaffeineView with 3-tab navigation and switches between Today, Trends, and Settings', async () => {
    await mount(<CaffeineView />)

    const buttons = Array.from(host.querySelectorAll('nav button'))
    expect(buttons.map(b => b.textContent.trim())).toEqual(['امروز', 'روند', 'تنظیمات'])

    // Today tab renders quick add, trace curve, decluttered weight-based dose card, and valid active blood level
    expect(host.textContent).toContain('فعال در خون۰ mg')
    expect(host.textContent).toContain('منحنی کافئین')
    expect(host.textContent).toContain('دوز بر اساس وزن')

    // Badges card is rendered at the bottom of the page
    expect(host.textContent).toContain('نشان‌های کنترل کافئین و خواب')

    // All main section cards use coffee theme
    const sectionCards = Array.from(host.querySelectorAll('section.card'))
    expect(sectionCards.length).toBeGreaterThan(0)
    expect(sectionCards.every(el => el.classList.contains('coffee'))).toBe(true)

    // Switch to Trends tab — verify expanded analytics components
    await act(async () => {
      buttons[1].click()
    })
    expect(host.textContent).toContain('تقویم کافئین')
    expect(host.textContent).toContain('تحمل کافئین')
    expect(host.textContent).toContain('واکنش بدن')
    expect(host.textContent).toContain('الگوی ساعتی مصرف')
    expect(host.textContent).toContain('آمار ۳۰ روزه')

    // Switch to Settings tab
    await act(async () => {
      buttons[2].click()
    })
    expect(host.textContent).toContain('ساعت خواب هدف')
  })

  it('renders CaffeineTodayCard widget with two-row layout (hero progress + 3 glanceable tiles)', async () => {
    const sampleS = {
      caffeine: {
        logs: {},
        settings: { dailyGoal: 200, preWorkoutTarget: 150 },
      },
    }
    await mount(<CaffeineTodayCard S={sampleS} />)

    expect(host.querySelector('section').getAttribute('aria-label')).toBe('پنجرهٔ کافئین و خواب')
    expect(host.textContent).toContain('پنجرهٔ کافئین')
    expect(host.textContent).toContain('نسبت فعال')
    expect(host.textContent).toContain('پایان پنجره')
    expect(host.textContent).toContain('مانده در خواب')
    expect(host.querySelector('[role="progressbar"]')).not.toBeNull()
  })
})
