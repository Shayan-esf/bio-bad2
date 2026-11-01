// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import StartChooser from '../../../views/workout/StartChooser.jsx'
import { DEF, useStore } from '../../../store/core/useStore.js'
import { setLang } from '../../../shared/lib/i18n/i18n.js'
import * as sheets from '../../../app/sheets.jsx'

vi.mock('../../../app/sheets.jsx', () => ({
  startFlow: vi.fn(),
  dayOverrideSheet: vi.fn(),
  exerciseDetailSheet: vi.fn(),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('StartChooser component', () => {
  let root
  let container

  beforeEach(async () => {
    vi.clearAllMocks()
    // The cards under test are the Persian ones: the default language follows the device.
    await setLang('fa')
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    if (root) act(() => root.unmount())
    if (container) container.remove()
    await setLang('en')
  })

  it('renders today routine card when routine is scheduled for today', () => {
    const S = structuredClone(DEF)
    S.routines = [
      {
        id: 'r-today',
        name: 'سینه و پشت بازو',
        emoji: 'dumbbell',
        ex: [
          { id: '0025', sets: 3, targetSets: 3, restSec: 60 },
          { id: '0027', sets: 4, targetSets: 4, restSec: 90 },
        ],
      },
      {
        id: 'r-other',
        name: 'زیربغل و پا',
        emoji: 'flame',
        ex: [{ id: '0030', sets: 3 }],
      },
    ]
    // Set r-today for current weekday
    const dayIdx = new Date().getDay()
    S.week = { [dayIdx]: ['r-today'] }
    S.schedule = { [dayIdx]: ['r-today'] }

    useStore.setState({ S })

    act(() => {
      root.render(
        <MemoryRouter>
          <StartChooser />
        </MemoryRouter>
      )
    })

    expect(container.textContent).toContain('سینه و پشت بازو')
    expect(container.textContent).toContain('شروع تمرین امروز')
    expect(container.textContent).toContain('حرکت')
    expect(container.textContent).toContain('ست')
    expect(container.textContent).toContain('سایر برنامه‌ها و روتین‌ها')
    expect(container.textContent).toContain('زیربغل و پا')

    // Click primary start CTA
    const startBtn = container.querySelector('button[type="button"]')
    const mainStartBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('شروع تمرین امروز')
    )
    expect(mainStartBtn).toBeTruthy()
    act(() => mainStartBtn.click())
    expect(sheets.startFlow).toHaveBeenCalledWith(['r-today'])
  })

  it('renders serene rest day card when no routine is scheduled for today', () => {
    const S = structuredClone(DEF)
    S.routines = [
      {
        id: 'r-leg',
        name: 'عضلات پا',
        emoji: 'legs',
        ex: [{ id: '0030', sets: 3 }],
      },
    ]
    S.schedule = {}
    S.dayPlan = {}

    useStore.setState({ S })

    act(() => {
      root.render(
        <MemoryRouter>
          <StartChooser />
        </MemoryRouter>
      )
    })

    expect(container.textContent).toContain('روز استراحت')
    expect(container.textContent).toContain('عضلات پا')

    // Click freestyle button
    const freestyleBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('تمرین آزاد و بدون برنامه')
    )
    expect(freestyleBtn).toBeTruthy()
    act(() => freestyleBtn.click())
    expect(sheets.startFlow).toHaveBeenCalledWith([])
  })

  it('renders empty state when there are no routines in the store', () => {
    const S = structuredClone(DEF)
    S.routines = []
    S.schedule = {}
    S.dayPlan = {}

    useStore.setState({ S })

    act(() => {
      root.render(
        <MemoryRouter>
          <StartChooser />
        </MemoryRouter>
      )
    })

    expect(container.textContent).toContain('هنوز برنامه‌ای نساخته‌اید')
  })
})
