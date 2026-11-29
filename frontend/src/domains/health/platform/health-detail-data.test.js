import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchHealthDetailRecords } from './health-detail-data.js'
import { fetchHealthRecords } from './health-api.js'
import { getProviderStatus, loadHealthConfig, readProviderAggregates, readProviderVitals } from './health-provider.js'

vi.mock('./health-api.js', () => ({ fetchHealthRecords: vi.fn() }))
vi.mock('./health-provider.js', () => ({
  HEALTH_PROVIDERS: { HEALTH_CONNECT: 'health-connect' },
  getProviderStatus: vi.fn(),
  loadHealthConfig: vi.fn(),
  readProviderVitals: vi.fn(),
  readProviderAggregates: vi.fn(),
}))

const date = '2026-09-17'
const time = hour => new Date(`${date}T${hour}:00:00`).getTime()

beforeEach(() => {
  vi.resetAllMocks()
  getProviderStatus.mockResolvedValue({ provider: 'health-connect', status: 'available', readGranted: true, granted: false })
  loadHealthConfig.mockResolvedValue({ on: true })
  fetchHealthRecords.mockResolvedValue({ ok: false, records: [] })
  readProviderAggregates.mockResolvedValue({})
  readProviderVitals.mockResolvedValue({})
})

describe('health detail records', () => {
  it('shows device oxygen in time order with read-only permission and server offline', async () => {
    readProviderVitals.mockResolvedValue({ oxygenSaturation: [
      { time: time('17'), percentage: 98 },
      { time: time('07'), percentage: 93 },
      { time: time('00') - 1, percentage: 95 },
    ] })
    const response = await fetchHealthDetailRecords({ date, type: 'blood_oxygen' })
    expect(response.ok).toBe(true)
    expect(response.records.map(record => record.percentage)).toEqual([93, 98])
  })

  it('uses the wake-up date for overnight sleep and subtracts awake time', async () => {
    const start = time('00') - 90 * 60000
    const end = time('07')
    readProviderVitals.mockResolvedValue({ sleep: [{
      start, end, stages: [{ start: end - 15 * 60000, end, stage: 'awake' }],
    }] })
    const response = await fetchHealthDetailRecords({ date, type: 'sleep' })
    expect(response.records[0]).toMatchObject({ date, durationMinutes: 495, awakeMinutes: 15, lightMinutes: null })
  })

  it('preserves zero steps and prefers the phone daily total to the server total', async () => {
    fetchHealthRecords.mockResolvedValue({ ok: true, records: [{ date, steps: 4321 }] })
    readProviderAggregates.mockResolvedValueOnce({ steps: 0 })
    const response = await fetchHealthDetailRecords({ date, type: 'steps', limit: 1 })
    expect(readProviderAggregates).toHaveBeenCalledWith({
      startTime: time('00'), endTime: new Date('2026-09-18T00:00:00').getTime(), includeHourlySteps: true,
    })
    expect(response.records).toEqual([{ date, steps: 0 }])
    expect(fetchHealthRecords).not.toHaveBeenCalled()
  })

  it('shows no readings when device reading is disabled', async () => {
    loadHealthConfig.mockResolvedValue({ on: false })
    const records = [{ time: time('07'), percentage: 95 }]
    fetchHealthRecords.mockResolvedValue({ ok: true, records })
    expect((await fetchHealthDetailRecords({ date, type: 'blood_oxygen' })).records).toEqual([])
    expect(fetchHealthRecords).not.toHaveBeenCalled()
    expect(readProviderVitals).not.toHaveBeenCalled()
  })

  it('derives the oxygen history from Health Connect readings on the preceding days', async () => {
    readProviderVitals.mockResolvedValue({ oxygenSaturation: [
      { time: time('17'), percentage: 98 },
      { time: time('00') - 60000, percentage: 96 },
      { time: time('07'), percentage: 93 },
    ] })
    const result = await fetchHealthDetailRecords({ date, type: 'blood_oxygen', historyDays: 7 })
    expect(result.records.map(record => record.percentage)).toEqual([93, 98])
    expect(result.summaries).toEqual([
      { date: '2026-09-16', oxygenSaturation: 96 },
      { date, oxygenSaturation: 98 },
    ])
    expect(fetchHealthRecords).not.toHaveBeenCalled()
  })

  it('does not substitute another platform provider', async () => {
    getProviderStatus.mockResolvedValue({ provider: 'healthkit', status: 'available', granted: true })
    const result = await fetchHealthDetailRecords({ date, type: 'sleep' })
    expect(result.records).toEqual([])
    expect(readProviderVitals).not.toHaveBeenCalled()
  })
})
