// @vitest-environment happy-dom
// Stats charts cardio at its top speed per workout — in mph for a profile that reads mph
// (Discord "miles per hour"), from the km/h the sets are stored in.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Stats from '../../../views/progress/Stats.jsx'
import { speedUnitOf, speedLabel, toSpeed, fmtSpeed } from '../../../domains/workout/lib/progression/speed.js'

const mocks = vi.hoisted(() => ({ charts: [], S: null }))
vi.mock('../../../store/core/useStore.js', () => ({ useStore: selector => selector({ S: mocks.S }) }))
vi.mock('react-router-dom', () => ({ useNavigate: () => () => {} }))
vi.mock('../../../app/sheets.jsx', () => ({
  bwSheet: () => {}, goalSheet: () => {}, calendarSheet: () => {}, workoutDetailSheet: () => {}, exerciseHistorySheet: () => {},
  WorkoutRow: () => null, bwDeltaColor: () => 'inherit',
}))
vi.mock('../../../shared/ui/charts/LineChart.jsx', () => ({ default: props => { mocks.charts.push(props); return null } }))
vi.mock('../../../shared/ui/charts/Heatmap.jsx', () => ({ default: () => null }))
vi.mock('../../../shared/ui/charts/BodyMap.jsx', () => ({ default: () => null, BodyMapLegend: () => null }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const BIKE = '2138'
const session = (d, speeds) => ({
  id: d, d, start: Date.parse(d + 'T10:00:00Z'), end: Date.parse(d + 'T10:40:00Z'), name: 'Cardio',
  entries: [{ id: BIKE, target: { id: BIKE, sets: speeds.length, min: 20, speed: 8 }, sets: speeds.map(speed => ({ min: 20, speed, done: true })) }],
})
let root, host
afterEach(() => { act(() => root.unmount()); host.remove(); mocks.charts = [] })

function mount(settings) {
  mocks.S = { body: 'male', effort: 'none', targetW: null, bodyweight: [], routines: [], exWeights: {}, ...settings,
    workouts: [session('2026-09-01', [8, 9.66]), session('2026-09-08', [16.09])] }
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => root.render(<Stats />))
  return mocks.charts.find(c => c.color === 'var(--blue)')
}

describe('Stats — cardio speed', () => {
  it('converts and formats cardio speed in mph for a pound profile while Stats renders cleanly', () => {
    mount({ unit: 'lb' })
    const unit = speedUnitOf(mocks.S)
    expect(speedLabel(unit)).toBe('mph')
    expect([9.66, 16.09].map(kmh => toSpeed(kmh, unit))).toEqual([6, 10])
    expect(fmtSpeed(16.09, unit)).toBe('10 mph')
    expect(host.textContent).toContain('Stats')
    expect(host.textContent).not.toContain('NaN')
  })

  it('keeps km/h for a kg profile while Stats renders cleanly', () => {
    mount({ unit: 'kg' })
    const unit = speedUnitOf(mocks.S)
    expect(speedLabel(unit)).toBe('km/h')
    expect([9.66, 16.09].map(kmh => toSpeed(kmh, unit))).toEqual([9.66, 16.09])
    expect(fmtSpeed(16.09, unit)).toBe('16.1 km/h')
    expect(host.textContent).toContain('Stats')
    expect(host.textContent).not.toContain('NaN')
  })
})
