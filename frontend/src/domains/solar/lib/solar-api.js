import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'

const CACHE_TTL_MS = 60 * 1000
const cache = new Map()
const inFlight = new Map()

export function resetSolarSummaryCache() {
  cache.clear()
  inFlight.clear()
}

/**
 * Fetch server-authoritative solar session summary and optional UV/SPF recommendation.
 * @param {{ date?: string, uv?: number, spf?: number }} [params]
 * @returns {Promise<object>}
 */
export async function fetchSolarSummary({ date, uv, spf } = {}) {
  const qs = new URLSearchParams()
  if (date) qs.set('date', date)
  if (uv != null) qs.set('uv', String(uv))
  if (spf != null) qs.set('spf', String(spf))
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return api(`/api/solar/summary${suffix}`)
}

export function useServerSolarSummary({ date, uv, spf } = {}) {
  const userId = useStore(s => s.user?.id || null)
  const key = `solar:${date || 'today'}:${uv ?? ''}:${spf ?? ''}`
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
      promise = fetchSolarSummary({ date, uv, spf })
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
  }, [userId, key, date, uv, spf])

  return data
}
