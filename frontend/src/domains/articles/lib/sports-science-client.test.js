import { describe, it, expect, vi, beforeEach } from 'vitest'
import { pickDailyScienceTip, resetSportsScienceCache } from './sports-science-client.js'

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(),
}))

import { api } from '@shared/api/api.js'
import { fetchSportsScienceKB } from './sports-science-client.js'

describe('sports-science-client', () => {
  beforeEach(() => {
    resetSportsScienceCache()
    vi.clearAllMocks()
  })

  it('picks a stable daily tip for the same date', () => {
    const items = [
      { id: 'a', titleFa: 'A' },
      { id: 'b', titleFa: 'B' },
      { id: 'c', titleFa: 'C' },
    ]
    expect(pickDailyScienceTip(items, '2026-12-22')).toEqual(pickDailyScienceTip(items, '2026-12-22'))
    expect(pickDailyScienceTip([], '2026-12-22')).toBeNull()
  })

  it('fetches and caches the KB once when no filters are supplied', async () => {
    api.mockResolvedValue({ ok: true, items: [{ id: 'creatine_monohydrate', titleFa: 'کراتین' }] })
    const first = await fetchSportsScienceKB()
    const second = await fetchSportsScienceKB()
    expect(first).toHaveLength(1)
    expect(second).toEqual(first)
    expect(api).toHaveBeenCalledTimes(1)
  })

  it('fails gracefully and returns empty list when API is unavailable', async () => {
    api.mockRejectedValue(new Error('offline'))
    const items = await fetchSportsScienceKB({ query: 'خواب' })
    expect(items).toEqual([])
  })
})
