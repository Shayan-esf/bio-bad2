// Thin client helpers for server-authoritative health analytics:
//   - GET /api/health-metrics/sleep/analytics
//   - GET /api/health-metrics/womens/analytics
// Falls back cleanly to null when signed out or offline so local models keep working.
import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'

const CACHE_TTL_MS = 60 * 1000
const cache = new Map()
const inFlight = new Map()

export function resetHealthAnalyticsCache() {
  cache.clear()
  inFlight.clear()
}

async function fetchCached(key, url, userId) {
  if (!userId) return null
  const entry = cache.get(key)
  if (entry && entry.userId === userId && Date.now() - entry.at < CACHE_TTL_MS) {
    return entry.data
  }
  const active = inFlight.get(key)
  if (active && active.userId === userId) return active.promise

  const promise = api(url)
    .then(data => {
      if (data?.ok) {
        cache.set(key, { userId, at: Date.now(), data })
        return data
      }
      return null
    })
    .catch(() => null)
    .finally(() => { inFlight.delete(key) })

  inFlight.set(key, { userId, promise })
  return promise
}

export function fetchSleepAnalytics(userId, { days = 30, targetHours = 8 } = {}) {
  const qs = `?days=${encodeURIComponent(days)}&targetHours=${encodeURIComponent(targetHours)}`
  return fetchCached(`sleep:${days}:${targetHours}`, `/api/health-metrics/sleep/analytics${qs}`, userId)
}

export function fetchWomensAnalytics(userId) {
  return fetchCached('womens', '/api/health-metrics/womens/analytics', userId)
}

export function useServerSleepAnalytics({ days = 30, targetHours = 8 } = {}) {
  const userId = useStore(s => s.user?.id || null)
  const key = `sleep:${days}:${targetHours}`
  const [data, setData] = useState(() => {
    const entry = cache.get(key)
    return entry && entry.userId === userId ? entry.data : null
  })

  useEffect(() => {
    if (!userId) {
      setData(null)
      return undefined
    }
    let active = true
    fetchSleepAnalytics(userId, { days, targetHours }).then(res => {
      if (active && res) setData(res)
    })
    return () => { active = false }
  }, [userId, days, targetHours])

  return data
}

export function useServerWomensAnalytics() {
  const userId = useStore(s => s.user?.id || null)
  const [data, setData] = useState(() => {
    const entry = cache.get('womens')
    return entry && entry.userId === userId ? entry.data : null
  })

  useEffect(() => {
    if (!userId) {
      setData(null)
      return undefined
    }
    let active = true
    fetchWomensAnalytics(userId).then(res => {
      if (active && res) setData(res)
    })
    return () => { active = false }
  }, [userId])

  return data
}
