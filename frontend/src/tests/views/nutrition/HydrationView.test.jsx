// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import HydrationView from '@views/nutrition/HydrationView.jsx'
import WaterTrackerCard from '@domains/today/features/water-tracker/WaterTrackerCard.jsx'
import { useStore } from '@store/core/useStore.js'
import { DEF } from '@store/core/state.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('HydrationView & WaterTrackerCard redesign', () => {
  let host, root

  const mount = async (ui, patch = {}) => {
    useStore.setState({
      S: {
        ...DEF,
        hydrationGoalMode: 'manual',
        hydrationGoal: 3000,
        hydration: {},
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

  it('renders HydrationView with 3-tab navigation and switches between Today, Trends, and Settings', async () => {
    await mount(<HydrationView />)

    const buttons = Array.from(host.querySelectorAll('nav button'))
    expect(buttons.map(b => b.textContent.trim())).toEqual(['امروز', 'روند', 'تنظیمات'])

    // Today tab shows quick fill & timeline
    expect(host.textContent).toContain('ثبت سریع آب')
    expect(host.textContent).toContain('ثبت‌های امروز')

    // Switch to Trends tab
    await act(async () => {
      buttons[1].click()
    })
    expect(host.textContent).toContain('روند ۷ روز اخیر')
    expect(host.textContent).toContain('تقویم ماهانه هیدراتاسیون')

    // Switch to Settings tab
    await act(async () => {
      buttons[2].click()
    })
    expect(host.textContent).toContain('روش محاسبهٔ هدف')
    expect(host.textContent).toContain('ذخیرهٔ تنظیمات هیدراتاسیون')
  })

  it('renders WaterTrackerCard widget with two-row layout (hero progress + 3 glanceable tiles)', async () => {
    const sampleS = {
      hydrationGoalMode: 'manual',
      hydrationGoal: 3000,
      hydration: {},
    }
    await mount(<WaterTrackerCard S={sampleS} />)

    expect(host.querySelector('section').getAttribute('aria-label')).toBe('مصرف آب و هیدراتاسیون')
    expect(host.textContent).toContain('مصرف آب')
    expect(host.textContent).toContain('باقی‌مانده')
    expect(host.textContent).toContain('ریتم الان')
    expect(host.querySelector('[role="progressbar"]')).not.toBeNull()
  })
})
