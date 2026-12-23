// Thin client helper for server-authoritative badges (GET /api/badges).
// Falls back cleanly to null when signed out or offline so local previews keep working.
import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'

const CACHE_TTL_MS = 60 * 1000
let cached = null
let cachedAt = 0
let cachedUserId = null
let inFlight = null

export function resetServerBadgesCache() {
  cached = null
  cachedAt = 0
  cachedUserId = null
  inFlight = null
}

/**
 * Overlay server-verified progress/earned values onto local UI badge metadata.
 * Preserves local labels, icons, colors, and descriptions.
 * @param {Array<object>} localBadges
 * @param {Map<string, object>|null} serverMap
 * @returns {Array<object>}
 */
export function mergeServerBadges(localBadges, serverMap) {
  if (!Array.isArray(localBadges)) return []
  if (!serverMap || !(serverMap instanceof Map) || serverMap.size === 0) return localBadges
  return localBadges.map(badge => {
    const srv = badge?.id ? serverMap.get(badge.id) : null
    if (!srv) return badge
    return {
      ...badge,
      progress: typeof srv.progress === 'number' ? srv.progress : badge.progress,
      earned: typeof srv.earned === 'boolean' ? srv.earned : badge.earned,
      ...(srv.currentValue != null ? { currentValue: srv.currentValue } : {}),
      ...(srv.targetValue != null ? { targetValue: srv.targetValue } : {}),
      source: 'server',
    }
  })
}

export async function fetchServerBadges(userId) {
  if (!userId) return null
  const now = Date.now()
  if (cached && cachedUserId === userId && now - cachedAt < CACHE_TTL_MS) {
    return cached
  }
  if (inFlight && cachedUserId === userId) return inFlight
  cachedUserId = userId
  inFlight = api('/api/badges')
    .then(data => {
      if (data?.ok && Array.isArray(data.badges)) {
        cached = new Map(data.badges.map(b => [b.id, b]))
        cachedAt = Date.now()
        return cached
      }
      return null
    })
    .catch(() => null)
    .finally(() => { inFlight = null })
  return inFlight
}

export function useServerBadges() {
  const userId = useStore(s => s.user?.id || null)
  const [map, setMap] = useState(() => (cached && cachedUserId === userId ? cached : null))

  useEffect(() => {
    if (!userId) {
      setMap(null)
      return undefined
    }
    let active = true
    fetchServerBadges(userId).then(res => {
      if (active && res) setMap(res)
    })
    return () => { active = false }
  }, [userId])

  return map
}
