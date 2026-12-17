// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import HealthRecordsDetailView from '../../components/HealthRecordsDetailView.jsx'
import { fetchHealthDetailRecords } from '../../platform/health-detail-data.js'
import { todayISO } from '@shared/lib/i18n/format.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const app = vi.hoisted(() => ({ S: { workouts: [] } }))
vi.mock('@store/core/useStore.js', () => ({ useStore: (selector) => selector(app) }))
vi.mock('@app/lib/dev-auth.js', () => ({ isLocalhost: () => true }))
vi.mock('@app/lib/mobile.js', () => ({ MOBILE: false }))
vi.mock('../../platform/health-detail-data.js', () => ({
  fetchHealthDetailRecords: vi.fn(async ({ date }) => ({
    ok: true,
    records: [{ date, activeCalories: 517, totalCalories: 2000 }],
  })),
  readPhoneStepsRecords: vi.fn(async () => []),
}))
vi.mock('../../platform/health-api.js', () => ({
  fetchHealthSummary: vi.fn(async () => ({ ok: true, summaries: [] })),
}))
vi.mock('@shared/ui/share/index.js', () => ({
  ShareCardStudio: () => null,
  useShareCard: () => ({ open: vi.fn() }),
}))
vi.mock('@shared/ui/DateStrip.jsx', () => ({ default: ({ selectedIso }) => <time>{selectedIso}</time> }))
vi.mock('@shared/ui/PageInfoDialog.jsx', () => ({ default: () => null }))
describe('Energy detail route', () => {
  let host, root
  beforeEach(async () => {
    _setLangState('fa', null, null, null)
    app.S.workouts = [{ d: todayISO(), name: 'Test workout', id: 12, kcal: 120 }]
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    await act(async () =>
      root.render(
        <MemoryRouter initialEntries={['/health/records/energy']}>
          <Routes>
            <Route path="/health/records/:metric" element={<HealthRecordsDetailView />} />
          </Routes>
        </MemoryRouter>
      )
    )
  })
  afterEach(() => {
    act(() => root.unmount())
    host.remove()
    vi.clearAllMocks()
  })
  it('defaults to isolated local samples and supports daily navigation and empty mode', async () => {
    expect(host.querySelector('.ed-main strong').textContent).toBe('۶۴۰')
    expect(host.textContent).not.toContain('Test workout')
    await act(async () => host.querySelector('.ed-week button').click())
    expect(host.querySelector('time').textContent).not.toBe(todayISO())
    expect(host.querySelector('.ed-main strong').textContent).toBe('۴۸۰')
    await act(async () => host.querySelectorAll('.ed-modes button')[2].click())
    expect(host.querySelector('.ed-main strong').textContent).toBe('—')
    expect(fetchHealthDetailRecords).not.toHaveBeenCalled()
  })
  it('reads live totals and links to workouts without adding their calories twice', async () => {
    await act(async () => host.querySelectorAll('.ed-modes button')[1].click())
    expect(host.querySelector('.ed-main strong').textContent).toBe('۵۱۷')
    expect(host.querySelector('.ed-entry').getAttribute('href')).toBe('/workout/detail/12')
    expect(fetchHealthDetailRecords).toHaveBeenCalledTimes(7)
  })
})
