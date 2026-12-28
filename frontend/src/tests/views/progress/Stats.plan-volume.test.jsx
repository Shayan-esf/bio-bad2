// @vitest-environment happy-dom
// Weekly muscle volume, as planned: it lived on Plan until v1.3.11 and is analysis, so it moved to
// Stats, right after Muscle balance (Plan keeps a row that links here, /stats?focus=weekly-volume).
// What it counts did not change: every weekday routine once, plus a running rotation's sessions.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ S: null }))
vi.mock('../../../store/core/useStore.js', () => ({ useStore: selector => selector({ S: mocks.S }) }))
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }))
vi.mock('../../../app/sheets.jsx', () => ({
  bwSheet: vi.fn(), goalSheet: vi.fn(), calendarSheet: vi.fn(), workoutDetailSheet: vi.fn(),
  exerciseHistorySheet: vi.fn(), WorkoutRow: () => React.createElement('div'), bwDeltaColor: () => '', weighInsSheet: vi.fn(),
}))
vi.mock('../../../shared/ui/charts/Heatmap.jsx', () => ({ default: () => React.createElement('div') }))
vi.mock('../../../shared/ui/charts/LineChart.jsx', () => ({ default: () => React.createElement('div') }))
vi.mock('../../../shared/ui/charts/BodyMap.jsx', () => ({ default: () => React.createElement('div'), BodyMapLegend: () => null }))

import WeeklyPlanVolume from '../../../domains/stats/features/weekly-planning/WeeklyPlanVolumeCard.jsx'
import { WeeklyPlanVolumeCard } from '../../../domains/stats/index.js'

const press = { id: 'press', n: 'Press', primaries: ['chest'], secondaries: ['triceps'], custom: true }
const state = over => ({
  unit: 'kg', body: 'male', effort: null, targetW: null, bodyweight: [], exWeights: {}, workouts: [], dayPlan: {},
  routines: [{ id: 'push', name: 'Push', emoji: null, ex: [{ id: press.id, sets: 2 }] }],
  customEx: [press], week: { 1: ['push'] }, weekStart: 1, queue: null, rotation: null, ...over,
})

let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove(); window.location.hash = '' })

const card = () => host.querySelector('[data-weekly-muscle-volume]')
const render = S => act(() => root.render(<WeeklyPlanVolume S={S} />))

describe('Stats — weekly muscle volume from the plan', () => {
  it('shows every non-zero effective-set total from the recurring schedule', () => {
    render(state())
    expect(card().textContent).toContain('Weekly muscle volume')
    expect(card().textContent).toContain('Chest')
    expect(card().textContent).toContain('2 sets')
    expect(card().textContent).toContain('Triceps')
    expect(card().textContent).toContain('0.8 sets')
  })

  it('follows the weekly schedule: a routine on two days counts twice', () => {
    render(state({ week: { 1: ['push'], 3: 'push' } }))
    expect(card().textContent).toContain('Chest')
    expect(card().textContent).toContain('4 sets')
    expect(card().textContent).toContain('Triceps')
    expect(card().textContent).toContain('1.6 sets')
  })

  it('counts the sessions of a running rotation too', () => {
    render(state({ week: {}, queue: { ids: ['push'], since: Date.now(), startsOn: '2026-01-01', label: 'R' } }))
    expect(card().textContent).toContain('Chest')
    expect(card().textContent).toContain('2 sets')
  })

  it('says so when the plan has no volume', () => {
    render(state({ week: { 1: ['stale'] } }))
    expect(card().textContent).toContain('No planned volume')
    expect(card().textContent).not.toContain('Optimal: 10+ sets')
  })

  it('omits explicit zero-weight muscles', () => {
    const zeroPress = { id: 'zero-press', n: 'Zero press', muscleWeights: { chest: 1, biceps: 0 }, custom: true }
    render(state({ customEx: [zeroPress], routines: [{ id: 'z', name: 'Zero', ex: [{ id: zeroPress.id, sets: 2 }] }], week: { 1: ['z'] } }))
    expect(card().textContent).toContain('Chest')
    expect(card().textContent).toContain('2 sets')
    expect(card().textContent).not.toContain('Biceps')
  })

  it('shows the top six and opens the rest on Show all', () => {
    const many = { id: 'many', n: 'Many', primaries: ['chest', 'lats', 'quads', 'glutes', 'hamstrings', 'calves', 'biceps'], secondaries: [], custom: true }
    render(state({ customEx: [many], routines: [{ id: 'm', name: 'M', ex: [{ id: many.id, sets: 3 }] }], week: { 1: ['m'] } }))
    const matrixItems = () => card().querySelectorAll('.card-spec-chart')[1].querySelectorAll('.grid.grid-cols-2.gap-2 > div')
    expect(matrixItems().length).toBe(6)
    const more = [...card().querySelectorAll('button')].find(b => b.textContent.includes('Show all (7)'))
    expect(more).toBeTruthy()
    act(() => more.click())
    expect(matrixItems().length).toBe(7)
    const less = [...card().querySelectorAll('button')].find(b => b.textContent.includes('Show less'))
    expect(less).toBeTruthy()
    act(() => less.click())
    expect(matrixItems().length).toBe(6)
  })

  it('is exported from @domains/stats/index.js with its weekly-volume anchor id', () => {
    expect(WeeklyPlanVolumeCard).toBe(WeeklyPlanVolume)
    render(state())
    expect(card().id).toBe('weekly-volume')
    expect(card().hasAttribute('data-weekly-muscle-volume')).toBe(true)
  })

  it('computes push/pull/legs/core split totals from the weekly schedule', () => {
    render(state({ week: { 1: ['push'] } }))
    expect(card().textContent).toContain('Movement split distribution')
    expect(card().textContent).toContain('Push')
    expect(card().textContent).toContain('2.8')
  })
})
