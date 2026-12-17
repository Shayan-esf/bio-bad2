// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import WorkoutBurnStatsCard from './WorkoutBurnStatsCard.jsx'
import WorkoutBurnDetail from '@views/progress/WorkoutBurnDetail.jsx'
import { useStore } from '@store/core/useStore.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

vi.mock('@app/lib/dev-auth.js', () => ({ isLocalhost: () => false }))
vi.mock('@domains/health/platform/health-detail-data.js', () => ({
  fetchHealthDetailRecords: vi.fn(async () => ({ ok: true, records: [] })),
  readPhoneStepsRecords: vi.fn(async () => []),
}))
vi.mock('@domains/health/platform/health-api.js', () => ({
  fetchHealthSummary: vi.fn(async () => ({ ok: true, summaries: [] })),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const todayIso = new Date().toISOString().slice(0, 10)
const sampleWorkouts = [
  {
    id: 'w-1',
    name: 'تمرین پا',
    d: todayIso,
    durationMin: 45,
    entries: [
      {
        id: 'barbell_squat',
        n: 'Barbell Squat',
        bp: 'upper legs',
        sets: [
          { r: 8, w: 100, done: true, rpe: 8.5 },
          { r: 8, w: 100, done: true, rpe: 9 },
        ],
      },
    ],
  },
]

describe('WorkoutBurnStatsCard & WorkoutBurnDetail', () => {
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

  it('renders a compact overview card and navigates to /workout-burn on click', () => {
    const nav = vi.fn()
    const S = { unit: 'kg', bodyweight: [{ d: todayIso, w: 78 }], workouts: sampleWorkouts }

    act(() => {
      root.render(
        <MemoryRouter>
          <WorkoutBurnStatsCard S={S} workouts={sampleWorkouts} nav={nav} />
        </MemoryRouter>,
      )
    })

    const text = host.textContent
    expect(text).toContain('کالری‌سوزی تمرینات')
    expect(text).toContain('میانگین هر جلسه')
    expect(text).toContain('شدت')
    // Range switcher belongs on the detail page, not the overview card
    expect(text).not.toContain('۱۲ه')

    const barLabels = Array.from(host.querySelectorAll('div.grid.grid-cols-4 > div > span')).map(el => el.textContent)
    expect(barLabels).toHaveLength(4)
    expect(barLabels[0]).toBe('این هفته')
    expect(barLabels.slice(1).every(lbl => lbl.startsWith('هفته '))).toBe(true)

    const section = host.querySelector('section.card')
    expect(section).not.toBeNull()
    act(() => {
      section.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(nav).toHaveBeenCalledWith('/workout-burn')
  })

  it('renders the full WorkoutBurnDetail page with timeframe switcher and breakdown', async () => {
    const prevS = useStore.getState().S
    useStore.setState({
      S: {
        ...prevS,
        unit: 'kg',
        bodyweight: [{ d: todayIso, w: 78 }],
        workouts: sampleWorkouts,
      },
    })

    try {
      await act(async () => {
        root.render(
          <MemoryRouter initialEntries={['/workout-burn']}>
            <WorkoutBurnDetail />
          </MemoryRouter>,
        )
      })

      const text = host.textContent
      expect(text).toContain('کالری‌سوزی تمرینات')
      expect(text).toContain('۷ روز')
      expect(text).toContain('۴ هفته')
      expect(text).not.toContain('۸ هفته')
      expect(text).toContain('۱۲ هفته')
      expect(text).toContain('روند هفت‌روزه')
      expect(text).toContain('جلسات ۷ روز اخیر')
      expect(text).toContain('منبع کالری فعال')
      expect(text).toContain('تمرین پا')
      expect(text).not.toContain('تقویم')
      expect(host.querySelector('.energy-detail')).not.toBeNull()
      expect(host.querySelectorAll('.ed-hero, .ed-panel')).toHaveLength(4)
      expect(host.querySelectorAll('.ed-modes')).toHaveLength(1)
      expect(host.querySelector('.ed-session')).not.toBeNull()
      expect(host.querySelector('.ed-source')).not.toBeNull()
      expect(host.querySelector('.burn-flame')).not.toBeNull()

      // Switch to 4-week METs view inside the same unified layout
      const fourWeekBtn = Array.from(host.querySelectorAll('.ed-modes button')).find(b => b.textContent === '۴ هفته')
      expect(fourWeekBtn).not.toBeNull()
      await act(async () => {
        fourWeekBtn.click()
      })

      const weeklyText = host.textContent
      expect(weeklyText).toContain('روند هفتگی کالری‌سوزی')
      expect(weeklyText).toContain('تفکیک انرژی بر اساس نوع فعالیت')
      expect(weeklyText).toContain('جلسات این بازه')
      expect(weeklyText).toContain('تمرین پا')
      expect(host.querySelector('.ed-session')).not.toBeNull()
      expect(host.querySelectorAll('.ed-hero, .ed-panel')).toHaveLength(4)
    } finally {
      useStore.setState({ S: prevS })
    }
  })
})
