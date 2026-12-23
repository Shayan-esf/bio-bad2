import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'

const CACHE_TTL_MS = 60 * 1000
const cache = new Map()
const inFlight = new Map()

export function resetGoalsCache() {
  cache.clear()
  inFlight.clear()
}

async function fetchCached(key, url, userId) {
  if (!userId) return null
  const hit = cache.get(key)
  if (hit && hit.userId === userId && Date.now() - hit.at < CACHE_TTL_MS) return hit.data
  const pending = inFlight.get(key)
  if (pending && pending.userId === userId) return pending.promise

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

/**
 * Fetch the server-authoritative goals progress summary, milestones, and hydration target.
 * @param {string} [date] Optional ISO date (YYYY-MM-DD).
 * @param {string|null} [userId] Optional user ID for cache scoping.
 * @returns {Promise<object|null>}
 */
export async function fetchGoalsSummary(date, userId = null) {
  const qs = date ? `?date=${encodeURIComponent(date)}` : ''
  const url = `/api/goals/summary${qs}`
  if (!userId) return api(url)
  return fetchCached(`summary:${date || 'today'}`, url, userId)
}

/**
 * Fetch the server-authoritative daily hydration target (ml) and breakdown.
 * @param {string} [date] Optional ISO date (YYYY-MM-DD).
 * @param {string|null} [userId] Optional user ID for cache scoping.
 * @returns {Promise<object|null>}
 */
export async function fetchHydrationTarget(date, userId = null) {
  const qs = date ? `?date=${encodeURIComponent(date)}` : ''
  const url = `/api/goals/hydration-target${qs}`
  if (!userId) return api(url)
  return fetchCached(`hydration:${date || 'today'}`, url, userId)
}

export function useServerGoalsSummary(date) {
  const userId = useStore(s => s.user?.id || null)
  const key = `summary:${date || 'today'}`
  const [data, setData] = useState(() => {
    const hit = cache.get(key)
    return hit && hit.userId === userId ? hit.data : null
  })

  useEffect(() => {
    if (!userId) {
      setData(null)
      return undefined
    }
    let active = true
    fetchGoalsSummary(date, userId).then(res => {
      if (active && res) setData(res)
    })
    return () => { active = false }
  }, [userId, date])

  return data
}

export function useServerHydrationTarget(date) {
  const userId = useStore(s => s.user?.id || null)
  const key = `hydration:${date || 'today'}`
  const [data, setData] = useState(() => {
    const hit = cache.get(key)
    return hit && hit.userId === userId ? hit.data : null
  })

  useEffect(() => {
    if (!userId) {
      setData(null)
      return undefined
    }
    let active = true
    fetchHydrationTarget(date, userId).then(res => {
      if (active && res) setData(res)
    })
    return () => { active = false }
  }, [userId, date])

  return data
}
