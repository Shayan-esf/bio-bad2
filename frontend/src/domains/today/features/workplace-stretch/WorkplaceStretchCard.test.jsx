// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { buildStretchRoutines, STRETCH_PROGRAMS } from './workplace-stretch-data.js'
import WorkplaceStretchCard from './WorkplaceStretchCard.jsx'

vi.mock('../../../companion/store/companion-store.js', () => ({
  useCompanionStore: selector => selector({ injuries: [], occupation: 'desk_job', dailyActivityLevel: 'mostly_sitting' }),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

/**
 * The card renders buildStretchRoutines() straight into its two rows, so that function's contract
 * is what the data tests below pin down. The render tests pin the visibility window: the card is
 * on the Today page only during 07:00–21:00, because an always-on desk-break card crowds it.
 */
describe('WorkplaceStretchCard data contract', () => {
  it('gives the card exactly two rows to map', () => {
    expect(buildStretchRoutines({ hour: 13, dayIndex: 20000 })).toHaveLength(2)
  })

  it('gives every row a title and subtitle to render', () => {
    buildStretchRoutines({ hour: 13, dayIndex: 20000 }).forEach(routine => {
      expect(routine.title).toBeTruthy()
      expect(routine.subtitle).toBeTruthy()
    })
  })

  it('badges one row only', () => {
    const routines = buildStretchRoutines({ hour: 13, dayIndex: 20000 })
    expect(routines.filter(r => r.isNow)).toHaveLength(1)
  })

  it('titles every row from the program registry', () => {
    const titles = new Set(STRETCH_PROGRAMS.map(p => p.title))
    buildStretchRoutines({ hour: 13, dayIndex: 20000 }).forEach(routine => {
      expect(titles.has(routine.title)).toBe(true)
    })
  })

  it('never offers the same program in both rows', () => {
    const ids = buildStretchRoutines({ hour: 9, dayIndex: 20000 }).map(r => r.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('WorkplaceStretchCard visibility window', () => {
  let root

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
  })

  afterEach(() => {
    if (root) act(() => root.unmount())
    root = null
    document.body.innerHTML = ''
    vi.useRealTimers()
  })

  function renderAtHour(hour) {
    vi.setSystemTime(new Date(2026, 10, 9, hour, 30, 0))
    root = createRoot(document.body.appendChild(document.createElement('div')))
    act(() => root.render(<WorkplaceStretchCard />))
  }

  it('renders inside the window', () => {
    renderAtHour(12)
    expect(document.body.textContent).toContain('الان چی بهت می‌خوره؟')
  })

  it('renders at the 07:00 start edge', () => {
    renderAtHour(7)
    expect(document.body.textContent).toContain('الان چی بهت می‌خوره؟')
  })

  it('renders nothing at night', () => {
    renderAtHour(23)
    expect(document.body.textContent).toBe('')
  })

  it('renders nothing at the 21:00 end edge', () => {
    renderAtHour(21)
    expect(document.body.textContent).toBe('')
  })

  it('renders nothing before dawn', () => {
    renderAtHour(3)
    expect(document.body.textContent).toBe('')
  })
})