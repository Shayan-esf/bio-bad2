// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { WorkoutReportHero } from '@domains/workout/components/workout-report/WorkoutReportHero.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('WorkoutReportHero mobile layout and Persian formatting', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders long routine title, 10 PR badge, long duration and full volume without truncation', async () => {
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
          scoreFormatted={scoreFormatted}
        />
      )
    })

    const text = host.textContent

    // Title & PR
    expect(text).toContain('روز دوم: زیربغل، پشت، کول، شکم و هوازی')
    expect(text).toContain('PR')

    // Duration value rendered completely
    expect(text).toContain('1 ساعت و 46 دقیقه')

    // Full volume number and unit must NOT be truncated into ۲۳٬۷...
    expect(text).toContain('۲۳')
    expect(text).toContain('۷۵۰')
    expect(text).toContain('کیلوگرم')

    // Total sets & Score
    expect(text).toContain('۴۳')
    expect(text).toContain('۱۰')
    expect(text).toContain('از ۱۰')

    // Check DOM structure for mobile responsiveness
    const card = host.querySelector('.wd-hero-card')
    expect(card).toBeTruthy()

    // Title should not have rigid inline fontSize: 20
    const titleEl = host.querySelector('h3')
    expect(titleEl.style.fontSize).toBe('')
    expect(titleEl.className).toContain('font-bold')

    // Volume element should allow responsive wrapping or separate unit without nowrap ellipsis truncation
    const volTile = host.querySelectorAll('.wd-stat-tile')[1]
    const volVal = volTile.querySelector('.wd-tile-val')
    expect(volVal).toBeTruthy()
    expect(volVal.textContent).toMatch(/۲۳[,٬]۷۵۰/)
    expect(volVal.textContent).toContain('کیلوگرم')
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
    expect(text).toContain('15,400')
    expect(text).toContain('kg')

    // Empty stats should display dash fallback
    const tiles = host.querySelectorAll('.wd-stat-tile')
    expect(tiles[0].textContent).toContain('—') // duration
    expect(tiles[2].textContent).toContain('—') // sets
    expect(tiles[3].textContent).toContain('—') // score
  })
})
