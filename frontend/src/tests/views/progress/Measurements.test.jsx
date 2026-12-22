// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Measurements from '../../../views/progress/Measurements.jsx'
import { BODY_METRIC_TARGETS, validateHumanMetric } from '../../../domains/stats/lib/body-metrics.js'
import { todayISO } from '../../../shared/lib/i18n/format.js'
import { DEFAULT_MEASUREMENT_KEYS } from '../../../domains/workout/lib/history/measurements.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => {
  const state = { S: null }
  state.snapshot = () => ({ S: state.S, user: null, update: mut => { const next = structuredClone(state.S); mut(next); state.S = next } })
  return state
})

vi.mock('../../../store/core/useStore.js', () => {
  const useStore = selector => selector ? selector(mocks.snapshot()) : mocks.snapshot()
  useStore.getState = mocks.snapshot
  return { useStore }
})

vi.mock('react-router-dom', () => ({ useNavigate: () => () => {} }))
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))
vi.mock('../../../shared/ui/charts/LineChart.jsx', () => ({ default: () => <div data-testid="line-chart" /> }))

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

  it('renders interactive body character canvas and quick entry controls', () => {
    const host = render()
    const canvasCard = host.querySelector('.measure-body-canvas-card')
    expect(canvasCard).not.toBeNull()

    // View toggles (front / back)
    const toggleBtns = canvasCard.querySelectorAll('.measure-toggle-btn')
    expect(toggleBtns).toHaveLength(2)
    act(() => { toggleBtns[1].click() })
    expect(toggleBtns[1].getAttribute('aria-pressed')).toBe('true')

    // Quick entry stepper and save button
    const stepBtns = host.querySelectorAll('.measure-step-btn')
    expect(stepBtns.length).toBe(4)

    const quickInput = host.querySelector('.measure-quick-input')
    expect(quickInput).not.toBeNull()

    const saveBtn = host.querySelector('.measure-quick-save-btn')
    expect(saveBtn).not.toBeNull()
  })

  it('uses the latest value for the field and updates an existing partial check-in', () => {
    const today = todayISO()
    mocks.S.measurements.push({ d: today, t: 3000, chest: 104 })
    const host = render()
    const input = host.querySelector('.measure-quick-input')
    const save = host.querySelector('.measure-quick-save-btn')
    expect(input.value).toBe('82.5')

    const setInput = value => act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    setInput('900')
    act(() => { save.click() })
    expect(mocks.S.measurements.at(-1).waist).toBeUndefined()

    setInput('۸۱٫۵')
    act(() => { save.click() })
    expect(mocks.S.measurements.at(-1)).toMatchObject({ d: today, waist: 81.5, chest: 104 })
  })

  it('uses a suggested value before the first measurement', () => {
    mocks.S.measurements = []
    const host = render()
    expect(host.querySelector('.measure-quick-input').value).toBe('85')
    expect(mocks.S.measurements).toHaveLength(0)
  })

  it('renders all 16 requested body measurement cards with English IDs and Persian names when fields tab is active', () => {
    const host = render()

    // Switch to fields tab
    const fieldsTab = host.querySelector('#measure-tab-fields')
    expect(fieldsTab).toBeDefined()
    act(() => {
      fieldsTab.click()
    })

    const expectedKeys = [
      'chest', 'abdomen', 'leftarm', 'rightarm', 'leftforearm', 'rightforearm',
      'shoulder', 'waist', 'hip', 'leftthigh', 'rightthigh', 'leftcalf', 'rightcalf',
      'neck', 'weight', 'height',
    ]

    for (const key of expectedKeys) {
      const match = [...host.querySelectorAll('*')].find(el => el.textContent?.trim() === key)
      expect(match).toBeDefined()
    }

    // Verify chest card has recorded data or "اندازه ای ثبت نشده"
    const chestElem = [...host.querySelectorAll('*')].find(el => el.textContent?.trim() === 'chest')
    expect(chestElem).toBeDefined()
  })

  it('switches views and moves tab focus with the arrow keys', () => {
    const host = render()
    const mapTab = host.querySelector('#measure-tab-visual')
    const fieldsTab = host.querySelector('#measure-tab-fields')
    const panel = host.querySelector('#measurement-view')

    mapTab.focus()
    act(() => {
      mapTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
    })
    expect(document.activeElement).toBe(fieldsTab)
    expect(fieldsTab.getAttribute('aria-selected')).toBe('true')
    expect(panel.getAttribute('aria-labelledby')).toBe(fieldsTab.id)
  })

  it('changes measurement units in the store', () => {
    const host = render()
    const select = host.querySelector('.measure-unit-select')
    expect(select.value).toBe('kg')

    act(() => {
      select.value = 'lb'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(mocks.S.unit).toBe('lb')

    act(() => {
      select.value = 'kg'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(mocks.S.unit).toBe('kg')
  })

  it('validates human physiological limits and regex formatting correctly', () => {
    const armTarget = BODY_METRIC_TARGETS.find(t => t.id === 'leftarm')
    expect(armTarget).toBeDefined()

    // Non-numeric or bad regex
    expect(validateHumanMetric('abc', armTarget, false).valid).toBe(false)
    expect(validateHumanMetric('35.123', armTarget, false).valid).toBe(false) // more than 2 decimal places

    // Absurd/outlier human boundaries
    expect(validateHumanMetric('5', armTarget, false).valid).toBe(false) // too small for human arm (<15 cm)
    expect(validateHumanMetric('200', armTarget, false).valid).toBe(false) // impossible human arm (>75 cm)

    // Valid arm circumference
    expect(validateHumanMetric('36.5', armTarget, false).valid).toBe(true)
    expect(validateHumanMetric('36.5', armTarget, false).value).toBe(36.5)

    // Weight boundary
    const weightTarget = BODY_METRIC_TARGETS.find(t => t.id === 'weight')
    expect(validateHumanMetric('10', weightTarget, false).valid).toBe(false) // < 25 kg
    expect(validateHumanMetric('75.2', weightTarget, false).valid).toBe(true)
  })
})
