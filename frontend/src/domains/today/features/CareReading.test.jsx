// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import CaffeineTodayCard from './caffeine/CaffeineTodayCard.jsx'
import FastingTodayCard from './fasting/FastingTodayCard.jsx'
import WaterMetricsRow from './water-tracker/WaterMetricsRow.jsx'

const state = vi.hoisted(() => ({ S: { addons: { fasting_protocol: 'active' } } }))
vi.mock('@store/core/useStore.js', () => ({ useStore: selector => selector(state) }))

beforeEach(() => {
  _setLangState('fa', null, null, null)
})

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const roots = []
afterEach(() => {
  act(() => roots.splice(0).forEach(root => root.unmount()))
})

function render(card) {
  const host = document.createElement('div')
  const root = createRoot(host)
  roots.push(root)
  act(() => root.render(<MemoryRouter>{card}</MemoryRouter>))
  expect(host.querySelectorAll('.care-details li .calorie-macro-head > svg')).toHaveLength(3)
  expect(host.querySelector('.care-details [role=progressbar], .care-details [role=meter]')).toBeNull()
  return host
}

it.each([0, 60, 110])('shows water at %i percent with a bounded gauge', pct => {
  const hyd = { pct, target: 2000, total: 20 * pct, logs: [], isMet: pct >= 100, deficitMl: Math.max(0, 2000 - 20 * pct) }
  const host = render(<WaterMetricsRow care isFa hyd={hyd} />)
  expect(host.querySelector('.care-gauge').getAttribute('aria-valuenow')).toBe(String(Math.min(100, pct)))
})

it('keeps the actual amount visible above the caffeine cap', () => {
  const today = '2026-12-17'
  const S = { caffeine: { settings: { dailyGoal: 200 }, logs: { [today]: { entries: [{ mg: 260, at: Date.now() }] } } } }
  const host = render(<CaffeineTodayCard care S={S} today={today} />)
  expect(host.textContent).toContain('۲۶۰')
  expect(host.textContent).toContain('بالاتر از سقف')
  expect(host.querySelector('.care-gauge').getAttribute('aria-valuenow')).toBe('100')
})

it('distinguishes a proposed end time from a live countdown', () => {
  state.S.fasting = { startTime: null }
  expect(render(<FastingTodayCard care />).textContent).toContain('پایان با شروع الان')
  state.S.fasting.startTime = Date.now() - 3600000
  const active = render(<FastingTodayCard care />)
  expect(active.textContent).toContain('مانده تا هدف ناشتایی')
  expect(active.textContent).not.toContain('پایان با شروع الان')
})

