import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'

const CACHE_TTL_MS = 60 * 1000
const cache = new Map()
const inFlight = new Map()

export function resetProgressionCache() {
  cache.clear()
  inFlight.clear()
}

/**
 * Fetch server-authoritative per-muscle fatigue and recovery scores.
 * @returns {Promise<object>}
 */
export async function fetchWorkoutRecovery() {
  return api('/api/workouts/recovery')
}

/**
 * Fetch server-authoritative estimated 1RM and progressive-overload hints.
 * @param {number} [limit]
 * @returns {Promise<object>}
 */
export async function fetchWorkoutProgression(limit = 50) {
  return api(`/api/workouts/progression?limit=${encodeURIComponent(limit)}`)
}

function useCachedEndpoint(key, loader) {
  const userId = useStore(s => s.user?.id || null)
  const [data, setData] = useState(() => {
    const hit = cache.get(key)
    return hit && hit.userId === userId ? hit.data : null
  })

  useEffect(() => {
    if (!userId) {
      setData(null)
      return undefined
    }
    const hit = cache.get(key)
    if (hit && hit.userId === userId && Date.now() - hit.at < CACHE_TTL_MS) {
      setData(hit.data)
      return undefined
    }
    let active = true
    let promise = inFlight.get(key)?.promise
    if (!promise || inFlight.get(key)?.userId !== userId) {
      promise = loader()
        .then(res => {
          if (res?.ok) {
            cache.set(key, { userId, at: Date.now(), data: res })
            return res
          }
          return null
        })
        .catch(() => null)
        .finally(() => { inFlight.delete(key) })
      inFlight.set(key, { userId, promise })
    }
    promise.then(res => {
      if (active && res) setData(res)
    })
    return () => { active = false }
  }, [userId, key, loader])

  return data
}

export function useServerWorkoutRecovery() {
  return useCachedEndpoint('recovery', fetchWorkoutRecovery)
}

export function useServerWorkoutProgression(limit = 50) {
  return useCachedEndpoint(`progression:${limit}`, () => fetchWorkoutProgression(limit))
}
