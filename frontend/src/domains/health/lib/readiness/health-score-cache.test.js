// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  clearHealthCache,
  isHealthCacheFresh,
  makeHealthCacheKey,
  readHealthCache,
  runDedupedHealthFetch,
  writeHealthCache,
} from './health-score-cache.js'

describe('health-score-cache', () => {
  afterEach(() => {
    clearHealthCache()
    vi.restoreAllMocks()
  })

  it('persists entries in memory and localStorage scoped by account and date', () => {
    const keyA = makeHealthCacheKey('summary', 'u1', '2026-12-21')
    const keyB = makeHealthCacheKey('summary', 'u2', '2026-12-21')
    writeHealthCache(keyA, [{ date: '2026-12-21', steps: 5000 }])

    expect(readHealthCache(keyA)?.value).toEqual([{ date: '2026-12-21', steps: 5000 }])
    expect(readHealthCache(keyB)).toBeNull()
    expect(isHealthCacheFresh(readHealthCache(keyA))).toBe(true)
    expect(isHealthCacheFresh({ value: [], updatedAt: Date.now() - 10 * 60 * 1000 })).toBe(false)
  })

  it('deduplicates concurrent in-flight fetches for the same key', async () => {
    const key = makeHealthCacheKey('stamina', 'u1', '2026-12-21')
    let calls = 0
    const fetcher = () => new Promise(resolve => {
      calls++
      setTimeout(() => resolve({ ok: true, score: 80 }), 20)
    })

    const [a, b] = await Promise.all([
      runDedupedHealthFetch(key, fetcher),
      runDedupedHealthFetch(key, fetcher),
    ])

    expect(calls).toBe(1)
    expect(a).toEqual({ ok: true, score: 80 })
    expect(b).toEqual({ ok: true, score: 80 })
  })
})
