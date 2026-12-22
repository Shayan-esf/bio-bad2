import { api } from '@shared/api/api.js'

let cachedEntries = null
let pendingFetch = null

/**
 * Fetch and cache the compact evidence-based sports science KB from the backend.
 * Graceful on offline/error (returns [] instead of throwing).
 */
export async function fetchSportsScienceKB({ id = null, query = '', category = null, limit = 14 } = {}) {
  const hasFilters = Boolean(id || query || category)
  if (!hasFilters && cachedEntries) return cachedEntries
  if (!hasFilters && pendingFetch) return pendingFetch

  const params = new URLSearchParams()
  if (id) params.set('id', id)
  if (query) params.set('q', query)
  if (category) params.set('category', category)
  if (limit && !id) params.set('limit', String(limit))

  const req = api(`/api/assistant/knowledge?${params.toString()}`)
    .then(res => {
      const items = Array.isArray(res?.items) ? res.items : []
      if (!hasFilters && items.length) cachedEntries = items
      return items
    })
    .catch(() => [])
    .finally(() => {
      if (!hasFilters) pendingFetch = null
    })

  if (!hasFilters) pendingFetch = req
  return req
}

export function resetSportsScienceCache() {
  cachedEntries = null
  pendingFetch = null
}

/**
 * Deterministically pick one evidence entry for a given calendar date (YYYY-MM-DD)
 * so the daily tip stays stable all day and rotates cleanly tomorrow.
 */
export function pickDailyScienceTip(items = [], dateIso = '') {
  if (!Array.isArray(items) || !items.length) return null
  const key = String(dateIso || new Date().toISOString().slice(0, 10))
  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  return items[hash % items.length] || items[0]
}
