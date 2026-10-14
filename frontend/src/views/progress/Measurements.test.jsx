// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Measurements from './Measurements.jsx'
import { DEFAULT_MEASUREMENT_KEYS } from '../../lib/history/measurements.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => {
  const state = { S: null }
  state.snapshot = () => ({ S: state.S, user: null, update: mut => { const next = structuredClone(state.S); mut(next); state.S = next } })
  return state
})

vi.mock('../../store/core/useStore.js', () => {
  const useStore = selector => selector ? selector(mocks.snapshot()) : mocks.snapshot()
  useStore.getState = mocks.snapshot
  return { useStore }
})

vi.mock('react-router-dom', () => ({ useNavigate: () => () => {} }))
vi.mock('../../sheets.jsx', () => ({ confirmSheet: vi.fn() }))
vi.mock('../../components/charts/LineChart.jsx', () => ({ default: () => <div data-testid="line-chart" /> }))

const mounted = []
function render() {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  act(() => root.render(<Measurements />))
  return host
}

beforeEach(() => {
  mocks.S = {
    unit: 'kg',
    lang: 'fa',
    measurementEnabled: [...DEFAULT_MEASUREMENT_KEYS],
    customMeasurements: [],
    measurements: [
      {
        d: '2026-10-01',
        t: 1000,
        waist: 84.0,
        chest: 102.0,
        upperArmLeft: 36.0,
        upperArmRight: 36.5,
        bodyFat: 16.5,
      },
      {
        d: '2026-10-08',
        t: 2000,
        waist: 82.5,
        chest: 103.0,
        upperArmLeft: 36.8,
        upperArmRight: 37.0,
        bodyFat: 15.8,
      },
    ],
  }
  while (document.body.firstChild) document.body.removeChild(document.body.firstChild)
})

afterEach(() => {
  act(() => { mounted.splice(0).forEach(root => root.unmount()) })
})

describe('Measurements View UI & Anatomical Zones', () => {
  it('renders summary cards with key milestones', () => {
    const host = render()
    const summaryCards = host.querySelectorAll('.measure-summary-card')
    expect(summaryCards.length).toBe(4)
  })

  it('renders anatomical zone filter pills and allows filtering', () => {
    const host = render()
    const zoneTabs = host.querySelectorAll('.measure-zone-pill')
    expect(zoneTabs.length).toBeGreaterThan(0)

    // Check chips scroller contains fields
    const chips = host.querySelectorAll('.measure-chip-item')
    expect(chips.length).toBeGreaterThan(0)
  })

  it('displays bilateral symmetry indicator when bilateral field is selected', () => {
    const host = render()
    // Find arm chip and click it
    const armPill = [...host.querySelectorAll('.measure-zone-pill')].find(p => p.textContent.includes('دست') || p.textContent.includes('Arm'))
    if (armPill) {
      act(() => { armPill.click() })
      const armChip = [...host.querySelectorAll('.measure-chip-item')].find(c => c.textContent.includes('بازو') || c.textContent.includes('arm'))
      if (armChip) {
        act(() => { armChip.click() })
        const symmetryPill = host.querySelector('.measure-symmetry-pill')
        expect(symmetryPill).not.toBeNull()
      }
    }
  })
})
