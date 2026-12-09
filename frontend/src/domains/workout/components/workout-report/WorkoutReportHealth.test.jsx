// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import WorkoutReportHealth from './WorkoutReportHealth.jsx'

const provider = vi.hoisted(() => ({ status: vi.fn(), config: vi.fn(), vitals: vi.fn(), details: vi.fn() }))
vi.mock('@domains/health/platform/health-provider.js', () => ({
  HEALTH_PROVIDERS: { HEALTH_CONNECT: 'health-connect' },
  canReadHealthProvider: status => status.readGranted,
  getProviderStatus: provider.status,
  loadHealthConfig: provider.config,
  readProviderVitals: provider.vitals,
}))
vi.mock('@domains/health/platform/health-detail-data.js', () => ({ fetchHealthDetailRecords: provider.details }))

const start = new Date(2026, 11, 9, 15).getTime()
const workout = { start, end: start + 3600000, d: '2026-12-09' }
let host, root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  provider.status.mockReset().mockResolvedValue({ provider: 'health-connect', readGranted: true })
  provider.config.mockReset().mockResolvedValue({ on: true })
  provider.vitals.mockReset().mockResolvedValue({})
  provider.details.mockReset().mockResolvedValue({ records: [] })
  host = document.createElement('div')
  root = createRoot(host)
})
afterEach(() => act(() => root.unmount()))

it('hides the entire card when Health Connect has no measurements', async () => {
  await act(async () => root.render(<WorkoutReportHealth workout={workout} energy={4} />))
  expect(host.innerHTML).toBe('')
})

it('does not request measurements from Apple Health', async () => {
  provider.status.mockResolvedValue({ provider: 'healthkit', readGranted: true })
  await act(async () => root.render(<WorkoutReportHealth workout={workout} />))
  expect(provider.details).not.toHaveBeenCalled()
  expect(host.innerHTML).toBe('')
})

it('uses only sleep preceding the workout and heart rate within the session', async () => {
  provider.details.mockImplementation(({ type }) => Promise.resolve(type === 'sleep' ? {
    history: {
      today: {
        durationMinutes: 510,
        end: workout.end + 90 * 60000,
        sessions: [
          { start: start - 10 * 3600000, end: start - 3 * 3600000 },
          { start: workout.end, end: workout.end + 90 * 60000 },
        ],
      },
    },
  } : { records: [] }))
  provider.vitals.mockResolvedValue({ heartRate: [
    { time: start - 1, bpm: 200 },
    { time: start, bpm: 100 },
    { time: start + 60000, bpm: 120 },
    { time: workout.end + 1, bpm: 250 },
  ] })
  await act(async () => root.render(<WorkoutReportHealth workout={workout} />))
  expect(host.querySelector('dd')?.textContent).toMatch(/7|۷/)
  expect(host.textContent).toContain('Sleep before training')
  expect(host.textContent).toContain('110 bpm')
  expect(host.textContent).not.toContain('Steps that day')
})
