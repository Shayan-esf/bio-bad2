import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchHealthDetailRecords } from './health-detail-data.js'
import { fetchHealthRecords } from './health-api.js'
import { getProviderStatus, loadHealthConfig, readProviderAggregates, readProviderVitals } from './health-provider.js'

vi.mock('./health-api.js', () => ({ fetchHealthRecords: vi.fn() }))
vi.mock('./health-provider.js', () => ({
  canReadHealthProvider: status => status?.status === 'available' && (status.readGranted ?? status.granted),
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

  it('combines overnight fragments and counts overlapping records once', async () => {
    const midnight = time('00')
    const hour = 3600000
    readProviderVitals.mockResolvedValue({ sleep: [
      { start: midnight - 2 * hour, end: midnight - 60000 },
      { start: midnight, end: midnight + 7 * hour },
      { start: midnight + 7 * hour - 60000, end: midnight + 7 * hour },
    ], heartRate: [
      { t: midnight + hour, bpm: 61 },
      { t: midnight + 9 * hour, bpm: 89 },
    ], respiratoryRate: [{ time: midnight + hour, rate: 15 }] })
    const response = await fetchHealthDetailRecords({ date, type: 'sleep' })
    expect(response.records[0]).toMatchObject({ date, durationMinutes: 539, sleepBpm: 61, respiratoryRate: 15 })
  })

  it('returns individually timestamped body composition records from the device', async () => {
    readProviderVitals.mockResolvedValue({
      leanBodyMass: [{ time: time('10'), kg: 54 }],
      boneMass: [{ time: time('09'), kg: 3.2 }],
    })
    const response = await fetchHealthDetailRecords({ date, type: 'body_composition' })
    expect(response.records).toEqual([
      { time: time('09'), kg: 3.2, boneMassKg: 3.2 },
      { time: time('10'), kg: 54, leanMassKg: 54 },
    ])
  })

  it('keeps every connected pre-midnight fragment and nap in the wake-day total', async () => {
    const midnight = time('00')
    const hour = 3600000
    readProviderVitals.mockResolvedValue({ sleep: [
      { start: midnight - 4 * hour, end: midnight - 3 * hour },
      { start: midnight - 2 * hour, end: midnight - hour },
      { start: midnight + hour, end: midnight + 7 * hour, stages: [
        { start: midnight + 4 * hour, end: midnight + 4.5 * hour, stage: 'awake' },
      ] },
      { start: midnight + 14 * hour, end: midnight + 14.5 * hour },
    ] })
    const result = await fetchHealthDetailRecords({ date, type: 'sleep' })
    expect(result.records[0]).toMatchObject({ date, durationMinutes: 480, awakeMinutes: 30 })
    expect(result.records[0].sessions).toHaveLength(4)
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

  it('loads Apple Watch heart rate with read-only Apple Health access', async () => {
    getProviderStatus.mockResolvedValue({ provider: 'healthkit', status: 'available', readGranted: true, granted: false })
    readProviderVitals.mockResolvedValue({ heartRate: [{ time: time('09'), bpm: 73 }] })
    const result = await fetchHealthDetailRecords({ date, type: 'heart_rate', force: true })
    expect(result.records).toEqual([{ time: time('09'), bpm: 73 }])
    expect(result.history[0].average).toBe(73)
  })
})
