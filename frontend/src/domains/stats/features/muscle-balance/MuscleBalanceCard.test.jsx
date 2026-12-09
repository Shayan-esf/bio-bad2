// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MuscleBalanceCard from './MuscleBalanceCard.jsx'
import MuscleGoalsSheet from './MuscleGoalsSheet.jsx'
import { useUI } from '@store/ui/useUI.js'

const mocks = vi.hoisted(() => ({
  S: {
    unit: 'kg',
    body: 'male',
    weekStart: 6,
    routines: [{ id: 'push', name: 'Push', ex: [{ id: 'press', sets: 10 }] }],
    customEx: [{ id: 'press', n: 'Press', primaries: ['chest'], secondaries: [], custom: true }],
    week: { 6: ['push'] },
    workouts: [
      {
        id: 'w1',
        d: '2026-09-30',
        start: new Date('2026-09-30T12:00:00').getTime(),
        entries: [{ id: 'press', exercise: { primaries: ['chest'], secondaries: [] }, sets: [{ done: true }, { done: true }] }],
      },
    ],
  },
  update: vi.fn(),
  toast: vi.fn(),
}))

vi.mock('@store/core/useStore.js', () => {
  const hook = selector => selector({ S: mocks.S, update: mocks.update })
  hook.getState = () => ({ S: mocks.S, update: mocks.update })
  return { useStore: hook }
})

vi.mock('@app/sheets.jsx', () => ({
  exerciseHistorySheet: vi.fn(),
}))

vi.mock('@shared/ui/charts/BodyMap.jsx', () => ({
  default: ({ load }) => React.createElement('div', { 'data-body-map': true, 'data-load': JSON.stringify(load || {}) }),
  BodyMapLegend: () => React.createElement('div', { 'data-body-map-legend': true }),
  useBodyPaths: () => null,
}))

let host, root
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 8, 30, 12).getTime())
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mocks.update.mockReset()
  useUI.setState({ sheets: [], toast: mocks.toast })
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.useRealTimers()
})

describe('MuscleBalanceCard header & MuscleGoalsSheet', () => {
  it('renders a compact 2-row header with a single Segmented control and Goals button', () => {
    act(() => root.render(<MuscleBalanceCard S={mocks.S} onShare={vi.fn()} />))
    expect(host.querySelectorAll('.seg')).toHaveLength(1)
    const segButtons = [...host.querySelectorAll('.seg > button')]
    expect(segButtons).toHaveLength(4)

    const goalsBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('Goals') || b.textContent.includes('هدف'))
    expect(goalsBtn).toBeTruthy()

    act(() => goalsBtn.click())
    expect(useUI.getState().sheets).toHaveLength(1)
  })

  it('saves weekly muscle set goals from MuscleGoalsSheet', () => {
    const close = vi.fn()
    act(() => root.render(<MuscleGoalsSheet close={close} />))
    const saveBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('Save goals') || b.textContent.includes('ذخیره اهداف'))
    expect(saveBtn).toBeTruthy()
    act(() => saveBtn.click())
    expect(mocks.update).toHaveBeenCalledTimes(1)
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('updates selected week and filters workouts when navigating weeks with Saturday weekStart', () => {
    // 2026-09-30 is Wednesday; Saturday-start week begins 2026-09-26, previous week begins 2026-09-19.
    const state = {
      ...mocks.S,
      workouts: [
        {
          id: 'w-sat',
          d: '2026-09-26',
          start: new Date('2026-09-26T12:00:00').getTime(),
          entries: [{ id: 'press', exercise: { primaries: ['chest'], secondaries: [] }, sets: [{ done: true }, { done: true }] }],
        },
        {
          id: 'w-prev',
          d: '2026-09-21',
          start: new Date('2026-09-21T12:00:00').getTime(),
          entries: [{ id: 'press', exercise: { primaries: ['chest'], secondaries: [] }, sets: [{ done: true }, { done: true }, { done: true }] }],
        },
      ],
    }

    act(() => root.render(<MuscleBalanceCard S={state} onShare={vi.fn()} />))
    const weekWrap = host.querySelector('[data-weekly-volume-comparison]')
    expect(weekWrap.getAttribute('data-week')).toBe('2026-09-26')
    const chestRowCurrent = host.querySelector('[data-muscle-volume="chest"]')
    expect(chestRowCurrent.textContent).toContain('2/10')

    const prevBtn = host.querySelector('button[aria-label="Previous week"], button[aria-label="هفته قبل"]')
    expect(prevBtn).toBeTruthy()
    act(() => prevBtn.click())

    expect(weekWrap.getAttribute('data-week')).toBe('2026-09-19')
    const chestRowPrev = host.querySelector('[data-muscle-volume="chest"]')
    expect(chestRowPrev.textContent).toContain('3')
  })

  it('opens the interactive radar chart in details view and displays selected muscle data', () => {
    act(() => root.render(<MuscleBalanceCard S={mocks.S} onShare={vi.fn()} />))
    const toggle = host.querySelector('.weekly-volume-toggle')
    expect(toggle).toBeTruthy()
    act(() => toggle.click())

    const radar = host.querySelector('[data-muscle-radar-details]')
    expect(radar).toBeTruthy()

    const chestBtn = host.querySelector('[data-radar-muscle="chest"]')
    expect(chestBtn).toBeTruthy()
    act(() => chestBtn.click())

    const panel = host.querySelector('[data-radar-selected-panel]')
    expect(panel).toBeTruthy()
    expect(panel.textContent).toContain('2/10')
  })

  it('updates BodyMap load when switching from Week tab to 30D tab', () => {
    const state = {
      ...mocks.S,
      workouts: [
        {
          id: 'w-this-week',
          d: '2026-09-29',
          start: new Date('2026-09-29T12:00:00').getTime(),
          entries: [{ id: 'press', exercise: { primaries: ['chest'], secondaries: [] }, sets: [{ done: true }, { done: true }] }],
        },
        {
          id: 'w-14d-ago',
          d: '2026-09-16',
          start: new Date('2026-09-16T12:00:00').getTime(),
          entries: [{ id: 'squat', exercise: { primaries: ['quadriceps'], secondaries: [] }, sets: [{ done: true }, { done: true }, { done: true }, { done: true }] }],
        },
      ],
    }

    act(() => root.render(<MuscleBalanceCard S={state} onShare={vi.fn()} />))
    const mapWeek = host.querySelector('[data-body-map]')
    expect(JSON.parse(mapWeek.getAttribute('data-load'))).toEqual({ chest: 2 })

    const tab30d = [...host.querySelectorAll('.seg > button')].find(b => b.textContent === '30D' || b.textContent === '۳۰ روز')
    expect(tab30d).toBeTruthy()
    act(() => tab30d.click())

    const map30d = host.querySelector('[data-body-map]')
    expect(JSON.parse(map30d.getAttribute('data-load'))).toEqual({ chest: 2, quadriceps: 4 })
  })
})
