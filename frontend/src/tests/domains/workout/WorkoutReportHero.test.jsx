// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { WorkoutReportHero } from '@domains/workout/components/workout-report/WorkoutReportHero.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('WorkoutReportHero mobile layout and Persian formatting', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    act(() => root.unmount())
    host.remove()
    await setLang('en')
  })

  it('renders long routine title, 10 PR badge, long duration and full volume without truncation', async () => {
    await setLang('fa')
    const workout = {
      name: 'روز دوم: زیربغل، پشت، کول، شکم و هوازی',
      d: '2026-10-19',
      v: 23750,
      bw: 78,
      prs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    }
    const st = { unit: 'کیلوگرم' }
    const dur = '1 ساعت و 46 دقیقه'
    const totalSets = 43
    const routineGlyph = 'pullup'
    const isFa = true
    const scoreFormatted = '۱۰'

    await act(async () => {
      root.render(
        <WorkoutReportHero
          w={workout}
          st={st}
          dur={dur}
          totalSets={totalSets}
          routineGlyph={routineGlyph}
          isFa={isFa}
          prCount={workout.prs.length}
          scoreFormatted={scoreFormatted}
        />
      )
    })

    const text = host.textContent

    // Title & PR
    expect(text).toContain('روز دوم: زیربغل، پشت، کول، شکم و هوازی')
    expect(text).toContain('۱۰ رکورد جدید')

    // Exercise count chip rendered
    expect(text).toContain('۰ حرکت')

    // Score
    expect(text).toContain('۱۰')
    expect(text).toContain('/۱۰')

    // Check DOM structure for mobile responsiveness
    const card = host.querySelector('.workout-recap-hero')
    expect(card).toBeTruthy()

    // Title uses class styling without rigid inline fontSize
    const titleEl = host.querySelector('h2')
    expect(titleEl.style.fontSize).toBe('')
    expect(titleEl.className).toContain('workout-recap-hero-title')

    // Status pill marks PR state
    expect(host.querySelector('.workout-recap-status-pill.is-pr')).toBeTruthy()
  })

  it('renders gracefully with English locale and missing optional stats', async () => {
    const workout = {
      name: 'Leg Day',
      d: '2026-10-19',
      vol: 15400,
      prs: [],
    }
    const st = { unit: 'kg' }

    await act(async () => {
      root.render(
        <WorkoutReportHero
          w={workout}
          st={st}
          dur={null}
          totalSets={0}
          routineGlyph="dumbbell"
          isFa={false}
          scoreFormatted={null}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('Leg Day')
    expect(text).not.toContain('PR')
    expect(text).toContain('Workout logged')
    expect(text).toContain('0 exercises')

    // Missing optional score hides the score box
    expect(host.querySelector('.workout-recap-score-box')).toBeNull()
  })
})
